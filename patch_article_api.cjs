const fs = require('fs');
let code = fs.readFileSync('src/components/articleView.js', 'utf8');

const regex = /const blogId = '6351350463559293883';\s*const apiKey = 'AIzaSyD_XhhiS_6FSOzsf4LORU5kY04weXR5WG8';/g;

const replacement = `const blogId = import.meta.env.VITE_BLOG_ID;
  const apiKey = import.meta.env.VITE_BLOGGER_API_KEY;`;

code = code.replace(regex, replacement);

fs.writeFileSync('src/components/articleView.js', code);
console.log('patched articleView.js api fetching');
