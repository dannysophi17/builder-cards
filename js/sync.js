// Sincronización en vivo con Cloud Firestore.
// Cada evento usa una "sala": un código aleatorio que va en el enlace (?sala=...).
// El panel y la presentación que abren el mismo código ven los mismos nombres, equipos y puntos.
(function () {
  var ALPHA = "abcdefghijkmnpqrstuvwxyz23456789";
  var valid = function (s) {
    return /^[A-Za-z0-9_-]{12,40}$/.test(s || "");
  };
  var q = new URLSearchParams(location.search);
  var sala = q.get("sala");
  var cfg = window.FIREBASE_CONFIG || {};
  var configured = !!(cfg.apiKey && cfg.projectId);

  if (!valid(sala)) {
    var saved = null;
    try {
      saved = localStorage.getItem("bc-sala");
    } catch (e) {}
    if (configured && valid(saved)) {
      q.set("sala", saved);
      location.replace(location.pathname + "?" + q.toString() + location.hash);
      return;
    }
    sala = null;
  } else {
    try {
      localStorage.setItem("bc-sala", sala);
    } catch (e) {}
  }

  window.BC = {
    configured: configured,
    sala: sala,
    go: function (code) {
      if (!valid(code)) return false;
      q.set("sala", code);
      location.href = location.pathname + "?" + q.toString() + location.hash;
      return true;
    },
    newSala: function () {
      var a = new Uint8Array(14);
      crypto.getRandomValues(a);
      return this.go(
        Array.prototype.map
          .call(a, function (b) {
            return ALPHA[b % 32];
          })
          .join(""),
      );
    },
    forget: function () {
      try {
        localStorage.removeItem("bc-sala");
      } catch (e) {}
      q.delete("sala");
      var rest = q.toString();
      location.href = location.pathname + (rest ? "?" + rest : "") + location.hash;
    },
    links: function () {
      var base = location.origin + location.pathname.replace(/index\.html$/, "") + "?sala=" + sala;
      return { presentacion: base, panel: base + "#control" };
    },
  };

  // Devuelve un objeto con la misma forma que usa la página: doc(ruta) y collection(ruta).
  window.bcConnect = async function () {
    if (!configured || !sala) return null;
    var appMod = await import("./vendor/firebase-app.js");
    var fs = await import("./vendor/firebase-firestore.js");
    var app = appMod.initializeApp(cfg);
    var db = fs.getFirestore(app);
    var base = "salas/" + sala + "/";
    var wrap = function (s) {
      return {
        id: s.id,
        exists: s.exists(),
        data: function () {
          return s.data();
        },
        metadata: s.metadata,
      };
    };
    var ref = function (p) {
      return fs.doc(db, base + p);
    };
    var opts = { includeMetadataChanges: true };
    return {
      batch: function (ops) {
        var b = fs.writeBatch(db);
        ops.slice(0, 450).forEach(function (o) {
          if (o.del) b.delete(ref(o.p));
          else b.set(ref(o.p), o.d, { merge: true });
        });
        return b.commit();
      },
      doc: function (p) {
        return {
          set: function (d) {
            return fs.setDoc(ref(p), d);
          },
          update: function (d) {
            return fs.updateDoc(ref(p), d);
          },
          delete: function () {
            return fs.deleteDoc(ref(p));
          },
          inc: function (o) {
            var d = {};
            Object.keys(o).forEach(function (k) {
              d[k] = fs.increment(o[k]);
            });
            return fs.setDoc(ref(p), d, { merge: true });
          },
          onSnapshot: function (next, err) {
            return fs.onSnapshot(
              ref(p),
              opts,
              function (s) {
                next(wrap(s));
              },
              err,
            );
          },
        };
      },
      collection: function (p) {
        return {
          onSnapshot: function (next, err) {
            return fs.onSnapshot(
              fs.collection(db, base + p),
              opts,
              function (s) {
                next({ docs: s.docs.map(wrap), empty: s.empty, size: s.size, metadata: s.metadata });
              },
              err,
            );
          },
        };
      },
    };
  };
})();
