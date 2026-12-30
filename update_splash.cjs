const fs = require('fs');
let html = fs.readFileSync('index.html', 'utf8');
if (html.includes('}, 2000);')) {
  html = html.replace('}, 2000);', '}, 1000);');
  fs.writeFileSync('index.html', html);
  console.log('patched splash');
}
