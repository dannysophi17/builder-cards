/*
 * Builder Cards · Presentación y panel admin
 * ------------------------------------------------------------------
 * Este archivo controla index.html:
 *   - El mazo de diapositivas (portada, explicación de cada nivel, rondas,
 *     campeones y rifa).
 *   - El panel admin (index.html#control) para el iPad o el celular.
 *   - La sincronización en vivo entre dispositivos con Firebase (opcional).
 *
 * Todo vive dentro de un bloque { } para no crear variables globales.
 * Las secciones están marcadas con encabezados como el de arriba; busca
 * «====» para saltar entre ellas.
 */
  /* ================================================================
   * Datos del juego
   * Todo viene de js/data.js (objeto global BCD). Nombres cortos:
   *   C   categorías {clave: [nombre, color]}   S  servicio → categoría
   *   SN  servicio → nombre                      R/GR retos (son la misma lista)
   *   GS  servicio → [nombre, categoría, descripción]
   *   GX  cartas de caos [[problema, [arreglos]]]  X  solo los textos del caos
   *   INV copias físicas de cada carta           RESC pila de rescate del nivel 3
   *   WHY por qué funciona cada solución          GCC categoría → color
   *   LV  nombre y color de cada nivel en la presentación
   * ============================================================== */
{
  const { C, S, SN, WHY, R, GS, GR, GX, INV, RESC, X, GCC, ICON } = BCD;
  const LV = {
    1: ["Nivel 1 · Despegue", "#01a88d"],
    2: ["Nivel 2 · Constructor", "#ff9900"],
    3: ["Nivel 3 · Arquitecto", "#a166ff"],
  };
  /* ================================================================
   * Utilidades y almacenamiento local
   * `store` guarda en localStorage con un prefijo por sala (bc-<sala>-), así
   * dos salas en el mismo navegador no se mezclan.
   * ============================================================== */
  const $ = (id) => document.getElementById(id);
  const esc = (s) =>
    String(s).replace(
      /[&<>"']/g,
      (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c],
    );
  const SP = "bc-" + ((window.BC && BC.sala) || "local") + "-";
  const store = {
    get(k, d) {
      try {
        const v = localStorage.getItem(SP + k);
        return v ? JSON.parse(v) : d;
      } catch (e) {
        return d;
      }
    },
    set(k, v) {
      try {
        localStorage.setItem(SP + k, JSON.stringify(v));
      } catch (e) {}
    },
  };
  try {
    Object.keys(localStorage)
      .filter((k) => k.startsWith("bcp-"))
      .forEach((k) => localStorage.removeItem(k));
  } catch (e) {}
  /* ================================================================
   * Sonidos
   * Sintetizados con WebAudio (sin archivos). `snd.flip()`, `snd.deploy()`, etc.
   * ============================================================== */
  let ac = null;
  const au = () => {
    try {
      if (!ac) ac = new (window.AudioContext || window.webkitAudioContext)();
      if (ac.state === "suspended") ac.resume();
    } catch (e) {}
    return ac;
  };
  document.addEventListener("pointerdown", au);
  /** Toca un tono: frecuencia, duración, onda, volumen, retraso y frecuencia final. */
  function tone(f, d, type, v, t0, f2) {
    const a = au();
    if (!a) return;
    const t = a.currentTime + (t0 || 0),
      o = a.createOscillator(),
      g = a.createGain();
    o.type = type || "sine";
    o.frequency.setValueAtTime(f, t);
    if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d);
    g.gain.setValueAtTime(v || 0.15, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + d);
    o.connect(g);
    g.connect(a.destination);
    o.start(t);
    o.stop(t + d + 0.05);
  }
  const snd = {
    flip: () => tone(420, 0.18, "triangle", 0.14, 0, 1500),
    card: () => tone(1300, 0.06, "triangle", 0.07, 0, 700),
    tick: () => tone(1050, 0.06, "square", 0.05),
    start: () => {
      tone(660, 0.12, "sine", 0.16);
      tone(990, 0.2, "sine", 0.16, 0.14);
    },
    buzz: () => {
      tone(150, 0.8, "sawtooth", 0.16);
      tone(156, 0.8, "sawtooth", 0.12);
    },
    deploy: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.28, "triangle", 0.16, i * 0.1)),
    alarm: () => {
      for (let i = 0; i < 6; i++) tone(i % 2 ? 620 : 880, 0.17, "sawtooth", 0.09, i * 0.19);
    },
    up: () => tone(900, 0.14, "sine", 0.16, 0, 1500),
    down: () => tone(420, 0.22, "sine", 0.14, 0, 180),
    win: () =>
      [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => tone(f, 0.32, "triangle", 0.15, i * 0.12)),
    roll: () => tone(200 + Math.random() * 120, 0.04, "square", 0.05),
  };
  /* ================================================================
   * Portada: cartas en abanico
   * `sc()` dibuja una carta de servicio. `fan(true)` abre el abanico y
   * `liftLoop` levanta una carta al azar cada pocos segundos.
   * ============================================================== */
  let tcoN = 0;
  const CS = {
    compute: "Cómputo",
    storage: "Archivos",
    db: "Datos",
    net: "Redes",
    sec: "Seguridad",
    integ: "Integración",
    ai: "IA",
    onprem: "On-prem",
    analytics: "Analítica",
    mgmt: "Gestión",
    media: "Medios",
  };
  const sc = (n, d, c) => {
    const t = (tcoN++ % 3) + 1;
    return `<div class="sc" style="--cc:${C[c][1]}"><div class="sh"><span>${CS[c]}</span><em>${t}</em></div><div class="si">${ICON[c]}</div><b>${n}</b><small>${d}</small><div class="sf"><span class="tco">TCO +${t}</span></div></div>`;
  };
  $("cats").innerHTML = Object.values(C)
    .slice(0, 8)
    .map((c) => `<span><i class="dot" style="background:${c[1]}"></i>${c[0]}</span>`)
    .join("");
  const F = [
    ["S3", "Guarda archivos", "storage"],
    ["Lambda", "Corre código", "compute"],
    ["Athena", "Consulta datos", "analytics"],
    ["CloudFront", "Entrega rápido", "net"],
    ["DynamoDB", "Guarda datos", "db"],
  ];
  $("fan").insertAdjacentHTML(
    "beforeend",
    F.map(
      (f, i) =>
        `<div class="fw" style="--k:${i}"><div class="fl"><div class="vuelta">${sc(...f)}<div class="dorso" aria-hidden="true"><small>Builder Cards</small><b></b><em>#reInvent</em></div></div></div></div>`,
    ).join(""),
  );
  const fanC = [...$("fan").querySelectorAll(".fw")];
  const fan = (open) =>
    fanC.forEach((el, i) => {
      const k = i - 2,
        st = innerWidth < 600 || innerHeight < 520 ? 100 : 80;
      el.style.zIndex = i;
      el.style.transform = open
        ? `translateX(calc(-50% + ${k * st}%)) translateY(calc(-50% + ${k * k * 7}px)) rotate(${k * 5}deg)`
        : "translateX(-50%) translateY(calc(-50% + 60px)) rotate(0deg)";
    });
  let liftT = null;
  const liftLoop = (on) => {
    clearInterval(liftT);
    if (!on) return;
    let last = -1;
    liftT = setInterval(() => {
      let n;
      do {
        n = Math.floor(Math.random() * fanC.length);
      } while (n === last);
      last = n;
      const el = fanC[n];
      el.classList.add("lift");
      setTimeout(() => el.classList.remove("lift"), 1700);
    }, 3200);
  };
  {
    const cv = document.querySelector(".cover");
    cv.addEventListener("pointermove", (e) => {
      const r = cv.getBoundingClientRect(),
        x = (e.clientX - r.left) / r.width - 0.5,
        y = (e.clientY - r.top) / r.height - 0.5;
      $("fan").style.setProperty("--ry", (x * 16).toFixed(2) + "deg");
      $("fan").style.setProperty("--rx", (-y * 12).toFixed(2) + "deg");
    });
    cv.addEventListener("pointerleave", () => {
      $("fan").style.setProperty("--ry", "0deg");
      $("fan").style.setProperty("--rx", "0deg");
    });
  }
  fan(false);
  /* ================================================================
   * Animaciones de explicación (niveles 1, 2 y 3)
   * Cada demo es una lista de cuadros (DEM.d1, d2, d3). Cada cuadro dice qué
   * cartas hay en cada zona (z), qué paso se resalta (s), el texto (m) y, si
   * hace falta, un letrero (ban), puntos (pts) o una carta de caos (ch).
   * `prime()` mide el cuadro más alto para que la diapositiva no cambie de tamaño.
   * ============================================================== */
  $("flowx").innerHTML =
    `<div class="user rv" style="--i:2">Usuario</div><span class="arrow"></span>${sc("Route 53", "El dominio", "net")}<span class="arrow"></span>${sc("CloudFront", "Entrega rápido", "net")}<span class="arrow"></span>${sc("S3", "Guarda la página", "storage")}`;
  const K = {
    r53: ["Route 53", "net"],
    cf: ["CloudFront", "net"],
    s3: ["S3", "storage"],
    ec2: ["EC2", "compute"],
    ddb: ["DynamoDB", "db"],
    waf: ["WAF", "sec"],
    ath: ["Athena", "analytics"],
    bed: ["Bedrock", "ai"],
    apigw: ["API Gateway", "net"],
    lam: ["Lambda", "compute"],
    rds: ["RDS", "db"],
    cog: ["Cognito", "sec"],
    sqs: ["SQS", "integ"],
    ecs: ["ECS", "compute"],
    cw: ["CloudWatch", "mgmt"],
    sns: ["SNS", "integ"],
    eb: ["EventBridge", "integ"],
    bk: ["Backup", "mgmt"],
    bm: ["Bare metal", "onprem"],
    san: ["SAN", "onprem"],
    iam: ["IAM", "sec"],
    asg: ["Auto Scaling", "compute"],
  };
  const DEM = {
    d1: {
      st: "st1",
      zones: [
        ["mesa", "Las cartas de su equipo"],
        ["arq", "Su arquitectura"],
      ],
      fr: [
        {
          z: { mesa: ["cf", "ddb", "s3", "ec2", "r53", "bm", "ath", "san"], arq: [] },
          s: 0,
          m: "Reto de ejemplo: «La página de la Watch Party».",
        },
        {
          z: { mesa: ["cf", "ddb", "s3", "ec2", "r53", "bm", "ath", "san"], arq: [] },
          ok: ["r53", "cf", "s3"],
          s: 1,
          m: "Busquen las que sirven… ¡ojo con las cartas del datacenter!",
        },
        {
          z: { mesa: ["cf", "ddb", "s3", "ec2", "bm", "ath", "san"], arq: ["r53"] },
          s: 2,
          m: "«Route 53 conecta el dominio»",
        },
        {
          z: { mesa: ["ddb", "s3", "ec2", "bm", "ath", "san"], arq: ["r53", "cf"] },
          s: 2,
          m: "«CloudFront la entrega rápido»",
        },
        {
          z: { mesa: ["ddb", "ec2", "bm", "ath", "san"], arq: ["r53", "cf", "s3"] },
          s: 2,
          m: "«S3 guarda la página»",
        },
        {
          z: { mesa: ["ddb", "ec2", "bm", "ath", "san"], arq: ["r53", "cf", "s3"] },
          s: 3,
          ban: "¡Deploy!",
          pts: "+2 y una carta Well-Architected",
          m: "¡Listos! «¡Deploy!»: si está bien, ganan la ronda.",
        },
        {
          z: { mesa: ["ddb", "ec2", "bm", "ath", "san"], arq: ["r53", "cf", "s3"] },
          s: 3,
          ban: "¡Deploy!",
          pts: "+2 y una carta Well-Architected",
          m: "¡Listos! «¡Deploy!»: si está bien, ganan la ronda.",
        },
      ],
    },
    d2: {
      st: "st2",
      zones: [
        ["mk", "Mercado", 1],
        ["zd", "Mesa de su equipo (la arquitectura)"],
        ["mn", "Mano de su equipo"],
      ],
      fr: [
        { z: { mk: [], zd: [], mn: [] }, s: 0, m: "Reto de ejemplo: «Guardar los puntajes del juego»." },
        {
          z: { mk: ["rds", "lam", "cf", "iam", "sqs"], zd: [], mn: ["apigw", "s3", "ecs", "cw", "sns"] },
          s: 0,
          m: "Cada equipo recibe 5 cartas. En el centro, 5 boca arriba: el mercado.",
        },
        {
          z: { mk: ["rds", "cf", "iam", "sqs"], zd: [], mn: ["apigw", "s3", "ecs", "cw", "sns", "lam"] },
          s: 1,
          m: "Su turno: toman Lambda del mercado…",
        },
        {
          z: { mk: ["rds", "cf", "iam", "sqs", "ecs"], zd: [], mn: ["apigw", "s3", "cw", "sns", "lam"] },
          s: 1,
          m: "…y dejan ECS, que no les sirve.",
        },
        {
          z: { mk: ["rds", "cf", "iam", "sqs", "ecs"], zd: ["apigw", "lam"], mn: ["s3", "cw", "sns"] },
          s: 2,
          m: "Bajan las que sirven y las explican: «API Gateway recibe los puntajes y Lambda corre el código».",
        },
        {
          z: { mk: ["rds", "cf", "iam", "sqs", "ecs"], zd: ["apigw", "lam"], mn: ["s3", "cw", "sns", "ddb"] },
          s: 1,
          m: "Juegan los otros equipos… y en su siguiente turno sacan DynamoDB del mazo.",
        },
        {
          z: { mk: ["rds", "cf", "iam", "sqs", "ecs"], zd: ["apigw", "lam", "ddb"], mn: ["s3", "cw", "sns"] },
          s: 2,
          m: "«DynamoDB guarda los puntajes»: ¡arquitectura completa!",
        },
        {
          z: { mk: ["rds", "cf", "iam", "sqs", "ecs"], zd: ["apigw", "lam", "ddb"], mn: ["s3", "cw", "sns"] },
          s: 3,
          ban: "¡Deploy!",
          pts: "+3 y una carta Well-Architected",
          m: "Son los primeros con todo bien: ganan la ronda.",
        },
        {
          z: { mk: ["rds", "cf", "iam", "sqs", "ecs"], zd: ["apigw", "lam", "ddb"], mn: ["s3", "cw", "sns"] },
          s: 3,
          ban: "¡Deploy!",
          pts: "+3 y una carta Well-Architected",
          m: "Son los primeros con todo bien: ganan la ronda.",
        },
      ],
    },
    d3: {
      st: "st3",
      zones: [
        ["zd", "Mesa del equipo que hizo Deploy"],
        ["rs", "Pila de rescate"],
      ],
      fr: [
        {
          z: { zd: ["cf", "apigw", "lam", "ddb"], rs: ["cw", "sqs", "iam"] },
          s: 0,
          m: "Juegan igual que el nivel 2, con la pila de rescate a la vista.",
        },
        {
          z: { zd: ["cf", "apigw", "lam", "ddb"], rs: ["cw", "sqs", "iam"] },
          s: 1,
          ban: "¡Deploy!",
          m: "El primer equipo hace «¡Deploy!» y está bien…",
        },
        {
          z: { zd: ["cf", "apigw", "lam", "ddb"], rs: ["cw", "sqs", "iam"] },
          s: 1,
          ch: "Algo falla y nadie sabe qué",
          m: "…y llega una carta de caos.",
        },
        {
          z: { zd: ["cf", "apigw", "lam", "ddb"], rs: ["cw", "sqs", "iam"] },
          s: 2,
          ch: "Algo falla y nadie sabe qué",
          cd: 1,
          m: "30 segundos para tomar de la pila de rescate la carta que lo arregla.",
        },
        {
          z: { zd: ["cf", "apigw", "lam", "ddb", "cw"], rs: ["sqs", "iam"] },
          s: 2,
          ch: "Algo falla y nadie sabe qué",
          cd: 1,
          m: "«CloudWatch muestra qué está fallando»",
        },
        {
          z: { zd: ["cf", "apigw", "lam", "ddb", "cw"], rs: ["sqs", "iam"] },
          s: 3,
          ban: "¡Sobrevivió!",
          pts: "+3 y una carta Well-Architected",
          m: "Si lo arreglan: +3. Si no, ¡robo! El primer equipo que diga la carta correcta gana +2.",
        },
        {
          z: { zd: ["cf", "apigw", "lam", "ddb", "cw"], rs: ["sqs", "iam"] },
          s: 3,
          ban: "¡Sobrevivió!",
          pts: "+3 y una carta Well-Architected",
          m: "Si lo arreglan: +3. Si no, ¡robo! El primer equipo que diga la carta correcta gana +2.",
        },
      ],
    },
  };
  const demos = {};
  Object.entries(DEM).forEach(([id, cfg]) => {
    const root = $(id);
    root.innerHTML = `<div class="mat">${cfg.zones
      .map((z) => {
        const zone = `<div class="zone"><b>${z[1]}</b><div class="row" data-z="${z[0]}"></div></div>`;
        return z[2] ? `<div class="mrow"><div class="pile"><i></i>Mazo</div>${zone}</div>` : zone;
      })
      .join("")}<div class="ban"></div></div><p class="cap"></p><button class="rep">Ver otra vez</button>`;
    const ban = root.querySelector(".ban"),
      cap = root.querySelector(".cap"),
      lis = [...$(cfg.st).children];
    let i = 0,
      t = null,
      prev = {},
      pb = "",
      loops = 0,
      quiet = false;
    function show(k) {
      const f = cfg.fr[k];
      let moved = false;
      cfg.zones.forEach((z) => {
        const ids = f.z[z[0]] || [],
          was = prev[z[0]] || [];
        root.querySelector(`[data-z="${z[0]}"]`).innerHTML = ids.length
          ? ids
              .map((c) => {
                const n = !was.includes(c);
                if (n && k) moved = true;
                return `<div class="mc${n ? " fly" : ""}${(f.ok || []).includes(c) ? " ok" : ""}" style="--cc:${C[K[c][1]][1]}"><i>${ICON[K[c][1]]}</i><span>${K[c][0].replace(/([a-z])([A-Z])/g, "$1<wbr>$2")}</span></div>`;
              })
              .join("")
          : '<span class="ph">Vacío</span>';
        prev[z[0]] = ids.slice();
      });
      const b = f.ch
        ? `<div class="mch"><span>Carta de caos</span><b>${f.ch}</b>${f.cd ? '<i class="b30"><i></i></i>' : ""}</div>`
        : f.ban
          ? `<div><b class="dp">${f.ban}</b>${f.pts ? `<small>${f.pts}</small>` : ""}</div>`
          : "";
      if (b !== pb) {
        ban.innerHTML = b;
        if (!loops && !quiet) {
          if (f.ch && !pb.includes("mch")) snd.alarm();
          else if (f.ban) snd.deploy();
        }
        pb = b;
      }
      if (cap.textContent !== f.m) {
        cap.textContent = f.m;
        cap.classList.remove("ch");
        void cap.offsetWidth;
        cap.classList.add("ch");
      }
      lis.forEach((li, n) => li.classList.toggle("act", n === f.s));
      if (moved && !loops && !quiet) snd.card();
    }
    function prime() {
      const keep = Math.min(i, cfg.fr.length - 1);
      quiet = true;
      root.style.minHeight = "";
      let mx = 0;
      cfg.fr.forEach((f, k) => {
        show(k);
        mx = Math.max(mx, root.offsetHeight);
      });
      root.style.minHeight = mx + "px";
      const kf = cfg.fr[keep].z;
      prev = Object.fromEntries(cfg.zones.map((z) => [z[0], (kf[z[0]] || []).slice()]));
      pb = "";
      ban.innerHTML = "";
      show(keep);
      if (!t) lis.forEach((li) => li.classList.remove("act"));
      quiet = false;
    }
    function run() {
      stop();
      i = 0;
      prev = {};
      pb = "";
      ban.innerHTML = "";
      show(0);
      t = setInterval(() => {
        i++;
        if (i >= cfg.fr.length) {
          i = 0;
          prev = {};
          loops++;
        }
        show(i);
      }, 2300);
    }
    function stop() {
      clearInterval(t);
      t = null;
    }
    root.querySelector(".rep").onclick = () => {
      loops = 0;
      run();
    };
    demos[id] = {
      run,
      stop,
      prime,
      reset() {
        loops = 0;
      },
    };
  });
  /* ================================================================
   * Participantes, equipos y puntos
   * Estado: `people` (personas con su equipo t), `names` (nombres de equipos),
   * `ptsT` (puntos por equipo) y `ptsP` (puntos por persona). `derive()` arma
   * `game.teams`. Con Firebase, cada cambio se escribe en Firestore y llega a
   * los demás dispositivos por onSnapshot (más abajo, en «Conexión»).
   * ============================================================== */
  const TC = ["#ffa31a", "#2bd4a8", "#ff5bd0", "#8f6bff", "#4fc3ff", "#ff6b6b", "#c6f432", "#ffd84d"];
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const PANEL = `<div class="salaHost"></div><p class="note ptot"></p><form class="pform"><input placeholder="Nombre del participante" aria-label="Nombre del participante" autocomplete="off" enterkeyhint="done"><button class="pri">Agregar</button></form><div class="tcount"><span>Equipos</span><button data-tc="-1" aria-label="Menos equipos">−</button><b class="tcn">2</b><button data-tc="1" aria-label="Más equipos">+</button><button class="pri" data-shuffle="1">Armar equipos al azar</button></div><div class="groups"></div>`;
  document.querySelectorAll(".panelHost").forEach((h) => (h.innerHTML = PANEL));
  const clearLocal = () => {
    try {
      Object.keys(localStorage)
        .filter((k) => k.startsWith(SP))
        .forEach((k) => localStorage.removeItem(k));
    } catch (e) {}
  };
  function renderSala() {
    const B = window.BC || {};
    let h;
    if (!B.configured)
      h =
        '<p class="note">Modo sin conexión: todo queda en este dispositivo. Para conectar el iPad con el computador, configura Firebase (mira el README).</p>';
    else if (B.sala)
      h = `<div class="sala"><span>Sala <b>${esc(B.sala)}</b></span><div class="btns"><button data-copy="presentacion">Copiar enlace de la presentación</button><button data-copy="panel">Copiar enlace del panel</button><button data-leave="1">Salir de esta sala</button></div><span class="note copied" aria-live="polite"></span></div>`;
    else
      h =
        '<div class="sala"><p class="note">Crea una sala para conectar el panel del iPad con la presentación, o escribe el código de una sala que ya creaste.</p><div class="btns"><button class="pri" data-newsala="1">Crear sala</button></div><form class="salaForm pform"><input placeholder="Código de sala" aria-label="Código de sala" autocomplete="off" autocapitalize="off"><button>Conectar</button></form></div>';
    document.querySelectorAll(".salaHost").forEach((e) => (e.innerHTML = h));
  }
  renderSala();
  document.addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b || !window.BC) return;
    if (b.dataset.newsala) {
      clearLocal();
      BC.newSala();
    }
    if (b.dataset.leave) {
      clearLocal();
      BC.forget();
    }
    if (b.dataset.copy) {
      const url = BC.links()[b.dataset.copy],
        note = b.closest(".sala").querySelector(".copied");
      const done = (t) => {
        note.textContent = t;
      };
      try {
        navigator.clipboard.writeText(url).then(
          () => done("Copiado: " + url),
          () => done(url),
        );
      } catch (err) {
        done(url);
      }
    }
  });
  let people = store.get("people3", []),
    names = store.get("names", ["Equipo 1", "Equipo 2"]),
    ptsT = store.get("ptsT", {}),
    ptsP = store.get("ptsP", {});
  let want = Math.max(2, names.length),
    wins = store.get("wins", [null, null]);
  let DB = null,
    nBusy = false,
    nDirty = false,
    nameT = null;
  let game = { teams: [], pts: {} };
  /** Recalcula `game.teams` (nombre, puntos y miembros de cada equipo). */
  function derive() {
    game.teams = names.map((n, i) => ({
      n,
      p: ptsT[i] || 0,
      m: people.filter((p) => p.t === i).map((p) => p.id),
    }));
    game.pts = ptsP;
  }
  derive();
  const saveLocal = () => {
    store.set("people3", people);
    store.set("names", names);
    store.set("ptsT", ptsT);
    store.set("ptsP", ptsP);
  };
  const boards = [];
  const nameOf = (id) => {
    const p = people.find((x) => x.id === id);
    return p ? p.n : null;
  };
  const members = (t) => t.m.map(nameOf).filter((x) => x !== null);
  const teamHTML = (bump) =>
    game.teams
      .map((t, i) => {
        const ms = members(t);
        return `<div class="team" style="border-top:5px solid ${TC[i % TC.length]}"><input data-t="${i}" value="${esc(t.n)}" aria-label="Nombre del equipo"><div class="n${bump === i ? " bump" : ""}">${t.p}</div><div class="mem">${ms.length ? ms.map(esc).join(", ") : "Sin integrantes"}</div><div class="btns"><button data-t="${i}" data-d="-1">−1</button><button data-t="${i}" data-d="1">+1</button><button data-t="${i}" data-d="2">+2</button><button data-t="${i}" data-d="3">+3</button></div></div>`;
      })
      .join("");
  let teamCount = -1;
  /** Dibuja los marcadores de puntos (presentación y panel). `bump` anima un equipo. */
  function renderBoards(bump) {
    if (game.teams.length !== teamCount) {
      teamCount = game.teams.length;
      if (typeof fitAll === "function") setTimeout(() => fitAll(), 0);
    }
    const f = document.activeElement;
    if (
      f &&
      f.matches(".team input") &&
      boards.every((el) => el.querySelectorAll(".team").length === game.teams.length)
    ) {
      boards.forEach((el) =>
        el.querySelectorAll(".team").forEach((t, i) => {
          const tm = game.teams[i];
          t.querySelector(".n").textContent = tm.p;
          t.querySelector(".mem").textContent = members(tm).join(", ") || "Sin integrantes";
          const inp = t.querySelector("input");
          if (inp !== f) inp.value = tm.n;
        }),
      );
      return;
    }
    const h = teamHTML(bump);
    boards.forEach((el) => (el.innerHTML = h));
  }
  /** Dibuja las personas agrupadas por equipo. */
  function renderGroups() {
    const free = people.filter((p) => !(p.t >= 0 && p.t < names.length));
    const chip = (id) => {
      const n = nameOf(id);
      return n === null
        ? ""
        : `<span class="pc">${esc(n)}<small>${game.pts[id] || 0} pts</small><button data-px="${esc(id)}" aria-label="Quitar a ${esc(n)}">×</button></span>`;
    };
    const h =
      game.teams
        .map(
          (t, i) =>
            `<div class="grp"><div class="gh"><b style="color:${TC[i % TC.length]}">${esc(t.n)}</b><span>${t.p} pts</span></div><div class="mems">${t.m.map(chip).join("") || '<span class="note">Vacío</span>'}</div></div>`,
        )
        .join("") +
      (free.length
        ? `<div class="grp"><div class="gh"><b>Sin equipo</b><span>${free.length}</span></div><div class="mems">${free.map((p) => chip(p.id)).join("")}</div></div>`
        : "");
    document
      .querySelectorAll(".groups")
      .forEach(
        (el) =>
          (el.innerHTML = people.length
            ? h
            : '<p class="note">Aún no hay nadie. Pídeles su nombre y escríbelo arriba.</p>'),
      );
    document.querySelectorAll(".tcn").forEach((e) => (e.textContent = want));
    document
      .querySelectorAll(".ptot")
      .forEach((e) => (e.textContent = people.length + " participantes · " + game.teams.length + " equipos"));
    $("ppb").textContent = "Participantes · " + people.length;
    const ch = champs();
    $("rl").textContent = people.length
      ? ch.length
        ? "Equipo campeón: " + ch.map((t) => t.n).join(" y ") + " · " + people.length + " participantes"
        : people.length + " participantes · aún no hay equipo campeón"
      : "Agrega los nombres en «Participantes», arriba.";
    if (typeof slides !== "undefined" && slides[idx] && slides[idx].dataset.rank) drawRank();
  }
  const renderAll = (b) => {
    derive();
    renderBoards(b);
    renderGroups();
  };
  function saveNames() {
    saveLocal();
    if (!DB) return;
    if (nBusy) {
      nDirty = true;
      return;
    }
    nBusy = true;
    DB.doc("state/game")
      .set({ names: names.slice() })
      .catch(() => {})
      .finally(() => {
        nBusy = false;
        if (nDirty) {
          nDirty = false;
          saveNames();
        }
      });
  }
  /** Suma `d` puntos al equipo `i` y a cada una de sus personas. */
  function addPts(i, d) {
    const t = game.teams[i];
    if (!t) return;
    ptsT[i] = (ptsT[i] || 0) + d;
    t.m.forEach((id) => (ptsP[id] = (ptsP[id] || 0) + d));
    saveLocal();
    renderAll(i);
    if (DB) {
      const o = { ["t_" + i]: d };
      t.m.forEach((id) => (o["p_" + id] = d));
      DB.doc("state/points")
        .inc(o)
        .catch(() => {});
    }
  }
  /** Reparte a todas las personas al azar entre los equipos. */
  function shuffle() {
    const ids = people.map((p) => p.id);
    for (let i = ids.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [ids[i], ids[j]] = [ids[j], ids[i]];
    }
    const k = Math.max(2, want);
    names = Array.from({ length: k }, (_, i) => {
      const o = names[i];
      return o && !/^Equipo \d+$/.test(o) ? o : "Equipo " + (i + 1);
    });
    ptsT = {};
    const tOf = {};
    ids.forEach((id, i) => (tOf[id] = i % k));
    people.forEach((p) => (p.t = tOf[p.id]));
    saveLocal();
    snd.deploy();
    renderAll();
    if (DB) {
      const ops = people.map((p) => ({ p: "people/" + p.id, d: { t: p.t } }));
      const z = {};
      for (let i = 0; i < 12; i++) z["t_" + i] = 0;
      ops.push({ p: "state/points", d: z });
      DB.batch(ops).catch(() => {});
      saveNames();
    }
    document.querySelectorAll(".groups .grp").forEach((el, i) => {
      el.style.animation = "none";
      void el.offsetWidth;
      el.style.animation = `pop .45s ${i * 90}ms both`;
    });
  }
  /** Agrega una persona (si el nombre se repite, le pone un número). */
  function addPerson(v) {
    v = v.trim().replace(/\s+/g, " ").slice(0, 60);
    if (!v) return;
    const base = v;
    let k = 2;
    while (people.some((p) => p.n.toLowerCase() === v.toLowerCase())) v = base + " " + k++;
    let t = -1;
    if (people.some((p) => p.t >= 0 && p.t < names.length)) {
      const cnt = names.map((_, i) => people.filter((p) => p.t === i).length),
        min = Math.min(...cnt),
        c = cnt.map((x, i) => (x === min ? i : -1)).filter((i) => i >= 0);
      t = c[Math.floor(Math.random() * c.length)];
    }
    const p = { id: uid(), n: v, at: Date.now(), t };
    people.push(p);
    saveLocal();
    if (DB)
      DB.doc("people/" + p.id)
        .set({ n: p.n, at: p.at, t: p.t })
        .catch(() => {});
    renderAll();
    snd.up();
  }
  function removePerson(id) {
    people = people.filter((p) => p.id !== id);
    saveLocal();
    if (DB)
      DB.doc("people/" + id)
        .delete()
        .catch(() => {});
    renderAll();
    snd.down();
  }
  document.addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    if (b.dataset.d) {
      const d = +b.dataset.d;
      addPts(+b.dataset.t, d);
      d > 0 ? snd.up() : snd.down();
    }
    if (b.dataset.px) removePerson(b.dataset.px);
    if (b.dataset.tc) {
      want = Math.max(2, Math.min(12, want + +b.dataset.tc));
      renderGroups();
      snd.card();
    }
    if (b.dataset.shuffle && people.length) shuffle();
    if (b.dataset.openpp) {
      $("pp").classList.add("on");
      setTimeout(() => {
        const i = $("pp").querySelector("input");
        if (i) i.focus();
      }, 50);
    }
    if (b.dataset.zero) {
      if (b.dataset.arm) {
        delete b.dataset.arm;
        b.textContent = "Reiniciar puntos";
        ptsT = {};
        ptsP = {};
        saveLocal();
        renderAll();
        if (DB)
          DB.doc("state/points")
            .delete()
            .catch(() => {});
      } else {
        b.dataset.arm = "1";
        b.textContent = "¿Segura? Toca otra vez";
        setTimeout(() => {
          delete b.dataset.arm;
          b.textContent = "Reiniciar puntos";
        }, 3000);
      }
    }
    if (b.dataset.go) goTo(+b.dataset.go);
  });
  document.addEventListener("input", (e) => {
    const t = e.target;
    if (!t.matches(".team input")) return;
    const i = +t.dataset.t;
    if (names[i] == null) return;
    names[i] = t.value.slice(0, 40);
    boards.forEach((el) => {
      const o = el.querySelector(`input[data-t="${i}"]`);
      if (o && o !== t) o.value = t.value;
    });
    clearTimeout(nameT);
    nameT = setTimeout(() => {
      renderAll();
      saveNames();
    }, 700);
  });
  document.addEventListener("submit", (e) => {
    const f = e.target;
    if (f.matches(".salaForm")) {
      e.preventDefault();
      const v = f.querySelector("input").value.trim();
      if (!BC.go(v)) f.querySelector("input").value = "";
      return;
    }
    if (!f.matches(".pform")) return;
    e.preventDefault();
    const i = f.querySelector("input");
    addPerson(i.value);
    i.value = "";
    i.focus();
  });
  /* ================================================================
   * Campeones
   * `champs()` devuelve el equipo o los equipos con más puntos.
   * ============================================================== */
  function champs() {
    const mx = Math.max(...game.teams.map((t) => t.p));
    return mx > 0 ? game.teams.filter((t) => t.p === mx) : [];
  }
  function drawRank() {
    const s = game.teams.map((t, i) => ({ ...t, c: TC[i % TC.length] })).sort((a, b) => b.p - a.p),
      mx = Math.max(1, ...s.map((t) => t.p)),
      ch = champs();
    $("wl").textContent =
      ch.length === 1
        ? "¡" + ch[0].n + " gana con " + ch[0].p + " puntos!"
        : ch.length > 1
          ? "¡Empate entre " + ch.map((t) => t.n).join(" y ") + "!"
          : "Puntos por equipo";
    $("rank").innerHTML = s
      .map(
        (t) =>
          `<div class="rkw"><div class="rk"><em>${s.findIndex((x) => x.p === t.p) + 1}</em><b style="color:${t.c}">${esc(t.n)}</b><div class="tr"><i data-w="${(Math.max(0, t.p) / mx) * 100}" style="${t.p === s[0].p && t.p > 0 ? "" : "background:var(--line)"}"></i></div><span>${t.p}</span></div><div class="rkm">${members(t).map(esc).join(" · ") || "Sin integrantes"}</div></div>`,
      )
      .join("");
    requestAnimationFrame(() =>
      requestAnimationFrame(() =>
        $("rank")
          .querySelectorAll("i")
          .forEach((i) => (i.style.width = i.dataset.w + "%")),
      ),
    );
  }
  /* ================================================================
   * Rondas de juego (diapositivas .play)
   * Cada diapositiva de juego tiene: sacar reto, iniciar/pausar el reloj, pista,
   * «¡Deploy!» (que pide confirmar «Está bien» o «Tiene errores») y ver solución.
   * Al sacar un reto se publica en `live` para que el panel muestre la solución.
   * ============================================================== */
  const catsHTML = (r) => {
    const n = {};
    r.r.forEach((k) => {
      const c = S[k];
      n[c] = (n[c] || 0) + 1;
    });
    return (
      '<span class="hl">Necesitan</span>' +
      Object.entries(n)
        .map(
          ([c, k], i) =>
            `<span style="animation-delay:${i * 90}ms"><i class="dot" style="background:${C[c][1]}"></i>${C[c][0]} × ${k}</span>`,
        )
        .join("")
    );
  };
  const skelHTML = (r) =>
    '<span class="hl">Así empieza la arquitectura</span><div class="slots">' +
    r.r
      .map((k, i) => {
        const c = C[S[k]];
        return `<span class="slot${i === 0 ? " f" : ""}" style="border-color:${c[1]};animation-delay:${i * 120}ms"><i style="background:${c[1]}"></i>${i === 0 ? SN[k] : c[0]}</span>`;
      })
      .join('<span class="sarr">→</span>') +
    "</div>";
  const fmt = (s) => Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0");
  const CIRC = 2 * Math.PI * 90;
  document.querySelectorAll(".play").forEach((el) => {
    const l = +el.dataset.l,
      sec = +el.dataset.sec,
      pool = R.filter((r) => r.l === l);
    let cur = -1,
      round = 0,
      left = sec,
      tk = null,
      done = false,
      used = [];
    el.innerHTML = `<div style="position:relative"><div class="flip"><div class="inner"><div class="face back"><div><b>?</b><span>Toca «Sacar reto»</span></div></div><div class="face front"></div></div></div><div class="over"><div><b>¡Tiempo!</b><p class="lead"></p></div></div><div class="over chk"><div><b>¡Deploy!</b><p class="lead">Revisen la arquitectura con la solución del panel.</p><div class="btns"><button class="pri okb" data-a="ok">Está bien</button><button data-a="bad">Tiene errores</button></div></div></div></div>
<div class="ctl"><span class="tag" style="background:${LV[l][1]}">${LV[l][0]}</span><h2>${l === 1 ? "¡A jugar!" : l === 2 ? "¡Duelo!" : "¡Duelo con caos!"}</h2>
<div class="ring"><svg viewBox="0 0 200 200"><circle class="bgc" cx="100" cy="100" r="90"/><circle class="fg" cx="100" cy="100" r="90" stroke-dasharray="${CIRC}" stroke-dashoffset="0"/></svg><div class="tm"><span>${fmt(sec)}</span><small><span class="lg">tiempo máximo</span><span class="sm">máximo</span></small></div></div>
<div class="btns"><button class="pri" data-a="draw">Sacar reto</button><button data-a="go" disabled>Iniciar</button><button data-a="hint" disabled>${l === 1 ? "Pista" : "Pista: arquitectura"}</button><button class="dep" data-a="dep" disabled>¡Deploy!</button><button data-a="sol" disabled>Ver solución</button></div>
<span class="round">Toca «Sacar reto» para empezar</span>${el.dataset.score ? '<div class="score"></div>' : ""}</div>`;
    const q = (s) => el.querySelector(s),
      flip = q(".flip"),
      front = q(".front"),
      ring = q(".ring"),
      fg = q(".fg"),
      tm = q(".tm span"),
      go = q("[data-a=go]"),
      hb = q("[data-a=hint]"),
      dep = q("[data-a=dep]"),
      sb = q("[data-a=sol]"),
      over = q(".over"),
      chk = q(".chk"),
      rd = q(".round");
    let wasRun = false;
    const TUP =
      l === 1
        ? "Nadie hizo Deploy: veamos la solución."
        : "Gana +2 el equipo con más cartas correctas en su mesa.";
    q(".over:not(.chk) .lead").textContent = TUP;
    const flash = (b, p) => {
      const o = over;
      o.querySelector("b").textContent = b;
      o.querySelector(".lead").textContent = p;
      o.classList.add("on", "win");
      setTimeout(() => {
        o.classList.remove("on", "win");
        o.querySelector("b").textContent = "¡Tiempo!";
        o.querySelector(".lead").textContent = TUP;
      }, 3600);
    };
    if (el.dataset.score) boards.push(q(".score"));
    const show = () => {
      tm.textContent = fmt(left);
      fg.style.strokeDashoffset = CIRC * (1 - left / sec);
      ring.classList.toggle("warn", left <= 10 && !done);
      ring.classList.toggle("done", done);
    };
    const stop = () => {
      clearInterval(tk);
      tk = null;
      ring.classList.remove("run");
      go.textContent = "Seguir";
    };
    const reset = () => {
      clearInterval(tk);
      tk = null;
      ring.classList.remove("run");
      left = sec;
      done = false;
      over.classList.remove("on", "win");
      chk.classList.remove("on");
      show();
      go.textContent = "Iniciar";
    };
    el.addEventListener("click", (e) => {
      const a = e.target.closest("[data-a]")?.dataset.a;
      if (!a) return;
      if (a === "draw") {
        const nt = Math.max(2, game.teams.filter((t) => t.m.length).length || game.teams.length);
        let ok = pool.map((r, i) => i).filter((i) => pool[i].m >= nt);
        if (!ok.length) {
          const mx = Math.max(...pool.map((r) => r.m));
          ok = pool.map((r, i) => i).filter((i) => pool[i].m === mx);
        }
        let av = ok.filter((i) => !used.includes(i) && i !== cur);
        if (!av.length) {
          used = used.filter((i) => !ok.includes(i));
          av = ok.filter((i) => i !== cur || ok.length === 1);
        }
        const n = av[Math.floor(Math.random() * av.length)];
        used.push(n);
        cur = n;
        round++;
        reset();
        [go, hb, dep].forEach((b) => (b.disabled = false));
        sb.disabled = true;
        const was = flip.classList.contains("up");
        flip.classList.remove("up");
        setTimeout(
          () => {
            const r = pool[cur];
            front.innerHTML = `<div class="bandt" style="background:${LV[l][1]}"><span>Reto ${round}</span><span>${r.r.length} cartas</span></div><div class="bd"><h3>${r.t}</h3><p>${r.s}</p><div class="hint">${l > 1 ? catsHTML(r) : ""}</div><div class="skel"></div></div>`;
            flip.classList.add("up");
            snd.flip();
            setLive({ t: r.t, l: l, round: round, chaos: null });
            rd.className = "round";
            rd.textContent = "Ronda " + round + " · toca «Iniciar» para arrancar el tiempo";
          },
          was ? 380 : 20,
        );
      }
      if (a === "hint" && cur >= 0) {
        if (l === 1) q(".hint").innerHTML = catsHTML(pool[cur]);
        else q(".skel").innerHTML = skelHTML(pool[cur]);
        hb.disabled = true;
        snd.flip();
      }
      if (a === "go") {
        if (done) return;
        if (tk) {
          stop();
          return;
        }
        snd.start();
        go.textContent = "Pausar";
        ring.classList.add("run");
        rd.className = "round";
        rd.textContent = "Ronda " + round + " · en juego";
        tk = setInterval(() => {
          left--;
          if (left <= 10 && left > 0) snd.tick();
          show();
          if (left <= 0) {
            left = 0;
            clearInterval(tk);
            tk = null;
            chk.classList.remove("on");
            ring.classList.remove("run");
            done = true;
            go.disabled = true;
            dep.disabled = true;
            sb.disabled = false;
            show();
            snd.buzz();
            over.classList.add("on");
            rd.textContent = "Se acabó el tiempo";
            setTimeout(() => over.classList.remove("on"), 4000);
          }
        }, 1000);
      }
      if (a === "sol" && cur >= 0 && done) {
        const r = pool[cur];
        q(".hint").innerHTML = "";
        q(".skel").innerHTML =
          `<span class="hl sol">Solución</span><div class="slots">${r.r.map((k, i) => `<span class="slot fill" style="border-color:${C[S[k]][1]};animation-delay:${i * 140}ms"><i style="background:${C[S[k]][1]}"></i>${SN[k]}</span>`).join('<span class="sarr">→</span>')}</div><p class="why">${WHY[r.t] || ""}</p>`;
        sb.disabled = true;
        hb.disabled = true;
        snd.flip();
        r.r.forEach((k, i) => setTimeout(snd.card, i * 140));
      }
      if (a === "dep" && cur >= 0 && !done) {
        wasRun = !!tk;
        clearInterval(tk);
        tk = null;
        ring.classList.remove("run");
        go.textContent = "Seguir";
        snd.deploy();
        chk.classList.add("on");
        rd.className = "round";
        rd.textContent = "¡Deploy! a los " + fmt(sec - left) + " · revisando…";
      }
      if (a === "ok" && !done) {
        chk.classList.remove("on");
        done = true;
        go.disabled = true;
        dep.disabled = true;
        sb.disabled = false;
        show();
        rd.className = "round yes";
        rd.textContent = "¡Deploy correcto! a los " + fmt(sec - left);
        burst(90);
        snd.win();
        if (el.dataset.chaos) setTimeout(openChaos, 900);
        else
          flash(
            l === 1 ? "¡Ganan la ronda!" : "¡Ganan el duelo!",
            l === 1 ? "+2 y una carta Well-Architected" : "+3 y una carta Well-Architected",
          );
      }
      if (a === "bad" && !done) {
        chk.classList.remove("on");
        snd.down();
        rd.className = "round no";
        rd.textContent =
          l === 1 ? "Tiene errores: siguen intentando" : "Tiene errores: ese equipo pierde 1 turno";
        if (wasRun) {
          go.textContent = "Iniciar";
          go.click();
        }
      }
    });
    show();
  });
  /* ================================================================
   * Carta de caos (nivel 3)
   * `openChaos()` saca un problema al azar con 30 segundos. `czState()` cambia
   * entre: en juego, sobrevivió, robo y respuesta.
   * ============================================================== */
  boards.push($("cscore"));
  let czT = null;
  const CZP = "30 segundos: tomen de la pila de rescate la carta que lo arregla y expliquen por qué.";
  const fixHTML = (cxt) => {
    const g = GX.find((x) => x[0] === cxt);
    return g
      ? `<div class="sflow">${g[1].map((k) => `<span class="schip" style="border-left-color:${C[S[k]][1]}">${SN[k]}</span>`).join('<span class="sarr">o</span>')}</div>`
      : "";
  };
  let czCur = "";
  function czState(st) {
    const cz = $("cz"),
      r = $("czr"),
      b = $("czb");
    cz.classList.toggle("done", st !== "run");
    if (st === "run") {
      r.innerHTML = "";
      b.innerHTML =
        '<button class="pri okb" data-cz="ok">¡Lo arreglaron!</button><button data-cz="no">No lo arreglaron</button>';
    }
    if (st === "ok") {
      r.innerHTML = `<div class="czw"><b>¡Sobrevivió!</b><span>+3 y una carta Well-Architected</span></div>${fixHTML(czCur)}`;
      b.innerHTML = '<button class="pri" data-cz="x">Cerrar</button>';
      snd.win();
      burst(160);
    }
    if (st === "no") {
      r.innerHTML =
        '<div class="czw robo"><b>¡Robo!</b><span>Los otros equipos: el primero que diga qué carta lo arregla y por qué gana +2. El equipo del Deploy se queda con +1.</span></div>';
      b.innerHTML =
        '<button class="pri" data-cz="ans">Ver la respuesta</button><button data-cz="x">Cerrar</button>';
      snd.alarm();
    }
    if (st === "ans") {
      r.insertAdjacentHTML("beforeend", fixHTML(czCur));
      b.innerHTML = '<button class="pri" data-cz="x">Cerrar</button>';
      snd.flip();
    }
  }
  function openChaos() {
    const cz = $("cz");
    cz.classList.remove("on", "late");
    void cz.offsetWidth;
    const cxt = X[Math.floor(Math.random() * X.length)];
    czCur = cxt;
    $("czt").textContent = cxt;
    $("czp").textContent = CZP;
    czState("run");
    setLive({ chaos: cxt });
    cz.classList.add("on");
    snd.alarm();
    let s = 30;
    $("czl").textContent = s;
    clearInterval(czT);
    czT = setInterval(() => {
      s--;
      $("czl").textContent = Math.max(s, 0);
      if (s <= 5 && s > 0) snd.tick();
      if (s <= 0) {
        clearInterval(czT);
        snd.buzz();
        $("czp").textContent = "¡Tiempo! ¿Lo arreglaron?";
        cz.classList.add("late");
      }
    }, 1000);
  }
  $("czb").onclick = (e) => {
    const b = e.target.closest("[data-cz]");
    if (!b) return;
    const a = b.dataset.cz;
    if (a === "x") {
      clearInterval(czT);
      $("cz").classList.remove("on", "late", "done");
      return;
    }
    if (a === "ok" || a === "no") clearInterval(czT);
    czState(a);
  };
  $("ppb").onclick = () => {
    $("pp").classList.add("on");
    setTimeout(() => {
      const i = $("pp").querySelector("input");
      if (i) i.focus();
    }, 50);
  };
  $("ppx").onclick = () => $("pp").classList.remove("on");
  $("pp").onclick = (e) => {
    if (e.target.id === "pp") $("pp").classList.remove("on");
  };
  /* ================================================================
   * Panel admin: soluciones y «Preparar la mesa»
   * `setupOf(reto)` reparte las cartas físicas para 2 o 3 equipos sin pasarse de
   * las copias de INV: nivel 1 = solución + trampas; niveles 2 y 3 = manos de 5,
   * mercado y (nivel 3) pila de rescate.
   * ============================================================== */
  const SLN = [
    "Portada",
    "Así se juega",
    "Armar equipos",
    "Nivel 1 · explicación",
    "Nivel 1 · juego",
    "Nivel 2 · explicación",
    "Nivel 2 · duelo",
    "Nivel 3 · explicación",
    "Nivel 3 · duelo con caos",
    "Campeones",
    "Rifa",
  ];
  const GLV = {
    1: ["Nivel 1 · Despegue", "#2bd4a8"],
    2: ["Nivel 2 · Constructor", "#ffa31a"],
    3: ["Nivel 3 · Arquitecto", "#ff5bd0"],
  };
  const gchip = (k, cl) => {
    const v = GS[k];
    return v
      ? `<span class="gchip${cl ? " " + cl : ""}" style="border-left-color:${GCC[v[1]]}">${v[0]}<small>${v[2]}</small></span>`
      : "";
  };
  let nT = 2;
  try {
    nT = +localStorage.getItem("bc-nT") || 2;
  } catch (e) {}
  const TRAPS = [
    "bm",
    "dwop",
    "vm",
    "dbserver",
    "san",
    "docstore",
    "netop",
    "idp",
    "ec2",
    "codecatalyst",
    "marketplace",
    "wat",
  ];
  const FILL = [
    "bm",
    "dwop",
    "vm",
    "dbserver",
    "san",
    "docstore",
    "netop",
    "idp",
    "ec2",
    "codecatalyst",
    "marketplace",
    "wat",
    "efs",
    "vpc",
    "opensearch",
    "redshift",
    "eks",
    "ecs",
  ];
  /** Qué cartas físicas recibe cada equipo, el mercado y el rescate para un reto. */
  function setupOf(r) {
    const sol = r.r,
      n = sol.length,
      res = r.l === 3 ? RESC : [];
    const left = {};
    Object.keys(INV).forEach((k) => (left[k] = INV[k] - (res.includes(k) ? 1 : 0)));
    const take = (k) => {
      if ((left[k] || 0) > 0) {
        left[k]--;
        return true;
      }
      return false;
    };
    const hands = [],
      teams = Math.min(nT, 3);
    const X2 = r.x || [];
    if (r.l === 1) {
      for (let t = 0; t < teams; t++) {
        const h = [];
        sol.forEach((k) => {
          if (take(k)) h.push(k);
        });
        let c = 0;
        for (const k of X2.slice(t * 2).concat(X2)) {
          if (c >= 2) break;
          if (!sol.includes(k) && !h.includes(k) && take(k)) {
            h.push(k);
            c++;
          }
        }
        for (const k of TRAPS.slice(t)) {
          if (!sol.includes(k) && !h.includes(k) && take(k)) {
            h.push(k);
            break;
          }
        }
        hands.push(h);
      }
      return { hands, mk: [], res };
    }
    for (let t = 0; t < teams; t++) {
      const h = [];
      [sol[t % n], sol[(t + 2) % n]].forEach((k) => {
        if (!h.includes(k) && take(k)) h.push(k);
      });
      for (const k of X2.slice(t * 2).concat(X2, FILL.slice(t * 3), FILL)) {
        if (h.length >= 5) break;
        if (!sol.includes(k) && !h.includes(k) && take(k)) h.push(k);
      }
      hands.push(h);
    }
    const inHands = new Set(hands.flat());
    const mk = [];
    sol.forEach((k) => {
      if (!inHands.has(k) && take(k)) mk.push(k);
    });
    r.b.forEach((k) => {
      if (mk.length < 5 && !mk.includes(k) && !sol.includes(k) && take(k)) mk.push(k);
    });
    for (const k of X2.concat(FILL)) {
      if (mk.length >= 5) break;
      if (!sol.includes(k) && !mk.includes(k) && take(k)) mk.push(k);
    }
    return { hands, mk, res };
  }
  const setupHTML = (r) => {
    const st = setupOf(r),
      fits = r.m >= nT;
    return `<div class="gset"><p class="glbl">Preparar la mesa · ${nT} equipos · este reto alcanza para ${r.m === 3 ? "2 o 3" : "2"} equipos</p>${fits ? "" : `<p class="gwarn">Con ${nT} equipos no alcanzan las cartas para este reto: la presentación no lo saca.</p>`}${st.hands.map((h, i) => `<div class="gsr"><b>Equipo ${i + 1}</b><div class="gflow">${h.map((k) => gchip(k, r.r.includes(k) ? "" : "tr")).join("")}</div></div>`).join("")}${r.l > 1 ? `<div class="gsr"><b>Mercado</b><div class="gflow">${st.mk.map((k) => gchip(k, r.r.includes(k) ? "" : "tr")).join("")}</div></div>` : ""}${r.l === 3 ? `<div class="gsr"><b>Rescate</b><div class="gflow">${st.res.map((k) => gchip(k, "bn")).join("")}</div></div>` : ""}<p class="gnote">${r.l === 1 ? "Cada equipo recibe sus cartas revueltas: las resaltadas son la solución y las grises son trampas (servicios que confunden y una carta on-premises)." : "Resaltadas: cartas de la solución. Grises: relleno. El resto de la caja, revuelto, es el mazo para robar."}${r.l === 3 ? " La pila de rescate va aparte, boca arriba, para el caos." : ""}</p></div>`;
  };
  const gcard = (r, live, story, round) =>
    `<article class="gsol${live ? " live" : ""}"><div class="t" style="background:${GLV[r.l][1]}"><span>${GLV[r.l][0]}${round ? " · Reto " + round : ""}</span><span>${r.r.length} cartas</span></div><div class="b"><h3>${r.t}</h3>${story ? `<p class="story">${story}</p>` : ""}<p class="glbl">Solución, en orden</p><div class="gflow">${r.r.map((k) => gchip(k)).join('<span class="garr">→</span>')}</div><p class="glbl">Bonus</p><div class="gflow">${r.b.map((k) => gchip(k, "bn")).join("")}</div>${r.x && false ? `<p class="glbl">Cartas trampa para la mesa</p><div class="gflow">${r.x.map((k) => gchip(k, "tr")).join("")}</div>` : ""}<p class="gwhy">${r.w}</p>${setupHTML(r)}</div></article>`;
  let gl = 0;
  function drawNT() {
    document
      .querySelectorAll(".ntsel")
      .forEach(
        (e) =>
          (e.innerHTML =
            '<span class="note">Equipos por mesa:</span> ' +
            [2, 3]
              .map((n) => `<button data-nt="${n}" class="${nT === n ? "sel" : ""}">${n}</button>`)
              .join(" ")),
      );
  }
  document.addEventListener("click", (e) => {
    const b = e.target.closest("button[data-nt]");
    if (!b) return;
    nT = +b.dataset.nt;
    try {
      localStorage.setItem("bc-nT", nT);
    } catch (x) {}
    drawNT();
    drawAll();
    drawLive();
  });
  function drawAll() {
    drawNT();
    $("gfil").innerHTML = [0, 1, 2, 3]
      .map(
        (n) =>
          `<button data-gl="${n}" class="${gl === n ? "sel" : ""}">${n ? "Nivel " + n : "Todos"}</button>`,
      )
      .join("");
    $("ggrid").innerHTML = GR.filter((r) => !gl || r.l === gl)
      .map((r) => gcard(r))
      .join("");
    $("gczAll").innerHTML = GX.map(
      (x) => `<div><b>${x[0]}</b><div class="gflow">${x[1].map((k) => gchip(k)).join("")}</div></div>`,
    ).join("");
  }
  drawAll();
  /* ================================================================
   * Panel admin: reglas, preguntas frecuentes, paso a paso y tus cartas
   * ============================================================== */
  const RULES = {
    1: {
      name: "Todos a la vez",
      win: "Gana el primer equipo que haga «¡Deploy!» con la arquitectura correcta.",
      steps: [
        "Lee el reto en voz alta (dice qué se necesita, no qué servicios).",
        "Entrega a cada equipo sus cartas revueltas: la solución y 3 trampas («Preparar la mesa»).",
        "Cada equipo elige las que sirven, las ordena y las explica.",
        "«¡Deploy!»: revisas con «En vivo». Si está bien, ganan; si no, siguen intentando.",
      ],
      pts: [
        ["Primer Deploy correcto", "+2"],
        ["El ganador saca una carta Well-Architected", "+1 o +3"],
        ["Deploy con errores", "siguen intentando"],
      ],
    },
    2: {
      name: "Carrera por turnos",
      win: "Gana el primer equipo que tenga toda la arquitectura en su mesa, bien explicada, y haga «¡Deploy!».",
      steps: [
        "Cada equipo recibe 5 cartas. En el centro: el mercado (5 boca arriba) y el mazo (boca abajo).",
        "Por turnos, cada equipo toma 1 carta (del mercado o del mazo), baja a su mesa las que sirven y deja en el mercado 1 que no le sirva.",
        "Cada carta que bajan la explican en una frase. Si no saben explicarla, vuelve al mercado.",
        "Cuando creen que está completa: «¡Deploy!». Revisas con «En vivo».",
      ],
      pts: [
        ["Primer Deploy correcto", "+3"],
        ["El ganador saca una carta Well-Architected", "+1 o +3"],
        ["Deploy con errores", "pierden 1 turno"],
        ["Se acaba el tiempo sin Deploy: el que tenga más cartas correctas en su mesa", "+2"],
      ],
    },
    3: {
      name: "La carrera, más caos",
      win: "Gana el equipo que hace «¡Deploy!» correcto y sobrevive al caos.",
      steps: [
        "Igual que el nivel 2, con la pila de rescate boca arriba junto al mazo.",
        "El primer «¡Deploy!» correcto recibe una carta de caos: sale sola en la pantalla.",
        "Ese equipo tiene 30 segundos para tomar de la pila de rescate la carta que lo arregla y explicar por qué.",
        "Si no lo logra: ¡robo! El primer equipo que diga la carta correcta y por qué se lo lleva.",
      ],
      pts: [
        ["Sobreviven al caos", "+3"],
        ["El ganador saca una carta Well-Architected", "+1 o +3"],
        ["Deploy correcto, pero no sobreviven", "+1"],
        ["Robo: otro equipo dice la carta correcta", "+2"],
        ["Se acaba el tiempo sin Deploy: el que tenga más cartas correctas en su mesa", "+2"],
      ],
    },
  };
  const FAQ = [
    [
      "¿Cómo gana un equipo en los niveles 2 y 3?",
      "No gana el que ponga más cartas: gana el primero que tenga <b>toda</b> la arquitectura en su mesa, bien explicada, y diga «¡Deploy!». Solo si se acaba el tiempo y nadie hizo Deploy, gana +2 el que tenga más cartas correctas.",
    ],
    [
      "¿Y si sacan una carta Well-Architected del mazo?",
      "No pasa: las cartas de premio Well-Architected (las de 1 o 3 puntos) <b>no van en el mazo</b>. Las tienes tú, aparte y boca abajo, y solo saca una el equipo que gana la ronda. Si alguna se coló en el mazo, se aparta y roban otra. Ojo: «Well-Architected Tool» es una carta de servicio normal y no da puntos.",
    ],
    [
      "¿Para quién es la carta de caos?",
      "Para el primer equipo que hace «¡Deploy!» correcto en el nivel 3. Tiene 30 segundos para arreglarlo con la pila de rescate.",
    ],
    [
      "¿Y si no arreglan el caos y otro equipo sí?",
      "Es un robo: el primer equipo que diga qué carta lo arregla y por qué gana +2. El equipo del Deploy se queda con +1 por su arquitectura.",
    ],
    [
      "¿Y si el Deploy tiene errores?",
      "En la pantalla toca «Tiene errores» y el tiempo sigue. En el nivel 1 siguen intentando; en los niveles 2 y 3 ese equipo pierde su siguiente turno.",
    ],
    [
      "¿Importa el orden de las cartas?",
      "La solución muestra un orden recomendado, del usuario a los datos. Si las cartas son las correctas y lo explican bien, cuenta aunque el orden cambie un poco.",
    ],
    [
      "¿Qué es la carta bonus?",
      "En cada solución sale CloudWatch como bonus. Si un equipo la agrega y explica para qué sirve, puedes darle +1 extra. Es opcional.",
    ],
    [
      "¿Cómo doy los puntos?",
      "En «Equipos y puntos» (o en la pantalla) toca +1, +2 o +3 en el equipo. Cada punto del equipo se suma a cada integrante.",
    ],
  ];
  function drawRules() {
    $("rgrid").innerHTML = [1, 2, 3]
      .map((l) => {
        const r = RULES[l];
        return `<article class="gsol rcard"><div class="t" style="background:${GLV[l][1]}"><span>${GLV[l][0]}</span><span>${r.name}</span></div><div class="b"><p class="rwin">${r.win}</p><ol class="nsteps">${r.steps.map((x) => `<li>${x}</li>`).join("")}</ol><table class="ptab">${r.pts.map((p) => `<tr><td>${p[0]}</td><td>${p[1]}</td></tr>`).join("")}</table></div></article>`;
      })
      .join("");
    $("faq").innerHTML = FAQ.map(
      (f, i) => `<details${i < 4 ? " open" : ""}><summary>${f[0]}</summary><p>${f[1]}</p></details>`,
    ).join("");
  }
  drawRules();
  const ptsBox = (l) => {
    const r = RULES[l];
    return r
      ? `<div class="cbox lpts"><h2>Cómo dar puntos · ${GLV[l][0]}</h2><p class="rwin">${r.win}</p><table class="ptab">${r.pts.map((p) => `<tr><td>${p[0]}</td><td>${p[1]}</td></tr>`).join("")}</table></div>`
      : "";
  };
  const TL = [
    [
      "Al llegar",
      "Portada",
      0,
      [
        "Mientras la gente llega, pide su nombre y escríbelo en «Equipos y puntos».",
        "Cuenta que cada carta es un servicio de AWS y el color es la categoría. Anuncia la rifa.",
      ],
    ],
    [
      "8:12",
      "Así se juega",
      0,
      [
        "Explica los 4 pasos con el ejemplo animado.",
        "La idea: en cada nivel gana el primer «¡Deploy!» correcto.",
      ],
    ],
    [
      "8:13",
      "¡Armemos los equipos!",
      1,
      ["Elige 2 o 3 equipos y toca «Armar equipos al azar». Quedan para los tres niveles."],
    ],
    ["8:15", "Nivel 1 · explicación", 0, ["La animación marca cada paso. Tú narras."]],
    [
      "8:16–8:25",
      "Nivel 1 · ¡A jugar!",
      1,
      [
        "«Sacar reto» → en «En vivo» mira «Preparar la mesa» y reparte → «Iniciar» (máx. 5 min).",
        "«¡Deploy!» → revisa con «En vivo» → «Está bien» o «Tiene errores».",
        "Ganador: +2 y una carta Well-Architected. Luego «Ver solución».",
      ],
    ],
    [
      "8:25",
      "Nivel 2 · explicación",
      0,
      ["La animación muestra un turno: toma 1, baja, deja 1, y el Deploy."],
    ],
    [
      "8:27–8:41",
      "Nivel 2 · ¡Duelo!",
      1,
      [
        "Reparte manos y mercado según «Preparar la mesa». El resto, revuelto, es el mazo.",
        "«Sacar reto» → «Iniciar» (máx. 7 min). Turnos en orden.",
        "Primer Deploy correcto: +3 y Well-Architected. Con errores: pierden 1 turno.",
      ],
    ],
    [
      "8:41",
      "Nivel 3 · explicación",
      0,
      ["La animación muestra el Deploy, el caos, la pila de rescate y el robo."],
    ],
    [
      "8:42–8:52",
      "Nivel 3 · ¡Duelo con caos!",
      1,
      [
        "Igual que el nivel 2, con la pila de rescate boca arriba.",
        "Al tocar «Está bien» sale el caos solo. «En vivo» te dice qué carta lo arregla.",
        "Sobreviven: +3 y Well-Architected. Si no: +1 y robo (+2 al que lo arregle).",
      ],
    ],
    ["8:52", "Campeones", 0, ["El ranking por equipos se arma solo."]],
    [
      "8:54–9:00",
      "Rifa",
      1,
      ["Sortea el Pad mouse y luego la diadema. Mientras, recoge y cuenta las cartas."],
    ],
  ];
  $("tl").innerHTML = TL.map(
    (t) =>
      `<li><time>${t[0]}</time><div class="tlb"><div class="k"><b>${t[1]}</b><span class="pill${t[2] ? " g" : ""}">${t[2] ? "Se juega" : "Explicas"}</span></div><ul>${t[3].map((x) => `<li>${x}</li>`).join("")}</ul></div></li>`,
  ).join("");
  {
    const cats = {};
    Object.keys(INV).forEach((k) => {
      const c = S[k];
      (cats[c] = cats[c] || []).push(k);
    });
    const pile = (title, col, keys, note) =>
      `<div class="pile2" style="--pc:${col}"><div class="pih"><i></i><b>${title}</b><span>${keys.reduce((a, k) => a + (INV[k] || 0), 0)} cartas</span></div><div class="gflow">${keys.map((k) => `<span class="gchip" style="border-left-color:${col}">${SN[k]} <em>×${INV[k]}</em></span>`).join("")}</div>${note ? `<p class="note">${note}</p>` : ""}</div>`;
    $("piles").innerHTML =
      Object.keys(C)
        .filter((c) => cats[c] && c !== "onprem")
        .map((c) =>
          pile(
            C[c][0],
            C[c][1],
            cats[c].sort((a, b) => SN[a].localeCompare(SN[b])),
          ),
        )
        .join("") +
      (cats.onprem ? pile("On-premises (trampas)", C.onprem[1], cats.onprem) : "") +
      pile(
        "Pila de rescate · solo nivel 3",
        "#ff4d6d",
        RESC,
        "Aparta 1 de cada una al empezar el nivel 3. En los niveles 1 y 2 van con su color.",
      ) +
      `<div class="pile2" style="--pc:#ff9900"><div class="pih"><i></i><b>Premios Well-Architected</b><span>aparte</span></div><p class="note">Las cartas de 1 o 3 puntos. Boca abajo, contigo. Nunca van en el mazo: solo saca una el equipo que gana la ronda.</p></div>`;
  }
  {
    const uses = {};
    R.forEach((r) => r.r.forEach((k) => (uses[k] = (uses[k] || 0) + 1)));
    RESC.forEach((k) => (uses[k] = uses[k] || 0));
    const reqFor = (r, k, t) =>
      r.r.filter((x) => x === k).length * t + (r.l === 3 && RESC.includes(k) ? 1 : 0);
    const needOf = (k, t) =>
      Math.max(RESC.includes(k) ? 1 : 0, ...R.map((r) => (r.r.includes(k) ? reqFor(r, k, t) : 0)));
    const order = Object.keys(uses).sort((a, b) => uses[b] - uses[a] || SN[a].localeCompare(SN[b]));
    const def = () => Object.fromEntries(Object.entries(INV).map(([k, v]) => [k, String(v)]));
    let cnts;
    try {
      cnts = JSON.parse(localStorage.getItem("bcd-cnt2") || "null") || def();
    } catch (e) {
      cnts = def();
    }
    const has = (k) => (cnts[k] === "" || cnts[k] == null ? null : +cnts[k]);
    const stOf = (k) => {
      const h = has(k);
      if (h === null) return '<span class="st n">Sin contar</span>';
      const n2 = needOf(k, 2),
        n3 = needOf(k, 3);
      return h >= n3
        ? '<span class="st g">Alcanza para 3</span>'
        : h >= n2
          ? '<span class="st y">Alcanza para 2</span>'
          : '<span class="st r">Faltan ' + (n2 - h) + "</span>";
    };
    const okR = (r, t) =>
      r.r.every((k) => {
        const h = has(k);
        return h !== null && h >= reqFor(r, k, t);
      });
    const drawRok = () => {
      $("rok").innerHTML = R.map((r) => {
        const a = okR(r, 2),
          b = okR(r, 3);
        return `<div><b>${r.t}</b><span>Nivel ${r.l} · 2 equipos ${a ? '<span class="st g">sí</span>' : '<span class="st r">no</span>'} · 3 equipos ${b ? '<span class="st g">sí</span>' : '<span class="st r">no</span>'}</span></div>`;
      }).join("");
    };
    $("needT").innerHTML = order
      .map(
        (k) =>
          `<tr><td>${SN[k]}${RESC.includes(k) ? ' <span class="pill">rescate</span>' : ""}</td><td class="c">${uses[k]}</td><td class="c">${needOf(k, 2)}</td><td class="c">${needOf(k, 3)}</td><td class="c"><input inputmode="numeric" data-k="${k}" value="${has(k) ?? ""}" aria-label="Copias de ${SN[k]}"></td><td data-st="${k}">${stOf(k)}</td></tr>`,
      )
      .join("");
    drawRok();
    $("needT").addEventListener("input", (e) => {
      const i = e.target;
      if (!i.dataset.k) return;
      i.value = i.value.replace(/\D/g, "");
      cnts[i.dataset.k] = i.value;
      try {
        localStorage.setItem("bcd-cnt2", JSON.stringify(cnts));
      } catch (x) {}
      document.querySelector(`[data-st="${i.dataset.k}"]`).innerHTML = stOf(i.dataset.k);
      drawRok();
    });
    const g = (k) => {
      try {
        return localStorage.getItem("bcd-" + k) || "";
      } catch (e) {
        return "";
      }
    };
    $("ca").value = g("a");
    $("cb").value = g("b");
    const cnt = () => {
      const a = $("ca").value,
        b = $("cb").value,
        o = $("cst");
      o.className = "st";
      if (a === "" || b === "") {
        o.textContent = "";
        return;
      }
      if (+a === +b) {
        o.textContent = "Completo";
        o.classList.add("g");
      } else {
        o.textContent = (+a > +b ? "Faltan " : "Sobran ") + Math.abs(a - b);
        o.classList.add("r");
      }
    };
    cnt();
    ["ca", "cb"].forEach((id) =>
      $(id).addEventListener("input", (e) => {
        e.target.value = e.target.value.replace(/\D/g, "");
        try {
          localStorage.setItem("bcd-" + id.slice(1), e.target.value);
        } catch (x) {}
        cnt();
      }),
    );
  }
  /* ================================================================
   * Panel admin: «En vivo»
   * `live` = {slide, t (reto), l (nivel), round, chaos}. Lo escribe la
   * presentación y lo leen los paneles.
   * ============================================================== */
  let live = store.get("live", {}),
    lBusy = false,
    lDirty = false,
    lastSeen = "";
  function saveLive() {
    store.set("live", live);
    if (!DB) return;
    if (lBusy) {
      lDirty = true;
      return;
    }
    lBusy = true;
    DB.doc("state/live")
      .set(JSON.parse(JSON.stringify(live)))
      .catch(() => {})
      .finally(() => {
        lBusy = false;
        if (lDirty) {
          lDirty = false;
          saveLive();
        }
      });
  }
  const setLive = (o) => {
    Object.assign(live, o);
    saveLive();
    drawLive();
  };
  /** Pinta la pestaña «En vivo» con el reto, la carta de caos y cómo dar puntos. */
  function drawLive() {
    $("lvSlide").textContent = live.slide != null && SLN[live.slide] ? SLN[live.slide] : "—";
    const r = GR.find((x) => x.t === live.t),
      rs = R.find((x) => x.t === live.t);
    const key = (live.t || "") + "|" + (live.round || "") + "|" + (live.chaos || "");
    $("lvPts").innerHTML = live.l ? ptsBox(live.l) : "";
    $("lvReto").innerHTML = r
      ? gcard(r, true, rs ? rs.s : "", live.round)
      : '<p class="empty">Cuando saques un reto en la presentación, aquí aparece su solución al instante.</p>';
    const cx = live.chaos ? GX.find((x) => x[0] === live.chaos) : null;
    $("lvChaos").innerHTML = cx
      ? `<div class="gcz"><div class="hot"><b>Caos: ${cx[0]}</b><div class="gflow">${cx[1].map((k) => gchip(k)).join("")}</div></div></div>`
      : "";
    if (key !== lastSeen && lastSeen !== "" && document.body.classList.contains("cm")) {
      const t = document.querySelector("[data-tab=live]");
      if (!t.classList.contains("sel")) t.classList.add("new");
      snd.card();
    }
    lastSeen = key;
  }
  drawLive();
  document.addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    if (b.dataset.gl != null) {
      gl = +b.dataset.gl;
      drawAll();
    }
    if (b.dataset.tab) {
      document.querySelectorAll("[data-tab]").forEach((x) => {
        x.classList.toggle("sel", x === b);
        if (x === b) x.classList.remove("new");
      });
      document.querySelectorAll(".tabp").forEach((p) => (p.hidden = p.dataset.p !== b.dataset.tab));
    }
  });
  /* ================================================================
   * Reiniciar
   * `resetGame(false)` borra equipos, puntos, rifa y reto en vivo.
   * `resetGame(true)` además borra a las personas y elimina la sala (deja una
   * marca deleted en state/meta para que los otros dispositivos salgan).
   * ============================================================== */
  async function resetGame(all) {
    names = ["Equipo 1", "Equipo 2"];
    want = 2;
    ptsT = {};
    ptsP = {};
    wins = [null, null];
    live = {};
    if (all) {
      const ids = people.map((p) => p.id);
      people = [];
      clearLocal();
      renderAll();
      drawWins();
      drawLive();
      snd.down();
      if (DB) {
        const ops = [{ p: "state/meta", d: { deleted: true, at: Date.now() } }].concat(
          ids.map((id) => ({ p: "people/" + id, del: 1 })),
          ["state/game", "state/points", "state/raffle", "state/live"].map((d) => ({ p: d, del: 1 })),
        );
        await Promise.race([DB.batch(ops).catch(() => {}), new Promise((r) => setTimeout(r, 6000))]);
      }
      if (window.BC && BC.forget) {
        BC.forget();
        return;
      }
      return;
    }
    people.forEach((p) => (p.t = -1));
    saveLocal();
    renderAll();
    saveRaffle();
    drawWins();
    saveLive();
    drawLive();
    snd.down();
    if (DB) {
      DB.batch(
        people.map((p) => ({ p: "people/" + p.id, d: { t: -1 } })).concat([{ p: "state/points", del: 1 }]),
      ).catch(() => {});
      saveNames();
    }
  }
  document.addEventListener("click", (e) => {
    const b = e.target.closest("button[data-reset]");
    if (!b) return;
    if (b.dataset.arm) {
      delete b.dataset.arm;
      b.textContent = b.dataset.label;
      resetGame(b.dataset.reset === "all");
    } else {
      b.dataset.arm = "1";
      b.textContent = "¿Segura? Toca otra vez";
      setTimeout(() => {
        delete b.dataset.arm;
        b.textContent = b.dataset.label;
      }, 3000);
    }
  });
  /* ================================================================
   * Rifa
   * Pad mouse entre todos (con un poco más de peso para quien tiene más puntos)
   * y diadema entre el equipo campeón. Nadie gana dos premios.
   * ============================================================== */
  function saveRaffle() {
    store.set("wins", wins);
    if (DB)
      DB.doc("state/raffle")
        .set({ wins })
        .catch(() => {});
  }
  function drawWins() {
    [0, 1].forEach((i) => {
      const p = $("pz" + i);
      p.classList.toggle("won", !!wins[i]);
      p.querySelector(".reel").textContent = wins[i] || "?";
      p.querySelector("button").textContent = wins[i] ? "Sortear otra vez" : "Sortear";
    });
  }
  document.querySelectorAll("[data-pz]").forEach(
    (b) =>
      (b.onclick = () => {
        const i = +b.dataset.pz,
          other = wins[1 - i];
        let pool = people.filter((p) => p.n !== other);
        if (i === 1) {
          const ids = new Set(champs().flatMap((t) => t.m));
          const cp = pool.filter((p) => ids.has(p.id));
          if (cp.length) pool = cp;
        }
        if (!pool.length) {
          $("rl").textContent = "Agrega los nombres en «Participantes», arriba.";
          return;
        }
        const wt = pool.map((p) => (i === 0 ? 1 + Math.max(0, ptsP[p.id] || 0) : 1));
        let r = Math.random() * wt.reduce((a, b) => a + b, 0),
          wi = 0;
        while (wi < pool.length - 1 && (r -= wt[wi]) > 0) wi++;
        const win = pool[wi].n,
          card = $("pz" + i),
          reel = card.querySelector(".reel");
        card.classList.remove("won");
        document.querySelectorAll("[data-pz]").forEach((x) => (x.disabled = true));
        let d = 60,
          tot = 0;
        const spin = () => {
          reel.textContent = pool[Math.floor(Math.random() * pool.length)].n;
          snd.roll();
          tot += d;
          d *= 1.08;
          if (tot < 3200) setTimeout(spin, d);
          else {
            wins[i] = win;
            saveRaffle();
            drawWins();
            snd.win();
            burst(180);
            document.querySelectorAll("[data-pz]").forEach((x) => (x.disabled = false));
          }
        };
        spin();
      }),
  );
  /* ================================================================
   * Confeti
   * ============================================================== */
  const cv = $("cf"),
    cx = cv.getContext("2d");
  let parts = [],
    raf = 0,
    t0 = 0;
  /** Lanza `n` papelitos de confeti. */
  function burst(n) {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    cv.width = innerWidth;
    cv.height = innerHeight;
    const cols = ["#ff9900", "#01a88d", "#a166ff", "#e7157b", "#7aa116", "#ffffff"];
    for (let k = 0; k < n; k++)
      parts.push({
        x: Math.random() * cv.width,
        y: -20 - Math.random() * cv.height * 0.5,
        vx: (Math.random() - 0.5) * 3,
        vy: 2 + Math.random() * 4,
        r: Math.random() * 6.28,
        s: 6 + Math.random() * 7,
        c: cols[k % cols.length],
      });
    t0 = performance.now();
    if (!raf) raf = requestAnimationFrame(step);
  }
  function step(t) {
    cx.clearRect(0, 0, cv.width, cv.height);
    parts.forEach((p) => {
      p.x += p.vx;
      p.y += p.vy;
      p.r += 0.1;
      cx.save();
      cx.translate(p.x, p.y);
      cx.rotate(p.r);
      cx.fillStyle = p.c;
      cx.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2);
      cx.restore();
    });
    parts = parts.filter((p) => p.y < cv.height + 20);
    if (parts.length && t - t0 < 6000) raf = requestAnimationFrame(step);
    else {
      parts = [];
      raf = 0;
      cx.clearRect(0, 0, cv.width, cv.height);
    }
  }
  $("party").onclick = () => {
    snd.win();
    burst(180);
  };
  /* ================================================================
   * Navegación entre diapositivas y portada animada
   * El mazo es un carrusel horizontal con scroll-snap. `mark()` detecta la
   * diapositiva visible y arranca o detiene sus animaciones.
   * ============================================================== */
  const deck = $("deck"),
    slides = [...deck.children];
  let idx = -1;
  {
    const dr = document.createElement("div");
    dr.className = "drift";
    dr.setAttribute("aria-hidden", "true");
    document.querySelector(".cover").appendChild(dr);
    const cols0 = 0,
      cols = ["#ed7100", "#7aa116", "#c925d1", "#8c4fff", "#dd344c", "#e7157b", "#01a88d", "#3f48cc"];
    dr.innerHTML = Array.from(
      { length: 14 },
      (_, i) =>
        `<i style="left:${(i * 7.3 + Math.random() * 5) % 100}%;--w:${26 + Math.random() * 30}px;--c:${cols[i % cols.length]};--d:${14 + Math.random() * 12}s;--dl:${-Math.random() * 20}s;--r:${-30 + Math.random() * 60}deg"></i>`,
    ).join("");
    document.querySelectorAll(".hud span").forEach((e, i) => e.style.setProperty("--b", i));
    // Al tocar una carta de la portada se voltea y muestra un chiste corto de la nube.
    const MEMES = [
      "Funciona en mi local 🤷",
      "Es DNS. Siempre es DNS.",
      "¿Deploy un viernes? 😅",
      "Serverless… pero sí hay servidores",
      "Mi factura de AWS: 👀",
      "Ctrl+Z no existe en producción",
      "¿Ya probaste apagar y prender la instancia?",
      "us-east-1 también tiene días malos",
      "La respuesta del arquitecto: «depende»",
      "Hoy aprendí qué es el egress 💸",
    ];
    let ultimoMeme = -1;
    fanC.forEach((el) =>
      el.addEventListener("click", () => {
        if (el.classList.contains("volteada")) return;
        let n;
        do n = Math.floor(Math.random() * MEMES.length);
        while (n === ultimoMeme);
        ultimoMeme = n;
        el.querySelector(".dorso b").textContent = MEMES[n];
        el.classList.add("volteada");
        snd.flip();
        setTimeout(() => {
          el.classList.remove("volteada");
          snd.flip();
        }, 2600);
      }),
    );
    setInterval(() => {
      if (idx !== 0 || document.hidden || document.body.classList.contains("cm")) return;
      fan(false);
      snd.card();
      setTimeout(() => {
        if (idx === 0) {
          fan(true);
          setTimeout(snd.card, 150);
        }
      }, 650);
    }, 9000);
  }

  $("dots").innerHTML = slides
    .map(
      (s, i) =>
        `<button data-i="${i}" class="${s.classList.contains("g") ? "g" : ""}" aria-label="Diapositiva ${i + 1}"></button>`,
    )
    .join("");
  const goTo = (i) => {
    i = Math.max(0, Math.min(slides.length - 1, i));
    deck.scrollTo({ left: slides[i].offsetLeft });
  };
  /** Se llama al hacer scroll: activa la diapositiva visible y avisa al panel. */
  function mark() {
    if (!deck.clientWidth) return;
    const i = Math.round(deck.scrollLeft / deck.clientWidth);
    if (i === idx) return;
    const old = slides[idx];
    if (old && old.dataset.demo) demos[old.dataset.demo].stop();
    idx = i;
    const s = slides[i];
    if (s.scrollTop) s.scrollTo({ top: 0 });
    slides.forEach((x, k) => x.classList.toggle("on", k === i));
    [...$("dots").children].forEach((d, k) => d.classList.toggle("on", k === i));
    $("prev").disabled = i === 0;
    $("next").textContent = i === slides.length - 1 ? "Al inicio" : "Siguiente";
    fan(i === 0);
    liftLoop(i === 0);
    if (!document.body.classList.contains("cm")) setLive({ slide: i });
    if (s.dataset.demo) {
      demos[s.dataset.demo].reset();
      demos[s.dataset.demo].run();
    }
    if (s.dataset.rank) {
      drawRank();
      setTimeout(() => {
        snd.win();
        burst(160);
      }, 700);
    }
    if (i > 0) snd.card();
  }
  /* ================================================================
   * Ajuste de tamaño de cada diapositiva
   * `fit(i)` usa CSS zoom para que el contenido quepa sin scroll vertical:
   * agranda en pantallas grandes y achica hasta un mínimo en pantallas pequeñas.
   * `zMemo` recuerda el zoom de cada diapositiva para que no salte.
   * ============================================================== */
  const zMemo = {};
  /** Ajusta el zoom de la diapositiva `i` para que quepa sin scroll. */
  function fit(i) {
    const sl = slides[i];
    if (!sl || !deck.clientWidth) return;
    const c = sl.firstElementChild;
    if (!c) return;
    c.style.zoom = "";
    if (sl.dataset.demo && demos[sl.dataset.demo]) demos[sl.dataset.demo].prime();
    const cs = getComputedStyle(sl),
      pad = parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom),
      avail = sl.clientHeight - pad;
    c.style.minHeight = "0px";
    const nat = c.getBoundingClientRect().height;
    c.style.minHeight = "";
    const small = innerWidth < 600 || innerHeight < 520,
      minZ = small ? 0.74 : 0.5;
    let z = 1;
    if (!small && nat > 0 && nat < avail * 0.92 && sl.clientWidth >= 900)
      z = Math.min(sl.classList.contains("cover") ? 1.06 : 1.32, (avail / nat) * 0.95);
    if (z !== 1) c.style.zoom = z;
    if (zMemo[i] && zMemo[i] < z) {
      z = zMemo[i];
      c.style.zoom = z;
    }
    for (let k = 0; k < 6; k++) {
      const need = sl.scrollHeight - pad;
      if (need <= avail + 1) break;
      z = Math.max(minZ, ((z * avail) / need) * 0.98);
      c.style.zoom = z;
      if (z <= minZ) break;
    }
    zMemo[i] = z;
  }
  setInterval(() => {
    const i = Math.max(idx, 0),
      sl = slides[i];
    if (!sl || !deck.clientWidth || document.body.classList.contains("cm")) return;
    if (sl.scrollHeight > sl.clientHeight + 2) fit(i);
  }, 600);
  let fitT = null;
  const fitSoon = () => {
    clearTimeout(fitT);
    fitT = setTimeout(fitAll, 120);
  };
  const fitAll = () => slides.forEach((s, i) => fit(i));
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitAll);
  addEventListener("resize", () => {
    clearTimeout(fitT);
    fitT = setTimeout(fitAll, 150);
  });
  deck.addEventListener("scroll", () => requestAnimationFrame(mark), { passive: true });
  $("dots").onclick = (e) => {
    const b = e.target.closest("[data-i]");
    if (b) goTo(+b.dataset.i);
  };
  $("prev").onclick = () => goTo(idx - 1);
  $("next").onclick = () => goTo(idx === slides.length - 1 ? 0 : idx + 1);
  let navLock = 0;
  addEventListener("keydown", (e) => {
    if (e.target.matches("input,textarea")) return;
    const k = e.key;
    if (!["ArrowRight", "ArrowLeft", "PageDown", "PageUp", " "].includes(k)) return;
    if (document.body.classList.contains("cm")) return;
    e.preventDefault();
    if (e.repeat || Date.now() < navLock) return;
    navLock = Date.now() + 450;
    goTo(idx + (k === "ArrowLeft" || k === "PageUp" ? -1 : 1));
  });
  let lastW = 0,
    lastH = 0;
  const ro = new ResizeObserver(() => {
    if (!deck.clientWidth) return;
    goTo(Math.max(idx, 0));
    if (deck.clientWidth !== lastW || deck.clientHeight !== lastH) {
      lastW = deck.clientWidth;
      lastH = deck.clientHeight;
      Object.keys(zMemo).forEach((k) => delete zMemo[k]);
      fitSoon();
    }
  });
  ro.observe(deck);
  renderAll();
  drawWins();
  /* ================================================================
   * Vista: presentación o panel admin
   * Con #control (o #control/<pestaña>) se muestra el panel admin en vez del mazo.
   * ============================================================== */
  /** Muestra la presentación o el panel admin según la URL. */
  function view() {
    const c = location.hash.startsWith("#control");
    const tb = c && document.querySelector(`[data-tab="${location.hash.split("/")[1] || ""}"]`);
    if (tb) tb.click();
    document.body.classList.toggle("cm", c);
    $("ctrl").hidden = !c;
    if (!c)
      requestAnimationFrame(() => {
        if (deck.clientWidth) goTo(Math.max(idx, 0));
        mark();
        fitAll();
      });
  }
  addEventListener("hashchange", view);
  view();
  /* ================================================================
   * Conexión con Firebase
   * Si js/firebase-config.js tiene datos, `bcConnect()` (js/sync.js) conecta con
   * la sala y aquí se escuchan los cambios de people/ y state/. Sin Firebase,
   * todo funciona en un solo dispositivo.
   * ============================================================== */
  const setSync = (t, ok) => {
    const e = $("sync");
    e.textContent = t;
    e.className = "sync" + (ok === true ? " ok" : ok === false ? " bad" : "");
  };
  const offline =
    !window.BC || !BC.configured
      ? "Modo sin conexión: lo que anotes queda solo en este dispositivo"
      : !BC.sala
        ? "Sin sala: crea o abre una sala para conectar el iPad y el computador"
        : "Sin conexión: lo que anotes queda solo en este dispositivo";
  let tmo = setTimeout(
    () => setSync("Aún no conecta: lo que anotes queda solo en este dispositivo", false),
    10000,
  );
  const useDb = window.bcConnect ? window.bcConnect() : Promise.resolve(null);
  useDb
    .then((d) => {
      if (!d) {
        clearTimeout(tmo);
        setSync(offline, false);
        return;
      }
      DB = d;
      let firstP = true,
        firstG = true;
      DB.collection("people").onSnapshot(
        (sn) => {
          if (!sn.metadata.fromCache) {
            clearTimeout(tmo);
            setSync("Sincronizado · sala " + BC.sala, true);
          }
          if (firstP && !sn.metadata.fromCache && sn.empty && people.length) {
            firstP = false;
            DB.batch(people.map((p) => ({ p: "people/" + p.id, d: { n: p.n, at: p.at, t: p.t } }))).catch(
              () => {},
            );
            return;
          }
          if (!sn.metadata.fromCache) firstP = false;
          people = sn.docs
            .map((x) => {
              const v = x.data() || {};
              return {
                id: x.id,
                n: String(v.n || "").slice(0, 60),
                at: +v.at || 0,
                t: Number.isInteger(v.t) ? v.t : -1,
              };
            })
            .sort((a, b) => a.at - b.at);
          saveLocal();
          renderAll();
        },
        () => {
          clearTimeout(tmo);
          setSync("Se perdió la conexión: recarga la página", false);
        },
      );
      DB.doc("state/game").onSnapshot(
        (sn) => {
          if (nBusy || nDirty) return;
          if (!sn.exists) {
            if (firstG && !sn.metadata.fromCache) {
              firstG = false;
              saveNames();
            }
            return;
          }
          firstG = false;
          const v = sn.data() || {};
          if (Array.isArray(v.names) && v.names.length >= 2) {
            names = v.names.slice(0, 12).map((n, i) => String(n || "Equipo " + (i + 1)).slice(0, 40));
            want = names.length;
            saveLocal();
            renderAll();
          }
        },
        () => {},
      );
      DB.doc("state/points").onSnapshot(
        (sn) => {
          const v = sn.exists ? sn.data() || {} : {};
          const T = {},
            P = {};
          Object.entries(v).forEach(([k, x]) => {
            const n = +x || 0;
            if (k.startsWith("t_")) T[+k.slice(2)] = n;
            else if (k.startsWith("p_")) P[k.slice(2)] = n;
          });
          ptsT = T;
          ptsP = P;
          saveLocal();
          renderAll();
        },
        () => {},
      );
      DB.doc("state/meta").onSnapshot(
        (sn) => {
          if (sn.exists && (sn.data() || {}).deleted === true) {
            clearLocal();
            setSync("Esta sala se eliminó. Abre o crea una sala nueva.", false);
            setTimeout(() => BC.forget(), 1200);
          }
        },
        () => {},
      );
      DB.doc("state/live").onSnapshot(
        (sn) => {
          if (lBusy || lDirty) return;
          if (!sn.exists) {
            if (!sn.metadata.fromCache && live.t) {
              live = {};
              store.set("live", live);
              drawLive();
            }
            return;
          }
          const v = sn.data() || {};
          live = {
            slide: Number.isInteger(v.slide) ? v.slide : null,
            t: typeof v.t === "string" ? v.t : null,
            l: +v.l || null,
            round: +v.round || null,
            chaos: typeof v.chaos === "string" ? v.chaos : null,
          };
          store.set("live", live);
          drawLive();
        },
        () => {},
      );
      DB.doc("state/raffle").onSnapshot(
        (sn) => {
          if (!sn.exists) {
            if (!sn.metadata.fromCache && (wins[0] || wins[1])) {
              wins = [null, null];
              store.set("wins", wins);
              drawWins();
            }
            return;
          }
          const v = sn.data() || {};
          if (Array.isArray(v.wins)) {
            wins = [v.wins[0] ? String(v.wins[0]) : null, v.wins[1] ? String(v.wins[1]) : null];
            drawWins();
          }
        },
        () => {},
      );
    })
    .catch(() => {
      clearTimeout(tmo);
      setSync(offline, false);
    });
  mark();
}
