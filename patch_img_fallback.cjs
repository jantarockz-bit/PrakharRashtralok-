const fs = require('fs');

function patchFile(filepath) {
  let content = fs.readFileSync(filepath, 'utf8');

  // Replace this.src='/pwa-icon.png' with a smarter fallback
  // onerror="this.onerror=null; this.src=this.src.includes('maxresdefault') ? this.src.replace('maxresdefault', 'hqdefault') : '/pwa-icon.png'; this.classList.add('loaded');"
  
  const oldFallback = `onerror="this.onerror=null; this.src='/pwa-icon.png'; this.classList.add('loaded');"`;
  const newFallback = `onerror="this.onerror=null; if(this.src.includes('maxresdefault.jpg')){ this.src=this.src.replace('maxresdefault.jpg', 'hqdefault.jpg'); } else { this.src='/pwa-icon.png'; } this.classList.add('loaded');"`;

  content = content.replace(new RegExp(oldFallback.replace(/[.*+?^$\{\}\(\)\|\[\]\\]/g, '\\$&'), 'g'), newFallback);
  fs.writeFileSync(filepath, content);
}

patchFile('src/components/newsFeed.js');
// articleView doesn't have renderNews but has similar img logic maybe?
patchFile('src/main.js'); // For saved articles list!
console.log('Patched img fallback');
