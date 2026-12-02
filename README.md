<div align="center">

# 🃏 Builder Cards · Watch & Build Party

**Arma la nube con cartas.** Una presentación interactiva para jugar AWS BuilderCards por niveles, en equipos, con retos inspirados en re:Invent.

[![Evento](https://img.shields.io/badge/AWS%20re%3AInvent-Watch%20%26%20Build%20Party%20Bogot%C3%A1-e5009a?style=for-the-badge)](#)
[![GitHub Pages](https://img.shields.io/badge/Abrir-GitHub%20Pages-2a0b75?style=for-the-badge&logo=github)](https://dannysophi17.github.io/builder-cards/)
[![Firebase](https://img.shields.io/badge/Sincroniza%20con-Firestore-ffa31a?style=for-the-badge&logo=firebase&logoColor=white)](#sincronizar-el-ipad-y-el-computador)

<img src="docs/portada.png" alt="Portada de la presentación: Arma la nube con cartas" width="860">

**[▶ Abrir la presentación](https://dannysophi17.github.io/builder-cards/)** · **[Panel admin](https://dannysophi17.github.io/builder-cards/panel/)** · **[Guía admin](https://dannysophi17.github.io/builder-cards/guia.html)**

</div>

---

## ✨ Qué es

Una página web, sin instalar nada, que convierte la zona de juegos en un show:

- **La pantalla explica y juega a la vez:** cada nivel tiene una animación paso a paso y, enseguida, la ronda con reto, temporizador y marcador.
- **Equipos al azar:** cada persona da su nombre y los equipos se arman solos, con una animación.
- **Ranking por equipos:** lo que gana un equipo se le suma a cada integrante, y al final se muestran los equipos campeones con su gente.
- **Rifa integrada:** tómbola en pantalla. Un premio se sortea entre todos y el otro siempre es para alguien del equipo campeón.
- **Panel admin en el iPad:** nombres, equipos y puntos desde la tablet, y una pestaña de **solución en vivo** que muestra la respuesta del reto que está en pantalla.
- **Reiniciar con un toque** después del ensayo: solo el juego, o todo junto con la sala.
- **Sonidos y confeti** para que la mesa no sea silenciosa.

## 🎮 Cómo se juega

<img src="docs/explicacion.png" alt="Animación del nivel 2 sobre la mesa de cartas" width="860">

| Nivel | Cómo es | Tiempo máximo |
|---|---|---|
| 🟢 **1 · Despegue** | Cada equipo busca las cartas correctas entre algunas trampa y las ordena del usuario a los datos. | 5 min |
| 🟠 **2 · Constructor** | Duelo entre equipos, estilo Card Clash: mano de 5 cartas, mercado al centro, turnos y «¡Deploy!». | 7 min |
| 🟣 **3 · Arquitecto** | El mismo duelo, pero al hacer Deploy llega una **carta de caos** y hay 30 segundos para salvar la arquitectura. | 5 min |

Si un equipo termina antes del tiempo, toca **«¡Deploy!»**. Al final de cada ronda, **«Ver solución»** muestra la arquitectura propuesta y por qué funciona.

### Puntos

| Jugada | Puntos |
|---|---|
| Cada carta correcta | +1 |
| Arquitectura completa | +2 |
| Primer equipo en hacer Deploy | +1 |
| Caos arreglado en 30 segundos | +2 |
| Carta que no saben explicar | −1 |

## 🏗️ Los retos

16 retos con temas de re:Invent, pensados para **un solo juego de BuilderCards**. Cada reto sabe para cuántos equipos alcanzan las cartas: con 2 equipos salen todos y con 3 equipos la presentación solo saca los que alcanzan.

| 🟢 Despegue | 🟠 Constructor | 🟣 Arquitecto |
|---|---|---|
| Álbum del photobooth · *2–3 equipos* | Pedidos de la Expo con recibo · *2–3* | El backend de re:Invent, todo en código · *2–3* |
| Un aviso, tres sistemas · *2–3* | La app de registro se despliega sola · *2–3* | Una sala, un servidor · *2–3* |
| Pedidos sin perder ninguno · *2–3* | Primer día de re:Invent · *2* | Las Vegas se queda sin luz · *2* |
| Servidor del evento con un clic · *2–3* | App en contenedores · *2* | Microservicios con Kubernetes · *2* |
| | Contador de asistentes en vivo · *2* | Los datos de todo re:Invent · *2* |
| | Migrar el datacenter del evento · *2* | Flujo de aprobación de patrocinios · *2* |

Los retos describen requisitos sin nombrar servicios, y en cada mano hay servicios que confunden (RDS o DynamoDB, ECS o EKS, SQS o Kinesis…). Las cartas **on-premises** también son trampa, las **Well-Architected** son el premio del primer «¡Deploy!» y una **pila de rescate** asegura que siempre esté la carta que arregla el caos.

<table>
<tr>
<td width="50%"><img src="docs/equipos.png" alt="Diapositiva para armar equipos al azar"></td>
<td width="50%"><img src="docs/duelo.png" alt="Duelo con reto, temporizador, marcador y solución"></td>
</tr>
<tr>
<td width="50%"><img src="docs/campeones.png" alt="Ranking de equipos campeones"></td>
<td width="50%"><img src="docs/rifa.png" alt="Rifa de premios"></td>
</tr>
</table>

## 📅 El día del evento

1. En el **computador** abre el enlace de la presentación de tu sala y ponla en pantalla completa (en Mac: `Ctrl` + `Cmd` + `F`).
2. En el **iPad** o en el celular abre el enlace del panel admin de la misma sala. Pueden ser dos admins a la vez (por ejemplo un iPad y un celular): todo se actualiza en los dos.
3. Pasa las diapositivas con los botones o con las flechas del teclado.
4. Sube el volumen: hay sonidos al voltear retos, al acabar el tiempo, en el caos y en la rifa.

El panel admin tiene las soluciones de todos los retos, y la [guía](https://dannysophi17.github.io/builder-cards/guia.html) el paso a paso de cada diapositiva con horarios.

<div align="center"><img src="docs/panel.png" alt="Panel admin con participantes, equipos y puntos" width="700"></div>

## 🔄 Sincronizar el iPad y el computador

Sin configurar nada, todo funciona en un solo dispositivo. Para que el panel admin del iPad y la presentación se hablen en vivo se usa **Cloud Firestore** (gratis para un evento así):

1. Entra a [console.firebase.google.com](https://console.firebase.google.com) y crea un proyecto (sin Google Analytics).
2. Ve a **Build → Firestore Database → Create database**, en modo producción, región `southamerica-east1`.
3. En la pestaña **Rules**, pega el contenido de [`firestore.rules`](firestore.rules) y publica.
4. En **Configuración del proyecto → Tus apps**, agrega una app **Web** (`</>`) y copia el objeto `firebaseConfig`.
5. Pégalo en [`js/firebase-config.js`](js/firebase-config.js) y haz commit.
6. Abre el [panel admin](https://dannysophi17.github.io/builder-cards/panel/) y toca **«Crear sala»**. Copia los dos enlaces: uno es para el computador y el otro para el iPad.

> Cada sala tiene un código aleatorio que va en el enlace. Solo quien tiene el enlace puede ver y cambiar los datos de esa sala.

## 🗂️ Estructura

```
├── index.html            Presentación y panel admin (#control)
├── guia.html             Guía admin con soluciones
├── panel/                Atajo al panel admin
├── js/
│   ├── firebase-config.js  Tus datos de Firebase
│   ├── sync.js             Salas y sincronización en vivo
│   └── vendor/             Firebase SDK incluido, sin depender de CDNs
├── firestore.rules       Reglas de seguridad de Firestore
└── docs/                 Capturas del README
```

HTML, CSS y JavaScript sin frameworks ni build: se puede abrir y editar directamente.

## 💜 Créditos

Hecho por **Daniela Coavas** para la zona de juegos de la **AWS re:Invent Watch & Build Party Bogotá**, organizada por AWS User Group Bogotá, AWS Student Groups EAN, Sergio Arboleda y Uniempresarial.

Proyecto comunitario, no oficial de AWS. *AWS BuilderCards* es un juego de Amazon Web Services. Los nombres de servicios de AWS son marcas de Amazon.com, Inc. o sus afiliadas.

Licencia [MIT](LICENSE).
