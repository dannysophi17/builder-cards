// Configuración de Firebase para sincronizar el panel admin (iPad) con la presentación (computador).
// Estos datos no son secretos: lo que protege la información son las reglas de firestore.rules.
// Si lo dejas vacío, todo funciona igual pero sin sincronizar: cada dispositivo guarda sus propios datos.
window.FIREBASE_CONFIG = {
  apiKey: "AIzaSyD4XFcwe5GZFbFEsTpMd0z0zKVPaMjh54w",
  authDomain: "builder-cards.firebaseapp.com",
  projectId: "builder-cards",
  storageBucket: "builder-cards.firebasestorage.app",
  messagingSenderId: "580617046737",
  appId: "1:580617046737:web:780d50a95bd0950991d3f0"
};
