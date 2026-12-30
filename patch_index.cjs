const fs = require('fs');
let code = fs.readFileSync('index.html', 'utf8');

const regex = /<!-- Google Translate Script -->[\s\S]*?(?=<\/head>)/;
code = code.replace(regex, '');

fs.writeFileSync('index.html', code);
console.log('patched index.html');
