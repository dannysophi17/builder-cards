<div align="center">

# 🃏 Builder Cards · Watch & Build Party

**Arma la nube con cartas.** Una presentación interactiva para jugar AWS BuilderCards por niveles, en equipos, con retos inspirados en re:Invent. Incluye un panel admin para el iPad y un modo práctica para jugar solo.

[![Evento](https://img.shields.io/badge/AWS%20re%3AInvent-Watch%20%26%20Build%20Party%20Bogot%C3%A1-e5009a?style=for-the-badge)](#)
[![GitHub Pages](https://img.shields.io/badge/Abrir-GitHub%20Pages-2a0b75?style=for-the-badge&logo=github)](https://dannysophi17.github.io/builder-cards/)
[![Firebase](https://img.shields.io/badge/Sincroniza%20con-Firestore-ffa31a?style=for-the-badge&logo=firebase&logoColor=white)](#-sincronizar-varios-dispositivos)
[![Licencia MIT](https://img.shields.io/badge/Licencia-MIT-2bd4a8?style=for-the-badge)](LICENSE)
[![Revisar](https://img.shields.io/github/actions/workflow/status/dannysophi17/builder-cards/revisar.yml?branch=main&label=Revisi%C3%B3n&style=for-the-badge)](https://github.com/dannysophi17/builder-cards/actions/workflows/revisar.yml)

<img src="docs/img/portada.png" alt="Portada de la presentación: Arma la nube con cartas" width="860">

**[▶ Presentación](https://dannysophi17.github.io/builder-cards/)** · **[Panel admin](https://dannysophi17.github.io/builder-cards/panel/)** · **[🎯 Jugar solo](https://dannysophi17.github.io/builder-cards/practica.html)**

</div>

---

## Contenido

- [Qué es](#-qué-es)
- [Cómo se juega](#-cómo-se-juega) · [Nivel 1](#nivel-1--despegue) · [Nivel 2](#nivel-2--constructor) · [Nivel 3](#nivel-3--arquitecto) · [Preguntas frecuentes](#preguntas-frecuentes)
- [Modo práctica](#-modo-práctica-jugar-solo)
- [El panel admin](#%EF%B8%8F-el-panel-admin)
- [Organizar las cartas](#-organizar-las-cartas)
- [El día del evento](#-el-día-del-evento)
- [Sincronizar varios dispositivos](#-sincronizar-varios-dispositivos)
- [Cambiar los retos o usar tus propias cartas](#%EF%B8%8F-cambiar-los-retos-o-usar-tus-propias-cartas)
- [Estructura del proyecto](#%EF%B8%8F-estructura-del-proyecto) · [Contribuir](#-contribuir) · [Arquitectura del código](docs/ARQUITECTURA.md)

## ✨ Qué es

Una página web, sin instalar nada, que convierte una mesa de BuilderCards en un juego para un evento:

- **La pantalla explica y juega a la vez.** Cada nivel tiene una animación paso a paso y, enseguida, la ronda con el reto, el temporizador y el marcador.
- **Equipos al azar.** Cada persona da su nombre y los equipos se arman solos.
- **Los puntos del equipo son de cada integrante.** Al final se muestran los equipos campeones con su gente.
- **Rifa integrada** con tómbola en pantalla.
- **Panel admin** en el iPad o el celular, con la solución del reto que está en pantalla, qué cartas darle a cada equipo y cómo dar los puntos. Pueden usarlo dos personas a la vez.
- **Modo práctica** para que cualquiera juegue solo, sin cartas físicas.
- **Sonidos, confeti y animaciones**, y se adapta a computador, iPad y celular.

## 🎮 Cómo se juega

> **La idea en una frase:** en cada nivel gana el primer equipo que haga **«¡Deploy!»** con la arquitectura correcta. Lo que cambia entre niveles es cómo consiguen las cartas.

Los retos describen lo que se necesita, no los servicios: *«deben hacer fila sin perderse»*, *«consultar con SQL al final»*. Los jugadores tienen que deducir qué servicio cumple cada requisito, y siempre hay cartas que confunden (RDS o DynamoDB, ECS o EKS, SQS o Kinesis…) y cartas on-premises de trampa.

<img src="docs/img/explicacion.png" alt="Animación del nivel 2: mercado, mesa del equipo y mano" width="860">

### Nivel 1 · Despegue
*Todos a la vez · máximo 5 minutos*

1. Sale el reto en la pantalla.
2. Cada equipo recibe sus cartas revueltas: la solución y 3 trampas.
3. Eligen las que sirven, las ordenan del usuario a los datos y las explican.
4. **«¡Deploy!»**: quien dirige revisa con el panel. Si está bien, ganan la ronda; si no, siguen intentando.

| Jugada | Puntos |
|---|---|
| Primer Deploy correcto | **+2** |
| El ganador saca una carta Well-Architected | **+1 o +3** |

### Nivel 2 · Constructor
*Carrera por turnos · máximo 7 minutos*

1. Cada equipo recibe 5 cartas. En el centro quedan el **mercado** (5 cartas boca arriba) y el **mazo** (boca abajo).
2. Por turnos, cada equipo **toma 1 carta** (del mercado o del mazo), **baja a su mesa** las que sirven y **deja en el mercado 1** que no le sirva.
3. Cada carta que bajan la explican en una frase. Si no saben explicarla, vuelve al mercado.
4. Cuando creen que la arquitectura está completa: **«¡Deploy!»**.

No gana el que tenga más cartas: gana el **primero** que tenga **toda** la arquitectura bien.

| Jugada | Puntos |
|---|---|
| Primer Deploy correcto | **+3** |
| El ganador saca una carta Well-Architected | **+1 o +3** |
| Deploy con errores | pierden 1 turno |
| Se acaba el tiempo sin Deploy: el equipo con más cartas correctas en su mesa | **+2** |

### Nivel 3 · Arquitecto
*La carrera, más una carta de caos · máximo 5 minutos*

1. Igual que el nivel 2, con una **pila de rescate** boca arriba junto al mazo.
2. El primer equipo que hace «¡Deploy!» correcto **recibe una carta de caos**, que sale sola en la pantalla. Por ejemplo: *«Un pasante tiene permisos de administrador»*.
3. Ese equipo tiene **30 segundos** para tomar de la pila de rescate la carta que lo arregla y explicar por qué.
4. Si no lo logra, hay **robo**: el primer equipo que diga la carta correcta y por qué se lo lleva.

| Jugada | Puntos |
|---|---|
| Sobreviven al caos | **+3** |
| El ganador saca una carta Well-Architected | **+1 o +3** |
| Deploy correcto, pero no sobreviven | **+1** |
| Robo: otro equipo dice la carta correcta | **+2** |
| Se acaba el tiempo sin Deploy: el equipo con más cartas correctas en su mesa | **+2** |

<table>
<tr>
<td width="50%"><img src="docs/img/duelo.png" alt="Ronda del nivel 2 con la solución revelada en el reto"></td>
<td width="50%"><img src="docs/img/caos.png" alt="Carta de caos del nivel 3"></td>
</tr>
</table>

### Preguntas frecuentes

<details open><summary><b>¿Y si sacan una carta Well-Architected del mazo?</b></summary>

No pasa: las cartas de premio Well-Architected (las de 1 o 3 puntos) **no van en el mazo**. Las tiene quien dirige, aparte y boca abajo, y solo saca una el equipo que gana la ronda. Si alguna se coló en el mazo, se aparta y roban otra. «Well-Architected Tool» es una carta de servicio normal y no da puntos.
</details>

<details><summary><b>¿Qué pasa cuando alguien toca «¡Deploy!» en la pantalla?</b></summary>

El reloj se pausa y salen dos botones. **«Está bien»** termina la ronda (y en el nivel 3 lanza el caos). **«Tiene errores»** hace que el reloj siga: en el nivel 1 siguen intentando y en los niveles 2 y 3 ese equipo pierde su siguiente turno.
</details>

<details><summary><b>¿Importa el orden de las cartas?</b></summary>

La solución muestra un orden recomendado, del usuario a los datos. Si las cartas son las correctas y lo explican bien, cuenta aunque el orden cambie un poco.
</details>

<details><summary><b>¿Qué es la carta bonus?</b></summary>

Cada solución trae CloudWatch como bonus opcional: si un equipo la agrega y explica para qué sirve, se le puede dar +1 extra.
</details>

<details><summary><b>¿Cómo funciona la rifa?</b></summary>

El Pad mouse se sortea entre todos los que jugaron. La diadema se sortea entre los integrantes del equipo campeón. Nadie gana dos premios.
</details>

## 🎯 Modo práctica (jugar solo)

**[practica.html](https://dannysophi17.github.io/builder-cards/practica.html)** es una versión del juego sin panel admin ni cartas físicas, para quien quiera probar después del evento:

- Eliges el nivel, lees el reto y tocas las cartas para armar tu arquitectura en un **tablero tipo diagrama**, con flechas entre los servicios.
- **«¡Deploy!»** marca en rojo las cartas que no van (y quita 15 segundos).
- Hay pistas: las categorías que se necesitan y la primera carta.
- En los niveles 3 y 4, después del Deploy llega una carta de caos y eliges la carta de rescate.
- **Nivel 4 · Experto**: solo en la práctica, con servicios que no vienen en el mazo físico (Bedrock, Cognito, WAF, Transit Gateway, CodePipeline…).
- Al terminar ves la solución recomendada y por qué funciona. Los puntos y la racha se guardan en el dispositivo.

<div align="center"><img src="docs/img/practica.png" alt="Modo práctica con el reto, la arquitectura y las cartas" width="860"></div>

## 🎛️ El panel admin

Se abre en `…/#control` (o en la carpeta [`panel/`](https://dannysophi17.github.io/builder-cards/panel/)). Está pensado para un iPad o un celular, y puede estar abierto en dos dispositivos a la vez.

| Pestaña | Para qué sirve |
|---|---|
| **Equipos y puntos** | Anotar nombres, armar equipos al azar, dar puntos y reiniciar el juego o la sala. |
| **En vivo** | La solución del reto que está en pantalla, **qué cartas darle a cada equipo** («Preparar la mesa»), la carta que arregla el caos y cómo dar los puntos en ese nivel. |
| **Reglas y puntos** | Las reglas de los tres niveles y las preguntas que más hacen los jugadores. |
| **Tus cartas** | Cómo organizar el mazo por colores, cuántas cartas tienes de cada una y qué retos alcanzan para 2 o 3 equipos. |
| **Paso a paso** | Qué hacer en cada diapositiva, con horarios, la rifa y qué decir. |
| **Soluciones** | Todas las soluciones, filtradas por nivel y por número de equipos. |

<div align="center"><img src="docs/img/reglas.png" alt="Pestaña de reglas y puntos del panel admin" width="760"></div>

## 🗃️ Organizar las cartas

Todo está pensado para **un solo juego de BuilderCards**, sin papel:

1. **Separa 4 grupos:** servicios de AWS, cartas on-premises (trampas), cartas de premio Well-Architected (aparte) y la **pila de rescate**: EC2 Auto Scaling, SQS, CloudWatch, IAM, CloudFormation, Cloud Financial Management y Systems Manager (1 de cada una, solo para el nivel 3).
2. **Ordena los servicios por color**, un montón por categoría y en orden alfabético.
3. Cuando salga un reto, mira **«En vivo» → «Preparar la mesa»** y saca cada carta de su montón.
4. Después de cada reto, cada carta vuelve a su montón.

Cada reto sabe para cuántos equipos alcanzan tus cartas: con **2 equipos** salen los 16 retos y con **3 equipos** la presentación solo saca los que alcanzan.

| 🟢 Despegue | 🟠 Constructor | 🟣 Arquitecto |
|---|---|---|
| Álbum del photobooth · *2–3 equipos* | Pedidos de la Expo con recibo · *2–3* | El backend de re:Invent, todo en código · *2–3* |
| Un aviso, tres sistemas · *2–3* | La app de registro se despliega sola · *2–3* | Una sala, un servidor · *2–3* |
| Pedidos sin perder ninguno · *2–3* | Primer día de re:Invent · *2* | Las Vegas se queda sin luz · *2* |
| Servidor del evento con un clic · *2–3* | App en contenedores · *2* | Microservicios con Kubernetes · *2* |
| | Contador de asistentes en vivo · *2* | Los datos de todo re:Invent · *2* |
| | Migrar el datacenter del evento · *2* | Flujo de aprobación de patrocinios · *2* |

## 📅 El día del evento

1. En el **computador** abre el enlace de la presentación de tu sala y ponla en pantalla completa (en Mac: `Ctrl` + `Cmd` + `F`).
2. En el **iPad** o el celular abre el enlace del panel admin de la misma sala.
3. Pasa las diapositivas con los botones o con las flechas del teclado.
4. Sube el volumen: hay sonidos al voltear retos, al acabar el tiempo, en el caos y en la rifa.
5. Después del ensayo usa **«Borrar todo y eliminar la sala»** y crea una sala nueva para el evento.

<table>
<tr>
<td width="50%"><img src="docs/img/equipos.png" alt="Diapositiva para armar equipos al azar"></td>
<td width="50%"><img src="docs/img/panel.png" alt="Panel admin con participantes, equipos y puntos"></td>
</tr>
<tr>
<td width="50%"><img src="docs/img/campeones.png" alt="Ranking de equipos campeones"></td>
<td width="50%"><img src="docs/img/rifa.png" alt="Rifa de premios"></td>
</tr>
</table>

## 🔄 Sincronizar varios dispositivos

Sin configurar nada, todo funciona en un solo dispositivo. Para que el panel admin y la presentación se hablen en vivo se usa **Cloud Firestore** (el plan gratis alcanza para un evento):

1. Entra a [console.firebase.google.com](https://console.firebase.google.com) y crea un proyecto (sin Google Analytics).
2. Ve a **Build → Firestore Database → Create database**, en modo producción.
3. En la pestaña **Rules**, pega el contenido de [`firestore.rules`](firestore.rules) y publica.
4. En **Configuración del proyecto → Tus apps**, agrega una app **Web** (`</>`) y copia el objeto `firebaseConfig`.
5. Pégalo en [`js/firebase-config.js`](js/firebase-config.js) y haz commit.
6. Abre el panel admin y toca **«Crear sala»**. Copia los dos enlaces: uno para el computador y otro para el iPad.

> Cada sala tiene un código aleatorio en el enlace. Solo quien tiene el enlace puede ver y cambiar los datos de esa sala. La configuración web de Firebase no es secreta: lo que protege los datos son las reglas.

## ✏️ Cambiar los retos o usar tus propias cartas

Todo el contenido del juego está en un solo archivo: **[`js/data.js`](js/data.js)**. La presentación, el panel admin y el modo práctica leen de ahí.

| Constante | Qué es |
|---|---|
| `SERVICES` | Cada carta: `[nombre, categoría, qué hace en pocas palabras]`. |
| `INVENTORY` | Cuántas copias físicas tienes de cada carta. Con esto se calcula para cuántos equipos alcanza cada reto. |
| `RESCUE` | Las cartas que se apartan para el caos del nivel 3. |
| `RETOS` | Los retos: `l` nivel, `t` título, `s` historia, `r` solución en orden, `b` bonus, `w` por qué funciona y `x` servicios que confunden. |
| `CHAOS` | Las cartas de caos y qué carta las arregla. |

Ejemplo de reto:

```js
{"l":2,"t":"App en contenedores",
 "s":"La app ya está en contenedores Docker. No quieren administrar servidores ni Kubernetes…",
 "r":["r53","elb","ecs","fargate","aurora","cache"],"b":["cw"],
 "w":"Route 53 apunta al balanceador, ECS orquesta los contenedores sobre Fargate…",
 "x":["eks","ec2","apigw","dynamo","efs","asg"]}
```

Consejos para escribir retos: cuenta lo que pasa en el evento y describe requisitos (*«sin administrar servidores»*, *«resiste la caída de una zona»*), no nombres de servicios. En `x` pon servicios que de verdad se parezcan a la respuesta.

## 🗂️ Estructura del proyecto

```
├── index.html              Presentación + panel admin (#control)
├── practica.html           Modo práctica para jugar solo
├── css/
│   ├── presentacion.css      Estilos de la presentación y del panel
│   └── practica.css          Estilos del modo práctica
├── js/
│   ├── data.js               Cartas, inventario, retos y caos (edita aquí)
│   ├── presentacion.js       Diapositivas, rondas, panel admin y rifa
│   ├── practica.js           Modo práctica
│   ├── sync.js               Salas y sincronización en vivo
│   ├── firebase-config.js    Tus datos de Firebase
│   └── vendor/               Firebase SDK incluido, sin depender de CDNs
├── assets/icons/           Ícono de la página
├── scripts/
│   └── validar-datos.mjs     Revisa que js/data.js sea coherente
├── panel/ · guia.html      Atajos que redirigen al panel admin
├── firestore.rules         Reglas de seguridad de Firestore
├── docs/
│   ├── ARQUITECTURA.md       Cómo está armado el código
│   └── img/                  Capturas del README
├── .github/                Plantillas de issues y PR, y revisión automática
├── CONTRIBUTING.md · CODE_OF_CONDUCT.md · SECURITY.md · CHANGELOG.md
└── package.json            Comandos para desarrollar (sin dependencias)
```

HTML, CSS y JavaScript sin frameworks ni build, con comentarios en español. Para probarlo en tu computador:

```bash
python3 -m http.server 8000      # o: npm run servidor
# Presentación: http://localhost:8000 · Panel: /#control · Práctica: /practica.html

npm run validar   # revisa js/data.js
npm run revisar   # formato + datos (lo mismo que corre GitHub en cada cambio)
npm run formato   # formatea el código con Prettier
```

¿Quieres entender o cambiar el código? Empieza por **[docs/ARQUITECTURA.md](docs/ARQUITECTURA.md)**.

## 🤝 Contribuir

¡Se aceptan ideas! Algunas formas de ayudar:

- Nuevos retos o cartas de caos en `js/data.js`.
- Traducciones (el juego está en español).
- Mejoras de accesibilidad o de diseño en celular.

Abre un *issue* para proponer algo o un *pull request* con el cambio. La guía completa, con la lista de pruebas antes de enviar, está en **[CONTRIBUTING.md](CONTRIBUTING.md)**. Al participar aceptas el [código de conducta](CODE_OF_CONDUCT.md). Para temas de seguridad, mira [SECURITY.md](SECURITY.md), y los cambios de cada versión están en [CHANGELOG.md](CHANGELOG.md).

## 💜 Créditos

Hecho por **Daniela Coavas** para la zona de juegos de la **AWS re:Invent Watch & Build Party Bogotá**, organizada por AWS User Group Bogotá, AWS Student Groups EAN, Sergio Arboleda y Uniempresarial.

Proyecto comunitario, no oficial de AWS. *AWS BuilderCards* es un juego de Amazon Web Services. Los nombres de servicios de AWS son marcas de Amazon.com, Inc. o sus afiliadas.

Licencia [MIT](LICENSE).
