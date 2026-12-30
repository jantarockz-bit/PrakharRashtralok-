const fs = require('fs');
let code = fs.readFileSync('src/firebase.js', 'utf8');

code = code.replace("import { getMessaging } from \"firebase/messaging\";\n", "");
code = code.replace(/\n\/\/ Initialize Firebase Cloud Messaging[\s\S]*/, "");

fs.writeFileSync('src/firebase.js', code);
