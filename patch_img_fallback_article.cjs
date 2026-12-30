const fs = require('fs');
let content = fs.readFileSync('src/components/articleView.js', 'utf8');

const oldFallback = `onerror="this.onerror=null; this.src='/pwa-icon.png'; this.classList.add('loaded');"`;
const newFallback = `onerror="this.onerror=null; if(this.src.includes('maxresdefault.jpg')){ this.src=this.src.replace('maxresdefault.jpg', 'hqdefault.jpg'); } else { this.src='/pwa-icon.png'; } this.classList.add('loaded');"`;

content = content.replace(new RegExp(oldFallback.replace(/[.*+?^$\{\}\(\)\|\[\]\\]/g, '\\$&'), 'g'), newFallback);
fs.writeFileSync('src/components/articleView.js', content);
console.log('Patched articleView img fallback');
