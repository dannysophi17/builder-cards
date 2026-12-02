# Cómo contribuir a Builder Cards

¡Gracias por querer ayudar! Al participar aceptas el [código de conducta](CODE_OF_CONDUCT.md). Este proyecto nació para la AWS re:Invent Watch & Build Party Bogotá y está abierto para que cualquier comunidad lo use y lo mejore.

## Antes de empezar

- Lee [docs/ARQUITECTURA.md](docs/ARQUITECTURA.md) para entender cómo está armado.
- No hay build ni dependencias: basta con un servidor local.

```bash
git clone https://github.com/dannysophi17/builder-cards.git
cd builder-cards
python3 -m http.server 8000
# Presentación:   http://localhost:8000
# Panel admin:    http://localhost:8000/#control
# Modo práctica:  http://localhost:8000/practica.html
```

Sin Firebase configurado, todo funciona en un solo dispositivo. Para probar la sincronización, mira «Sincronizar varios dispositivos» en el [README](README.md).

## Ideas para contribuir

- **Retos nuevos** o cartas de caos: en [`js/data.js`](js/data.js). Si el reto usa cartas del mazo físico, revisa que `INVENTORY` alcance. Si usa servicios que no vienen en el mazo, va en `EXPERT_RETOS` (solo modo práctica).
- **Traducciones**: los textos están en los archivos de `js/`.
- **Accesibilidad y diseño** en celular y tablet.
- **Errores**: abre un *issue* con pasos para reproducirlo y una captura si puedes.

## Cómo escribir un buen reto

1. Cuenta algo que pase en el evento.
2. Describe **requisitos**, no servicios: «sin administrar servidores», «resiste la caída de una zona».
3. Pon la solución en orden, del usuario a los datos.
4. Explica en `w`, en una o dos frases, por qué funciona.
5. En `x`, pon servicios que **de verdad** se parezcan a la respuesta (RDS frente a DynamoDB, ECS frente a EKS…).

## Estilo del código

- Español en textos, comentarios y nombres nuevos.
- Antes del *pull request* corre:

  ```bash
  npm run formato   # formatea con Prettier
  npm run revisar   # revisa formato y datos (lo mismo que GitHub Actions)
  ```

  No hace falta instalar nada: los comandos usan `npx` y Node 18 o más nuevo.

- Comenta el **porqué** cuando no sea obvio, no el qué.
- Respeta `prefers-reduced-motion` en animaciones nuevas.

## Antes de enviar un *pull request*

Prueba en computador, iPad (horizontal y vertical) y celular:

- [ ] La presentación pasa por todas las diapositivas sin scroll vertical.
- [ ] Una ronda de cada nivel: sacar reto, iniciar, «¡Deploy!», «Está bien» o «Tiene errores» y ver solución.
- [ ] En el panel admin: agregar personas, armar equipos, dar puntos y ver «En vivo».
- [ ] En `practica.html`: un reto completo de cada nivel, incluido el caos.
- [ ] La consola del navegador no muestra errores.
- [ ] `npm run revisar` pasa sin errores.

Gracias por construir con nosotros. 💜
