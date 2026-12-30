const fs = require('fs');
let code = fs.readFileSync('src/components/EPaperReact.jsx', 'utf8');

const regex = /const BLOG_ID = '6351350463559293883';\s*const API_KEY = 'AIzaSyD_XhhiS_6FSOzsf4LORU5kY04weXR5WG8';/g;
const replacement = `const BLOG_ID = import.meta.env.VITE_BLOG_ID;
const API_KEY = import.meta.env.VITE_BLOGGER_API_KEY;`;

code = code.replace(regex, replacement);
fs.writeFileSync('src/components/EPaperReact.jsx', code);
console.log('patched EPaperReact.jsx');
