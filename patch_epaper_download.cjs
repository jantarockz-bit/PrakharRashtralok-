const fs = require('fs');
let code = fs.readFileSync('src/components/EPaperReact.jsx', 'utf8');

const regex = /const url = `\/api\/content\/image\?url=\$\{encodeURIComponent\(images\[i\]\)\}`;/;
const replacement = `const url = images[i];`;
code = code.replace(regex, replacement);

fs.writeFileSync('src/components/EPaperReact.jsx', code);
console.log('patched EPaperReact.jsx download');
