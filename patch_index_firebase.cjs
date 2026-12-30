const fs = require('fs');

let content = fs.readFileSync('index.html', 'utf8');

const firebaseScript = `
    <!-- Firebase CDN -->
    <script src="https://www.gstatic.com/firebasejs/10.9.0/firebase-app-compat.js"></script>
    <script src="https://www.gstatic.com/firebasejs/10.9.0/firebase-database-compat.js"></script>
    <script>
      const firebaseConfig = {
        apiKey: "AIzaSyD0iWOBuhNX8Crgf7ULAPcXuHT3p80FkTk",
        authDomain: "jantarockz-bb45f.firebaseapp.com",
        databaseURL: "https://jantarockz-bb45f-default-rtdb.firebaseio.com",
        projectId: "jantarockz-bb45f",
        storageBucket: "jantarockz-bb45f.firebasestorage.app",
        messagingSenderId: "984932598428",
        appId: "1:984932598428:web:e62f0c5b1bb75f2035a359"
      };
      // Initialize Firebase globally
      if (!window.firebaseApp) {
        window.firebaseApp = firebase.initializeApp(firebaseConfig);
        window.rtdb = firebase.database();
      }
    </script>
`;

if (!content.includes('firebase-app-compat')) {
  // insert before </head>
  content = content.replace('</head>', firebaseScript + '</head>');
  fs.writeFileSync('index.html', content);
  console.log('patched index.html');
}
