const fs = require('fs');
let code = fs.readFileSync('src/components/articleView.js', 'utf8');

code = code.replace(/<img src="\$\{item\.thumbnail\}" alt="News thumbnail" class="w-full h-full object-cover" \/>/g,
  `<img src="\${item.thumbnail}" alt="News thumbnail" class="w-full h-full object-cover" onload="this.classList.add('loaded')" onerror="this.onerror=null; this.src='/pwa-icon.png'; this.classList.add('loaded');" />`);

// For the lightbox image, it should just be opaque or fade in nicely too
code = code.replace(/<img src="\$\{imgSrc\}" class="max-w-full max-h-full object-contain shadow-2xl" alt="Fullscreen Image" \/>/g,
  `<img src="\${imgSrc}" class="max-w-full max-h-full object-contain shadow-2xl" alt="Fullscreen Image" onload="this.classList.add('loaded')" />`);

fs.writeFileSync('src/components/articleView.js', code);
console.log('patched articleView.js img tags');
