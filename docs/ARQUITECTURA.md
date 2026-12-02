# Arquitectura de Builder Cards

Guía para desarrolladores: cómo está armado el proyecto y dónde cambiar cada cosa.

## Idea general

Es un sitio estático (HTML, CSS y JavaScript sin frameworks ni build) publicado en GitHub Pages. Tiene tres pantallas:

| Página | Para qué | Código |
|---|---|---|
| `index.html` | Presentación del juego (mazo de diapositivas) | `js/presentacion.js`, `css/presentacion.css` |
| `index.html#control` | Panel admin para el iPad o el celular | el mismo archivo (se muestra según la URL) |
| `practica.html` | Modo práctica para jugar solo | `js/practica.js`, `css/practica.css` |

`guia.html` y `panel/` solo redirigen al panel admin, para que los enlaces viejos sigan funcionando. Los íconos están en `assets/icons/` y las capturas del README en `docs/img/`.

## Orden de carga

```
index.html
  ├─ js/data.js            → window.BCD (cartas, retos, caos)
  ├─ js/firebase-config.js → window.FIREBASE_CONFIG (puede ir vacío)
  ├─ js/sync.js            → window.BC (salas) y window.bcConnect (Firestore)
  └─ js/presentacion.js    → todo lo demás

practica.html
  ├─ js/data.js
  └─ js/practica.js
```

Cada script de página está envuelto en un bloque o función para no crear variables globales. Lo único global es `BCD`, `BC`, `bcConnect` y `FIREBASE_CONFIG`.

## Datos del juego (`js/data.js`)

Es el único archivo que hay que tocar para cambiar el contenido:

- `SERVICES`: `clave → [nombre, categoría, descripción corta]`. Las claves (`s3`, `lambda`, `apigw`…) se usan en todas las listas.
- `INVENTORY`: copias físicas de cada carta. Con esto se calcula, para cada reto, si alcanza para 2 o 3 equipos (`maxTeams`).
- `RESCUE`: cartas que se apartan para el caos del nivel 3.
- `RETOS`: niveles 1 a 3. Campos: `l` nivel, `t` título, `s` historia, `r` solución en orden, `b` bonus, `w` por qué funciona y `x` servicios que confunden.
- `CHAOS`: `[problema, [cartas que lo arreglan]]`.
- `EXPERT_SERVICES`, `EXPERT_RETOS`, `EXPERT_CHAOS`, `EXPERT_RESCUE`: nivel 4, solo para el modo práctica.
- `LEVELS`, `ICON`, `CATEGORIES`: nombres, colores, tiempos e íconos.

Al final del archivo se arman alias cortos (`C`, `S`, `SN`, `R`, `GR`, `GX`…) que usa `presentacion.js`. El significado de cada alias está en el primer comentario de ese archivo.

## Presentación (`js/presentacion.js`)

Busca `====` en el archivo para saltar entre secciones. Las más importantes:

- **Mazo de diapositivas.** Es un carrusel horizontal con `scroll-snap`. `mark()` detecta la diapositiva visible, arranca sus animaciones y publica en qué diapositiva va (`live.slide`) para el panel.
- **Ajuste de tamaño.** `fit(i)` aplica `zoom` a cada diapositiva para que quepa sin scroll vertical: agranda en pantallas grandes y achica hasta un mínimo en celulares. `zMemo` evita saltos de tamaño.
- **Animaciones de explicación.** `DEM.d1`, `d2` y `d3` son listas de cuadros. Cada cuadro dice qué cartas hay en cada zona de la mesa y qué texto mostrar. `prime()` mide el cuadro más alto antes de mostrar la diapositiva.
- **Rondas** (diapositivas `.play`). Se saca un reto que alcance para la cantidad de equipos, se inicia el reloj y, al tocar «¡Deploy!», se confirma con «Está bien» o «Tiene errores». En el nivel 3 sigue la carta de caos (`openChaos`, `czState`).
- **Participantes y puntos.** `people`, `names`, `ptsT` (puntos por equipo) y `ptsP` (puntos por persona). Los puntos de un equipo se suman a cada integrante.
- **Panel admin.** Pestañas: Equipos y puntos, En vivo, Reglas y puntos, Tus cartas, Paso a paso y Soluciones. `setupOf(reto)` reparte las cartas físicas sin pasarse de `INVENTORY`.
- **Rifa.** El Pad mouse se sortea entre todos, con un poco más de peso para quien tiene más puntos. La diadema se sortea entre el equipo campeón.

## Sincronización (`js/sync.js` y Firestore)

Sin Firebase, todo funciona en un solo dispositivo con `localStorage`. Con Firebase:

```
salas/<código>/people/<id>   { n: nombre, at: fecha, t: equipo }
salas/<código>/state/game    { names: [nombres de equipos] }
salas/<código>/state/points  { t_0: 5, p_<id>: 5, … }    ← se suma con increment()
salas/<código>/state/raffle  { wins: [ganador1, ganador2] }
salas/<código>/state/live    { slide, t, l, round, chaos }
salas/<código>/state/meta    { deleted: true }            ← cuando se elimina la sala
```

- `BC.newSala()` crea un código aleatorio y `BC.links()` arma los enlaces para compartir.
- `bcConnect()` devuelve un adaptador con `doc(ruta)`, `collection(ruta)` y `batch(ops)`, para no depender del SDK en el resto del código.
- Los puntos usan `increment()` para que dos admins puedan dar puntos al mismo tiempo sin pisarse.
- Al eliminar una sala se escribe `state/meta.deleted`, y los demás dispositivos salen de ella solos.
- `localStorage` usa el prefijo `bc-<sala>-` para que dos salas no se mezclen en el mismo navegador.
- Las reglas de `firestore.rules` solo permiten leer y escribir dentro de una sala conocida, con límites de tamaño.

## Modo práctica (`js/practica.js`)

- `NIVELES` define cada nivel: puntos, cuántas trampas, si hay caos y de dónde salen los retos.
- La ronda se dibuja **una sola vez** (`dibujarRonda`). Al tocar una carta, `volar()` mueve ese elemento del DOM con una animación FLIP, así nada parpadea.
- El diseño (`tri`, `duo` o `mono`) se elige al empezar según la pantalla, y `ajustarTamanos()` busca el tamaño de carta más grande que cabe sin scroll.
- El tablero es un diagrama en zigzag (`posicionZigzag`) y las flechas se dibujan en SVG (`dibujarConectores`).
- Los puntos y la racha se guardan en `localStorage` con el prefijo `bcp2-`.

## Convenciones

- Español en textos, comentarios y nombres nuevos.
- Sin dependencias ni build. El SDK de Firebase está copiado en `js/vendor/`.
- Formato con Prettier (`.prettierrc.json`, ancho 110): `npm run formato`.
- `npm run validar` (`scripts/validar-datos.mjs`) revisa que las cartas de los retos y del caos existan, que el caos tenga arreglo en su pila de rescate y que no haya títulos repetidos.
- GitHub Actions (`.github/workflows/revisar.yml`) corre la sintaxis, los datos y el formato en cada cambio.
- Animaciones de entrada con `animation-fill-mode: backwards` para no bloquear los efectos de hover.
- Respeta `prefers-reduced-motion`: las animaciones decorativas se apagan.
