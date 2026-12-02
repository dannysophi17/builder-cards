/*
 * Builder Cards · Modo práctica
 * ------------------------------------------------------------------
 * Juego para una persona, sin panel admin ni cartas físicas.
 *
 * Flujo:
 *   1. Pantalla de inicio: se elige un nivel.
 *   2. Ronda: se lee el reto, se tocan cartas de la mano para ponerlas
 *      en el tablero (un diagrama en zigzag) y se hace «¡Deploy!».
 *   3. Resultado: puntos, solución recomendada y siguiente reto.
 *   En los niveles 3 y 4, después de un Deploy correcto llega una
 *   carta de caos que se arregla eligiendo una carta de rescate.
 *
 * Los datos (servicios, retos, caos) vienen de js/data.js (objeto BCD).
 *
 * Detalle importante de diseño: la ronda se dibuja UNA sola vez. Al tocar
 * una carta solo se mueve ese elemento del DOM (con una animación FLIP),
 * así nada parpadea ni vuelve a animarse.
 */
(() => {
  "use strict";

  const {
    CATEGORIES,
    SERVICES,
    RETOS,
    CHAOS,
    RESCUE,
    LEVELS,
    ICON,
    EXPERT_SERVICES,
    EXPERT_RETOS,
    EXPERT_CHAOS,
    EXPERT_RESCUE,
  } = window.BCD;

  /* ================================================================
   * Configuración
   * ============================================================== */

  /** Qué tiene cada nivel del modo práctica. */
  const NIVELES = {
    1: {
      nombre: "Despegue",
      descripcion: "Elige las cartas correctas entre algunas trampas.",
      puntos: 2,
      trampas: 4, // servicios que confunden (de r.x)
      onPremises: 1, // cartas del datacenter viejo
      retos: RETOS.filter((r) => r.l === 1),
    },
    2: {
      nombre: "Constructor",
      descripcion: "Arquitecturas más grandes y trampas que confunden.",
      puntos: 3,
      trampas: 6,
      onPremises: 2,
      retos: RETOS.filter((r) => r.l === 2),
    },
    3: {
      nombre: "Arquitecto",
      descripcion: "Arma la arquitectura y luego sobrevive al caos.",
      puntos: 3,
      trampas: 6,
      onPremises: 2,
      retos: RETOS.filter((r) => r.l === 3),
      caos: { cartas: CHAOS, rescate: RESCUE },
    },
    4: {
      nombre: "Experto",
      descripcion: "Servicios avanzados que no vienen en el mazo, y caos al final.",
      puntos: 4,
      trampas: 6,
      onPremises: 0,
      extras: 2, // servicios avanzados al azar que no son de este reto
      soloPractica: true,
      retos: EXPERT_RETOS,
      caos: { cartas: EXPERT_CHAOS, rescate: EXPERT_RESCUE },
    },
  };
  const PUNTOS_CAOS = 3; // extra por sobrevivir al caos
  const SEGUNDOS_PENALIZACION = 15; // por cada Deploy con errores
  const SEGUNDOS_CAOS = 30;

  /* ================================================================
   * Utilidades
   * ============================================================== */

  const $ = (id) => document.getElementById(id);
  const app = $("app");

  /** Copia del arreglo en orden aleatorio (Fisher–Yates). */
  function mezclar(lista) {
    const copia = lista.slice();
    for (let i = copia.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copia[i], copia[j]] = [copia[j], copia[i]];
    }
    return copia;
  }
  const alAzar = (lista) => lista[Math.floor(Math.random() * lista.length)];
  const formatoTiempo = (s) => Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0");
  const categoriaDe = (k) => SERVICES[k][1];
  const colorDe = (k) => CATEGORIES[categoriaDe(k)][1];
  const nombreDe = (k) => SERVICES[k][0];
  const nombreCorto = (k) => nombreDe(k).replace(/^(Amazon|AWS) /, "");
  const ON_PREMISES = Object.keys(SERVICES).filter((k) => categoriaDe(k) === "onprem");
  const EXPERTOS = Object.keys(EXPERT_SERVICES); // servicios avanzados del nivel 4

  /** Guardado local (puntos, racha y retos ya vistos). */
  const guardado = {
    leer(clave, porDefecto) {
      try {
        const v = localStorage.getItem("bcp2-" + clave);
        return v == null ? porDefecto : JSON.parse(v);
      } catch (e) {
        return porDefecto;
      }
    },
    escribir(clave, valor) {
      try {
        localStorage.setItem("bcp2-" + clave, JSON.stringify(valor));
      } catch (e) {
        /* modo privado o sin espacio: se juega igual */
      }
    },
  };

  /* ================================================================
   * Sonidos (sintetizados con WebAudio, sin archivos)
   * ============================================================== */

  let audio = null;
  function contextoAudio() {
    try {
      if (!audio) audio = new (window.AudioContext || window.webkitAudioContext)();
      if (audio.state === "suspended") audio.resume();
    } catch (e) {
      /* el navegador no tiene audio */
    }
    return audio;
  }
  document.addEventListener("pointerdown", contextoAudio);

  /** Toca un tono: frecuencia, duración, tipo de onda, volumen, retraso y frecuencia final. */
  function tono(frecuencia, duracion, onda = "sine", volumen = 0.14, retraso = 0, frecuenciaFinal) {
    const a = contextoAudio();
    if (!a) return;
    const t = a.currentTime + retraso;
    const osc = a.createOscillator();
    const gan = a.createGain();
    osc.type = onda;
    osc.frequency.setValueAtTime(frecuencia, t);
    if (frecuenciaFinal) osc.frequency.exponentialRampToValueAtTime(frecuenciaFinal, t + duracion);
    gan.gain.setValueAtTime(volumen, t);
    gan.gain.exponentialRampToValueAtTime(0.001, t + duracion);
    osc.connect(gan);
    gan.connect(a.destination);
    osc.start(t);
    osc.stop(t + duracion + 0.05);
  }
  const sonido = {
    carta: () => tono(1300, 0.06, "triangle", 0.07, 0, 700),
    voltear: () => tono(420, 0.18, "triangle", 0.12, 0, 1500),
    error: () => tono(240, 0.3, "sawtooth", 0.1, 0, 120),
    ganar: () => [523, 659, 784, 1047, 1319].forEach((f, i) => tono(f, 0.3, "triangle", 0.14, i * 0.1)),
    alarma: () => {
      for (let i = 0; i < 5; i++) tono(i % 2 ? 620 : 880, 0.16, "sawtooth", 0.08, i * 0.18);
    },
    tic: () => tono(1050, 0.05, "square", 0.04),
  };

  /* ================================================================
   * Confeti y fondo
   * ============================================================== */

  const lienzo = $("confeti");
  const pincel = lienzo.getContext("2d");
  let papelitos = [];
  let animando = 0;
  function confeti(cantidad) {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    lienzo.width = innerWidth;
    lienzo.height = innerHeight;
    const colores = ["#ff9900", "#2bd4a8", "#a166ff", "#e5009a", "#7aa116", "#fff"];
    for (let i = 0; i < cantidad; i++) {
      papelitos.push({
        x: Math.random() * lienzo.width,
        y: -20 - Math.random() * lienzo.height * 0.4,
        vx: (Math.random() - 0.5) * 3,
        vy: 2 + Math.random() * 4,
        giro: Math.random() * 6,
        tam: 6 + Math.random() * 7,
        color: colores[i % colores.length],
      });
    }
    if (!animando) animando = requestAnimationFrame(pasoConfeti);
  }
  function pasoConfeti() {
    pincel.clearRect(0, 0, lienzo.width, lienzo.height);
    for (const p of papelitos) {
      p.x += p.vx;
      p.y += p.vy;
      p.giro += 0.1;
      pincel.save();
      pincel.translate(p.x, p.y);
      pincel.rotate(p.giro);
      pincel.fillStyle = p.color;
      pincel.fillRect(-p.tam / 2, -p.tam / 4, p.tam, p.tam / 2);
      pincel.restore();
    }
    papelitos = papelitos.filter((p) => p.y < lienzo.height + 20);
    animando = papelitos.length ? requestAnimationFrame(pasoConfeti) : 0;
    if (!animando) pincel.clearRect(0, 0, lienzo.width, lienzo.height);
  }

  /** Cartas de colores que suben despacio por el fondo. */
  (function fondoFlotante() {
    const colores = ["#ed7100", "#7aa116", "#c925d1", "#8c4fff", "#dd344c", "#e7157b", "#01a88d", "#3f48cc"];
    $("flotantes").innerHTML = colores
      .concat(colores.slice(0, 4))
      .map(
        (c, i) =>
          `<i style="left:${(i * 8.3 + Math.random() * 5) % 100}%;--w:${24 + Math.random() * 28}px;` +
          `--c:${c};--d:${16 + Math.random() * 12}s;--dl:${-Math.random() * 20}s;--r:${-30 + Math.random() * 60}deg"></i>`,
      )
      .join("");
  })();

  /* ================================================================
   * Marcador (puntos y racha, guardados en el dispositivo)
   * ============================================================== */

  const marcador = {
    puntos: guardado.leer("pts", 0),
    racha: guardado.leer("streak", 0),
    mejorRacha: guardado.leer("best", 0),
    pintar(rebote) {
      $("puntos").textContent = this.puntos;
      $("racha").textContent = this.racha;
      if (!rebote) return;
      for (const id of ["puntos", "racha"]) {
        $(id).parentNode.animate(
          [{ transform: "scale(1)" }, { transform: "scale(1.25)" }, { transform: "scale(1)" }],
          { duration: 500, easing: "cubic-bezier(.34,1.32,.64,1)" },
        );
      }
    },
    ganar(puntos) {
      this.puntos += puntos;
      this.racha += 1;
      this.mejorRacha = Math.max(this.mejorRacha, this.racha);
      this.guardar();
      this.pintar(true);
    },
    perder() {
      this.racha = 0;
      this.guardar();
      this.pintar(false);
    },
    guardar() {
      guardado.escribir("pts", this.puntos);
      guardado.escribir("streak", this.racha);
      guardado.escribir("best", this.mejorRacha);
    },
  };
  marcador.pintar(false);

  /* ================================================================
   * HTML de una carta
   * ============================================================== */

  /** Devuelve el HTML de una carta de servicio. `id` identifica la carta en la ronda. */
  function cartaHTML(clave, id, clases = "", estilo = "") {
    const categoria = categoriaDe(clave);
    return (
      `<button class="carta ${clases}" data-id="${id}" style="--cc:${colorDe(clave)};${estilo}" aria-label="${nombreDe(clave)}">` +
      `<span class="cat">${CATEGORIES[categoria][0]}</span>` +
      `<span class="icono">${ICON[categoria] || ""}</span>` +
      `<b>${nombreCorto(clave)}</b>` +
      `<small>${SERVICES[clave][2]}</small>` +
      `</button>`
    );
  }
  const fichaHTML = (k) =>
    `<span class="ficha" style="border-left-color:${colorDe(k)}">${nombreDe(k)}</span>`;

  /* ================================================================
   * Pantalla de inicio
   * ============================================================== */

  function mostrarInicio() {
    detenerReloj();
    ronda = null;
    document.documentElement.style.setProperty("--nivel", "#2bd4a8");
    const abanico = ["s3", "lambda", "dynamo", "apigw", "cw"];
    const pasos = [
      ["Lee el reto", "Dice qué se necesita, no qué servicios usar."],
      ["Arma el diagrama", "Toca las cartas para ponerlas en el tablero. Ojo con las trampas."],
      ["¡Deploy!", "Si todas son correctas, ganas puntos. En los niveles 3 y 4 llega el caos."],
    ];
    app.innerHTML = `
      <section class="inicio">
        <div class="hero">
          <h1 class="entra">Practica <span>Builder Cards</span></h1>
          <p class="entra" style="--i:1">Lee el reto, elige los servicios de AWS que lo resuelven y haz «¡Deploy!». Sin panel admin ni cartas físicas: tú contra el reloj.</p>
          <div class="abanico entra" style="--i:2">
            ${abanico.map((k, i) => cartaHTML(k, "f" + i, "", `--k:${i};rotate:${(i - 2) * 6}deg`)).join("")}
          </div>
          <ol class="pasos">
            ${pasos.map((p, i) => `<li class="entra" style="--i:${i + 3}"><i>${i + 1}</i><div><b>${p[0]}</b><span>${p[1]}</span></div></li>`).join("")}
          </ol>
        </div>
        <div class="niveles">
          ${[1, 2, 3, 4].map(nivelHTML).join("")}
          <p class="nota entra" style="--i:8">Mejor racha: ${marcador.mejorRacha}. Tus puntos se guardan en este dispositivo.</p>
        </div>
      </section>`;
    app.querySelectorAll(".abanico .carta").forEach((carta) => {
      carta.tabIndex = -1;
      // Al tocarla, la carta crece un poco y vuelve, con un brillo suave
      carta.onclick = () => {
        sonido.carta();
        carta.animate(
          [
            { scale: "1", filter: "brightness(1)" },
            { scale: "1.1", filter: "brightness(1.08)", offset: 0.4 },
            { scale: "1", filter: "brightness(1)" },
          ],
          { duration: 700, easing: "cubic-bezier(.22,1,.36,1)" },
        );
      };
    });
    app.querySelectorAll("[data-nivel]").forEach((b) => {
      b.onclick = () => {
        sonido.voltear();
        empezarRonda(+b.dataset.nivel);
      };
    });
  }

  function nivelHTML(n) {
    const nivel = NIVELES[n];
    const maximo = nivel.puntos + (nivel.caos ? PUNTOS_CAOS : 0);
    return `
      <button class="nivel entra" style="--color:${LEVELS[n][1]};--i:${n + 3}" data-nivel="${n}">
        <span class="cuerpo">
          <span class="etiqueta">${LEVELS[n][0]}</span>
          <h3>${nivel.nombre}</h3>
          <span class="desc">${nivel.descripcion}</span>
          <span class="datos">
            ${nivel.soloPractica ? '<span class="nuevo">Cartas nuevas</span>' : ""}
            <span>${nivel.retos.length} retos</span>
            <span>hasta +${maximo} puntos</span>
            <span>máx. ${LEVELS[n][2] / 60} min</span>
          </span>
        </span>
        <span class="ir">→</span>
      </button>`;
  }

  /* ================================================================
   * Ronda
   * ============================================================== */

  /**
   * Estado de la ronda en juego:
   *   nivel, reto, cartas [{clave, id}], tablero [id o null por casilla],
   *   tiempo (segundos que quedan), errores, pistas, terminada, diseno.
   */
  let ronda = null;
  let reloj = null;
  const detenerReloj = () => {
    clearInterval(reloj);
    reloj = null;
  };

  /** Elige un reto que no se haya visto hace poco en ese nivel. */
  function elegirReto(n) {
    const todos = NIVELES[n].retos;
    const vistos = guardado.leer("seen" + n, []);
    let disponibles = todos.filter((r) => !vistos.includes(r.t));
    if (!disponibles.length) disponibles = todos;
    const reto = alAzar(disponibles);
    const nuevosVistos = disponibles === todos ? [reto.t] : vistos.concat(reto.t);
    guardado.escribir("seen" + n, nuevosVistos);
    return reto;
  }

  /** Mezcla la solución con trampas para formar la mano. */
  function repartir(n, reto) {
    const nivel = NIVELES[n];
    const trampas = mezclar(reto.x.filter((k) => !reto.r.includes(k))).slice(0, nivel.trampas);
    const onPrem = mezclar(ON_PREMISES).slice(0, nivel.onPremises);
    const usadas = new Set([...reto.r, ...trampas]);
    const extras = mezclar(EXPERTOS.filter((k) => !usadas.has(k))).slice(0, nivel.extras || 0);
    return mezclar([...reto.r, ...trampas, ...onPrem, ...extras]).map((clave, id) => ({ clave, id }));
  }

  /**
   * Diseño según la pantalla. Se decide al empezar y no cambia con las pistas.
   * En pantallas anchas se prueban "ancho" y "tri" y se queda el que deja
   * las cartas más grandes (ver ajustarTamanos).
   */
  const pantallaAncha = () => innerWidth >= 1000 && innerWidth / innerHeight >= 1.2;
  function elegirDiseno() {
    if (pantallaAncha()) return "ancho";
    if (innerWidth >= 700 && innerHeight >= 560) return "duo";
    return "mono";
  }

  function empezarRonda(n) {
    const reto = elegirReto(n);
    ronda = {
      nivel: n,
      reto,
      cartas: repartir(n, reto),
      tablero: Array(reto.r.length).fill(null),
      tiempo: LEVELS[n][2],
      errores: 0,
      pistas: 0,
      terminada: false,
      diseno: elegirDiseno(),
    };
    document.documentElement.style.setProperty("--nivel", LEVELS[n][1]);
    dibujarRonda();
    detenerReloj();
    reloj = setInterval(tic, 1000);
  }

  /**
   * Columnas del diagrama: 2 para arquitecturas cortas y 3 para las largas.
   * En el diseño "ancho" el tablero tiene todo el ancho, así que usa 2 filas.
   */
  function columnasDiagrama(cantidad, diseno) {
    if (cantidad <= 4) return 2;
    if (diseno === "ancho") return Math.min(4, Math.ceil(cantidad / 2));
    return 3;
  }

  /** Ubica las casillas del tablero en zigzag según las columnas. */
  function posicionarCasillas(columnas) {
    const diagrama = $("diagrama");
    diagrama.style.setProperty("--ac", columnas);
    diagrama.querySelectorAll(".casilla").forEach((c) => {
      const p = posicionZigzag(+c.dataset.casilla, columnas);
      c.style.gridRow = p.fila;
      c.style.gridColumn = p.columna;
    });
  }

  /** Posición en zigzag de la casilla i: las filas pares van a la derecha y las impares vuelven. */
  function posicionZigzag(i, columnas) {
    const fila = Math.floor(i / columnas);
    const enFila = i % columnas;
    const columna = fila % 2 === 0 ? enFila : columnas - 1 - enFila;
    return { fila: fila + 1, columna: columna + 1 };
  }

  const CIRCUNFERENCIA = 2 * Math.PI * 42;

  /** Dibuja la ronda completa. Solo se llama una vez por reto. */
  function dibujarRonda() {
    const { reto, nivel, diseno } = ronda;
    const columnas = columnasDiagrama(reto.r.length, diseno);
    const casillas = reto.r
      .map((_, i) => {
        const p = posicionZigzag(i, columnas);
        return `<div class="casilla" data-casilla="${i}" style="grid-row:${p.fila};grid-column:${p.columna}">${i + 1}</div>`;
      })
      .join("");
    const mano = ronda.cartas
      .map(
        (c, i) =>
          `<div class="hueco" data-hueco="${c.id}">${cartaHTML(c.clave, c.id, "repartida", `animation-delay:${200 + i * 45}ms`)}</div>`,
      )
      .join("");

    app.innerHTML = `
      <div class="ronda ${diseno}">
        <article class="reto">
          <div class="texto">
            <div class="marca"><span>${LEVELS[nivel][0]}</span><em>${reto.r.length} cartas en la solución</em></div>
            <h2>${reto.t}</h2>
            <p>${reto.s}</p>
            <div class="pistas" id="pistas"><span class="vacia">¿Atascado? Pide una pista.</span></div>
            <div class="estado" id="estado"></div>
          </div>
          <div class="controles">
            <div class="reloj" id="reloj">
              <svg viewBox="0 0 100 100"><circle class="fondo" cx="50" cy="50" r="42"/><circle class="avance" cx="50" cy="50" r="42" stroke-dasharray="${CIRCUNFERENCIA}" stroke-dashoffset="0"/></svg>
              <span>${formatoTiempo(ronda.tiempo)}</span>
            </div>
            <div class="botones">
              <button id="pista">Pista</button>
              <button id="rendirse">Rendirme</button>
              <button id="volver">Niveles</button>
            </div>
          </div>
        </article>
        <section class="zona tablero">
          <div class="cabeza">
            <b>Tu arquitectura</b>
            <span class="progreso"><i id="barra" style="width:0%"></i></span>
            <span id="contador">0 / ${reto.r.length}</span>
            <button class="principal" id="deploy" disabled>¡Deploy!</button>
          </div>
          <div class="diagrama" id="diagrama" style="--ac:${columnas}">
            <svg id="conectores" aria-hidden="true"></svg>
            ${casillas}
          </div>
          <p class="mensaje" id="mensaje"></p>
        </section>
        <section class="zona mano">
          <div class="cabeza"><b>Tus cartas</b><span>Toca una para usarla; otra vez para devolverla</span></div>
          <div class="cartas" id="mano">${mano}</div>
        </section>
      </div>`;

    app.querySelector(".ronda").addEventListener("click", (e) => {
      const carta = e.target.closest(".carta[data-id]");
      if (carta) tocarCarta(+carta.dataset.id);
    });
    $("pista").onclick = pedirPista;
    $("rendirse").onclick = rendirse;
    $("volver").onclick = mostrarInicio;
    $("deploy").onclick = hacerDeploy;

    ajustarTamanos();
    actualizarEstado();
  }

  /* ----- Tamaño de las cartas --------------------------------------- */

  /**
   * Busca el tamaño de carta más grande que cabe sin scroll (en "tri" y "duo").
   * Prueba varias cantidades de columnas para la mano y se queda con la mejor.
   * En celular ("mono") el tamaño sale del ancho y se permite scroll.
   */
  function ajustarTamanos() {
    const ronda$ = app.querySelector(".ronda");
    if (!ronda$) return;
    const mano = $("mano");
    const diagrama = $("diagrama");
    const total = ronda.cartas.length;
    const fijar = (variable, valor) => ronda$.style.setProperty(variable, valor);
    const usarDiseno = (d) => {
      ronda.diseno = d;
      ronda$.className = "ronda " + d;
      posicionarCasillas(columnasDiagrama(ronda.reto.r.length, d));
    };
    if (pantallaAncha() && ronda.diseno !== "ancho" && ronda.diseno !== "tri") usarDiseno("ancho");
    if (!pantallaAncha() && (ronda.diseno === "ancho" || ronda.diseno === "tri")) usarDiseno(elegirDiseno());

    if (ronda.diseno === "mono") {
      usarDiseno("mono");
      const columnasTablero = columnasDiagrama(ronda.reto.r.length, "mono");
      const separacion = parseFloat(getComputedStyle(diagrama).columnGap) || 26;
      const columnasMano = innerWidth >= 700 ? 7 : 4;
      const ancho = Math.min(100, Math.floor((mano.clientWidth - (columnasMano - 1) * 7) / columnasMano));
      const anchoTablero = Math.min(
        120,
        Math.floor((diagrama.clientWidth - 8 - (columnasTablero - 1) * separacion) / columnasTablero),
      );
      fijar("--hc", columnasMano);
      fijar("--cw", ancho + "px");
      fijar("--aw", anchoTablero + "px");
      dibujarConectores();
      return;
    }

    // Se mide con todas las pistas puestas, así pedir una pista nunca mueve nada
    const pistas = $("pistas");
    const pistasAntes = pistas.innerHTML;
    pistas.innerHTML = pistasHTML(ronda.nivel === 1 ? 1 : 2);

    // ¿Caben la mano y el tablero sin scroll con los tamaños actuales?
    let columnasMano = total;
    const cabe = () => {
      const cw = parseFloat(ronda$.style.getPropertyValue("--cw"));
      const aw = parseFloat(ronda$.style.getPropertyValue("--aw"));
      const columnasTablero = columnasDiagrama(ronda.reto.r.length, ronda.diseno);
      const separacion = parseFloat(getComputedStyle(diagrama).columnGap) || 40;
      const anchoMano = columnasMano * cw + (columnasMano - 1) * 10;
      const anchoTablero = columnasTablero * aw + (columnasTablero - 1) * separacion;
      const doc = document.documentElement;
      return (
        anchoMano <= mano.clientWidth + 1 &&
        anchoTablero <= diagrama.clientWidth + 1 &&
        doc.scrollHeight <= innerHeight &&
        doc.scrollWidth <= innerWidth
      );
    };

    // Prueba cada diseño posible y varias filas para la mano; gana la carta más grande
    const candidatos = pantallaAncha() ? ["ancho", "tri"] : [ronda.diseno];
    let mejor = { cw: 0, columnas: total, diseno: candidatos[0] };
    for (const d of candidatos) {
      usarDiseno(d);
      for (let filas = 1; filas <= 5; filas++) {
        columnasMano = Math.ceil(total / filas);
        fijar("--hc", columnasMano);
        let min = 56;
        let max = 180;
        while (max - min > 2) {
          const medio = (min + max) >> 1;
          fijar("--cw", medio + "px");
          fijar("--aw", medio + "px");
          if (cabe()) min = medio;
          else max = medio;
        }
        if (min > mejor.cw + 2) mejor = { cw: min, columnas: columnasMano, diseno: d };
      }
    }
    usarDiseno(mejor.diseno);
    columnasMano = mejor.columnas;
    fijar("--hc", mejor.columnas);
    fijar("--cw", mejor.cw + "px");

    // El tablero puede crecer si sobra espacio (hasta 1.35 veces la mano)
    let anchoTablero = mejor.cw;
    fijar("--aw", anchoTablero + "px");
    while (anchoTablero + 4 <= mejor.cw * 1.35) {
      fijar("--aw", anchoTablero + 4 + "px");
      if (!cabe()) {
        fijar("--aw", anchoTablero + "px");
        break;
      }
      anchoTablero += 4;
    }
    pistas.innerHTML = pistasAntes;
    dibujarConectores();
  }

  /** Dibuja las flechas del diagrama entre casillas seguidas. */
  function dibujarConectores() {
    const diagrama = $("diagrama");
    const svg = $("conectores");
    if (!diagrama || !svg) return;
    const base = diagrama.getBoundingClientRect();
    const casillas = [...diagrama.querySelectorAll(".casilla")];
    const caja = (el) => {
      const r = el.getBoundingClientRect();
      return { x: r.left - base.left, y: r.top - base.top, w: r.width, h: r.height };
    };
    let caminos = "";
    for (let i = 0; i < casillas.length - 1; i++) {
      const a = caja(casillas[i]);
      const b = caja(casillas[i + 1]);
      const mismaFila = Math.abs(a.y - b.y) < 2;
      let d;
      if (mismaFila) {
        const haciaDerecha = b.x > a.x;
        const x1 = haciaDerecha ? a.x + a.w + 6 : a.x - 6;
        const x2 = haciaDerecha ? b.x - 8 : b.x + b.w + 8;
        const y = a.y + a.h / 2;
        d = `M${x1},${y} L${x2},${y}`;
      } else {
        const x = a.x + a.w / 2;
        d = `M${x},${a.y + a.h + 6} L${x},${b.y - 8}`;
      }
      caminos += `<path data-tramo="${i}" d="${d}" marker-end="url(#punta)"/>`;
    }
    svg.innerHTML =
      `<defs><marker id="punta" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">` +
      `<path d="M0,0 L10,5 L0,10 z"/></marker></defs>` +
      caminos;
    actualizarConectores();
  }

  /** Un tramo se ilumina cuando sus dos casillas tienen carta. */
  function actualizarConectores() {
    document.querySelectorAll("#conectores path[data-tramo]").forEach((p) => {
      const i = +p.dataset.tramo;
      p.classList.toggle("activa", ronda.tablero[i] !== null && ronda.tablero[i + 1] !== null);
    });
  }

  addEventListener("resize", () => {
    clearTimeout(window.__ajuste);
    window.__ajuste = setTimeout(() => {
      if (!ronda || ronda.terminada) return;
      if (!pantallaAncha()) {
        ronda.diseno = elegirDiseno();
        app.querySelector(".ronda").className = "ronda " + ronda.diseno;
        posicionarCasillas(columnasDiagrama(ronda.reto.r.length, ronda.diseno));
      }
      ajustarTamanos();
    }, 150);
  });

  /* ----- Mover cartas --------------------------------------------- */

  /**
   * Mueve el elemento `carta` dentro de `destino` con una animación FLIP:
   * se mide dónde estaba, se mueve en el DOM y se anima desde la posición
   * vieja hasta la nueva. Así se ve como si la carta volara.
   */
  function volar(carta, destino) {
    const antes = carta.getBoundingClientRect();
    destino.appendChild(carta);
    const despues = carta.getBoundingClientRect();
    const escala = antes.width / despues.width;
    carta.classList.remove("repartida");
    carta.style.animationDelay = "";
    carta.animate(
      [
        {
          transformOrigin: "0 0",
          transform: `translate(${antes.left - despues.left}px, ${antes.top - despues.top}px) scale(${escala})`,
        },
        { transformOrigin: "0 0", transform: "none" },
      ],
      { duration: 480, easing: "cubic-bezier(.22,1,.36,1)" },
    );
  }

  function tocarCarta(id) {
    if (!ronda || ronda.terminada) return;
    const carta = app.querySelector(`.ronda .carta[data-id="${id}"]`);
    if (!carta) return;
    const casillaActual = ronda.tablero.indexOf(id);
    if (casillaActual >= 0) {
      // Está en el tablero: vuelve a su hueco en la mano
      ronda.tablero[casillaActual] = null;
      volar(carta, app.querySelector(`[data-hueco="${id}"]`));
    } else {
      const libre = ronda.tablero.indexOf(null);
      if (libre < 0) {
        mostrarMensaje("El tablero está lleno: toca una carta del tablero para devolverla.");
        return;
      }
      ronda.tablero[libre] = id;
      volar(carta, app.querySelector(`[data-casilla="${libre}"]`));
    }
    sonido.carta();
    mostrarMensaje("");
    actualizarEstado();
  }

  /** Actualiza contador, barra, casilla siguiente, botón Deploy y estadísticas. */
  function actualizarEstado() {
    const { reto, tablero, nivel } = ronda;
    const puestas = tablero.filter((x) => x !== null).length;
    const siguiente = tablero.indexOf(null);
    $("contador").textContent = `${puestas} / ${reto.r.length}`;
    $("barra").style.width = (puestas / reto.r.length) * 100 + "%";
    $("deploy").disabled = puestas < reto.r.length || ronda.terminada;
    app
      .querySelectorAll(".casilla")
      .forEach((c) => c.classList.toggle("siguiente", +c.dataset.casilla === siguiente));
    const enJuego = puntosDeLaRonda();
    $("estado").innerHTML =
      `<span>En juego <b>+${enJuego}${NIVELES[nivel].caos ? ` (+${PUNTOS_CAOS} caos)` : ""}</b></span>` +
      `<span>Errores <b>${ronda.errores}</b></span><span>Pistas <b>${ronda.pistas}</b></span>`;
    actualizarConectores();
  }

  const mostrarMensaje = (texto) => {
    const m = $("mensaje");
    if (m) m.textContent = texto;
  };

  /** Puntos base del nivel, menos 1 por error y 1 si pidió pista (mínimo 1). */
  const puntosDeLaRonda = () =>
    Math.max(1, NIVELES[ronda.nivel].puntos - ronda.errores - (ronda.pistas ? 1 : 0));

  /* ----- Pistas, reloj y rendirse --------------------------------- */

  /** HTML de las pistas: con 1, las categorías que se necesitan; con 2, también la primera carta. */
  function pistasHTML(cuantas) {
    const conteo = {};
    ronda.reto.r.forEach((k) => (conteo[categoriaDe(k)] = (conteo[categoriaDe(k)] || 0) + 1));
    let html = Object.entries(conteo)
      .map(
        ([c, n]) => `<span><i style="background:${CATEGORIES[c][1]}"></i>${CATEGORIES[c][0]} × ${n}</span>`,
      )
      .join("");
    if (cuantas > 1) {
      const primera = ronda.reto.r[0];
      html =
        `<span><i style="background:${colorDe(primera)}"></i>Empieza con ${nombreDe(primera)}</span>` + html;
    }
    return html;
  }

  /** Primera pista: categorías que se necesitan. Segunda: la primera carta. */
  function pedirPista() {
    const maximo = ronda.nivel === 1 ? 1 : 2;
    if (ronda.pistas >= maximo || ronda.terminada) return;
    ronda.pistas += 1;
    $("pistas").innerHTML = pistasHTML(ronda.pistas);
    $("pista").textContent = "Otra pista";
    $("pista").disabled = ronda.pistas >= maximo;
    sonido.voltear();
    actualizarEstado();
  }

  function tic() {
    if (!ronda || ronda.terminada) return;
    ronda.tiempo -= 1;
    pintarReloj();
    if (ronda.tiempo <= 15 && ronda.tiempo > 0) sonido.tic();
    if (ronda.tiempo <= 0) {
      terminar();
      marcador.perder();
      mostrarResultado(false, "¡Tiempo!");
    }
  }

  function pintarReloj() {
    const r = $("reloj");
    if (!r) return;
    const quedan = Math.max(ronda.tiempo, 0);
    r.querySelector("span").textContent = formatoTiempo(quedan);
    r.querySelector(".avance").style.strokeDashoffset =
      CIRCUNFERENCIA * (1 - quedan / LEVELS[ronda.nivel][2]);
    r.classList.toggle("alerta", quedan <= 15);
  }

  function terminar() {
    ronda.terminada = true;
    detenerReloj();
    $("deploy").disabled = true;
  }

  function rendirse() {
    if (ronda.terminada) return;
    terminar();
    marcador.perder();
    mostrarResultado(false, "Así se resolvía");
  }

  /* ----- Deploy ------------------------------------------------------ */

  function hacerDeploy() {
    if (ronda.terminada) return;
    const { reto, tablero, cartas } = ronda;
    const claveDe = (id) => cartas[id].clave;
    const malas = tablero.filter((id) => !reto.r.includes(claveDe(id)));

    if (malas.length) {
      ronda.errores += 1;
      ronda.tiempo = Math.max(1, ronda.tiempo - SEGUNDOS_PENALIZACION);
      pintarReloj();
      sonido.error();
      malas.forEach((id) => app.querySelector(`.diagrama .carta[data-id="${id}"]`).classList.add("mal"));
      mostrarMensaje(
        `${reto.r.length - malas.length} de ${reto.r.length} correctas. Las rojas no van (−${SEGUNDOS_PENALIZACION} s).`,
      );
      actualizarEstado();
      // Las cartas equivocadas vuelven solas a la mano
      setTimeout(() => {
        malas.forEach((id) => {
          const carta = app.querySelector(`.diagrama .carta[data-id="${id}"]`);
          if (!carta) return;
          carta.classList.remove("mal");
          ronda.tablero[ronda.tablero.indexOf(id)] = null;
          volar(carta, app.querySelector(`[data-hueco="${id}"]`));
        });
        actualizarEstado();
      }, 900);
      return;
    }

    // ¡Correcto! Las cartas se iluminan una por una
    terminar();
    const enTablero = [...app.querySelectorAll(".diagrama .carta")];
    enTablero.forEach((c, i) =>
      setTimeout(() => {
        c.classList.add("bien");
        sonido.carta();
      }, i * 110),
    );
    const espera = enTablero.length * 110;
    setTimeout(() => {
      sonido.ganar();
      confeti(120);
    }, espera);
    setTimeout(() => {
      if (NIVELES[ronda.nivel].caos) cartaDeCaos();
      else mostrarResultado(true, "¡Deploy correcto!");
    }, espera + 900);
  }

  /* ================================================================
   * Ventanas: caos y resultado
   * ============================================================== */

  const ventana = $("ventana");
  const caja = $("caja");
  const abrirVentana = () => ventana.classList.add("abierta");
  const cerrarVentana = () => ventana.classList.remove("abierta");

  /** Niveles 3 y 4: 30 segundos para elegir la carta de rescate correcta. */
  function cartaDeCaos() {
    const { cartas, rescate } = NIVELES[ronda.nivel].caos;
    const [problema, arreglos] = alAzar(cartas);
    let quedan = SEGUNDOS_CAOS;
    let resuelto = false;
    sonido.alarma();
    caja.className = "caja caos";
    caja.innerHTML = `
      <span class="k">Carta de caos</span>
      <h2>${problema}</h2>
      <p>Tienes ${SEGUNDOS_CAOS} segundos: elige de la pila de rescate la carta que lo arregla.</p>
      <div class="barra"><i id="barraCaos"></i></div>
      <div class="rescate">${mezclar(rescate)
        .map((k) => cartaHTML(k, "r-" + k, "repartida"))
        .join("")}</div>
      <p class="k" id="cuentaCaos" style="font-size:22px">${SEGUNDOS_CAOS}</p>`;
    abrirVentana();

    const finalizar = (acerto, elegida) => {
      if (resuelto) return;
      resuelto = true;
      clearInterval(cuenta);
      caja.querySelectorAll(".rescate .carta").forEach((c) => {
        const k = c.dataset.id.slice(2);
        if (arreglos.includes(k)) c.classList.add("respuesta");
        if (k === elegida && !acerto) c.classList.add("mal");
      });
      if (acerto) {
        sonido.ganar();
        confeti(160);
      } else sonido.error();
      setTimeout(
        () =>
          mostrarResultado(
            true,
            acerto ? "¡Sobreviviste al caos!" : "Arquitectura correcta, pero no sobrevivió",
            acerto ? PUNTOS_CAOS : 0,
          ),
        acerto ? 900 : 1600,
      );
    };
    caja.querySelectorAll(".rescate .carta").forEach((c) => {
      c.onclick = () => {
        const k = c.dataset.id.slice(2);
        finalizar(arreglos.includes(k), k);
      };
    });
    const cuenta = setInterval(() => {
      quedan -= 1;
      $("cuentaCaos").textContent = Math.max(quedan, 0);
      $("barraCaos").style.transform = `scaleX(${Math.max(quedan, 0) / SEGUNDOS_CAOS})`;
      if (quedan <= 5 && quedan > 0) sonido.tic();
      if (quedan <= 0) finalizar(false);
    }, 1000);
  }

  /** Muestra el resultado de la ronda con la solución recomendada. */
  function mostrarResultado(gano, titulo, extra = 0) {
    const { reto, nivel } = ronda;
    let ganados = 0;
    if (gano) {
      ganados = puntosDeLaRonda() + extra;
      marcador.ganar(ganados);
    }
    const siguienteNivel = nivel < 4 ? nivel + 1 : null;
    caja.className = "caja";
    caja.innerHTML = `
      <span class="k" style="color:${gano ? "#1a8f5a" : "#c25e00"}">${LEVELS[nivel][0]} · ${reto.t}</span>
      <h2>${titulo}</h2>
      ${gano ? `<div class="grande">+${ganados}</div>` : ""}
      <p class="k">Solución recomendada</p>
      <div class="cadena">${reto.r.map(fichaHTML).join('<span class="flecha">→</span>')}</div>
      <p>${reto.w}</p>
      ${gano && (ronda.errores || ronda.pistas) ? `<p class="nota" style="color:#5b6575">Pierdes 1 punto por cada Deploy con errores y 1 si pediste pista.</p>` : ""}
      <div class="botones-fila">
        <button class="principal" id="otro">Siguiente reto</button>
        <button id="cambiar">${siguienteNivel ? "Subir al nivel " + siguienteNivel : "Cambiar nivel"}</button>
      </div>`;
    abrirVentana();
    $("otro").onclick = () => {
      cerrarVentana();
      empezarRonda(nivel);
    };
    $("cambiar").onclick = () => {
      cerrarVentana();
      siguienteNivel ? empezarRonda(siguienteNivel) : mostrarInicio();
    };
  }

  addEventListener("keydown", (e) => {
    if (e.key === "Escape" && ventana.classList.contains("abierta") && $("otro")) $("otro").click();
  });

  mostrarInicio();
})();
