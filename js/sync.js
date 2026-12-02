/*
 * Builder Cards · Salas y sincronización en vivo (Cloud Firestore)
 * ------------------------------------------------------------------
 * Cada evento usa una «sala»: un código aleatorio que va en el enlace
 * (?sala=...). La presentación y los paneles que abren el mismo código ven
 * los mismos nombres, equipos y puntos.
 *
 * Expone dos cosas en window:
 *   BC         → la sala actual y funciones para crear, abrir u olvidar salas.
 *   bcConnect  → conecta con Firestore y devuelve un adaptador pequeño
 *                (doc/collection/batch) para que la página no dependa del SDK.
 *
 * Los datos de una sala viven en salas/<código>/people/<id> y
 * salas/<código>/state/<game|points|raffle|live|meta>.
 */
(function () {
  // Letras sin caracteres que se confunden (sin l, o, 0, 1) para los códigos de sala
  var ALPHA = "abcdefghijkmnpqrstuvwxyz23456789";
  /** Un código de sala válido tiene entre 12 y 40 letras, números, _ o -. */
  var valid = function (s) {
    return /^[A-Za-z0-9_-]{12,40}$/.test(s || "");
  };
  var q = new URLSearchParams(location.search);
  var sala = q.get("sala");
  var cfg = window.FIREBASE_CONFIG || {};
  var configured = !!(cfg.apiKey && cfg.projectId);

  // Si el enlace no trae sala, se reabre la última sala usada en este navegador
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
    /** Abre la sala `code` recargando la página con ?sala=code. */
    go: function (code) {
      if (!valid(code)) return false;
      q.set("sala", code);
      location.href = location.pathname + "?" + q.toString() + location.hash;
      return true;
    },
    /** Crea un código aleatorio de 14 caracteres y abre esa sala. */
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
    /** Sale de la sala: borra el recuerdo local y quita ?sala del enlace. */
    forget: function () {
      try {
        localStorage.removeItem("bc-sala");
      } catch (e) {}
      q.delete("sala");
      var rest = q.toString();
      location.href = location.pathname + (rest ? "?" + rest : "") + location.hash;
    },
    /** Enlaces para compartir: la presentación y el panel admin de esta sala. */
    links: function () {
      var base = location.origin + location.pathname.replace(/index\.html$/, "") + "?sala=" + sala;
      return { presentacion: base, panel: base + "#control" };
    },
  };

  /*
   * Conecta con Firestore (el SDK está en js/vendor, sin CDNs) y devuelve:
   *   doc(ruta).set / update / delete / inc / onSnapshot
   *   collection(ruta).onSnapshot
   *   batch([{p: ruta, d: datos} | {p: ruta, del: true}])
   * Las rutas son relativas a la sala, por ejemplo "state/points".
   * Devuelve null si no hay configuración de Firebase o no hay sala.
   */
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
          // Suma valores con increment(), así dos admins pueden dar puntos a la vez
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
