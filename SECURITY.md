# Seguridad

## Sobre Firebase

El archivo `js/firebase-config.js` tiene la configuración web de Firebase. **No es un secreto**: Firebase la publica así a propósito. Lo que protege los datos son las reglas de [`firestore.rules`](firestore.rules):

- Solo se puede leer y escribir dentro de una sala, conociendo su código (de 12 a 40 caracteres aleatorios).
- Nadie puede listar las salas que existen.
- Los documentos tienen límites de tamaño.

Si usas este proyecto con tu propio Firebase, publica esas reglas antes del evento y crea una sala nueva para cada evento.

## Reportar un problema

Si encuentras una vulnerabilidad, por favor **no abras un issue público**. Escribe a la persona que mantiene el proyecto desde su perfil de GitHub ([@dannysophi17](https://github.com/dannysophi17)) con los pasos para reproducirla. Te responderemos lo antes posible.
