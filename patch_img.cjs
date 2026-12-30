const fs = require('fs');
let code = fs.readFileSync('src/components/newsFeed.js', 'utf8');

code = code.replace(/<img src="\$\{item\.thumbnail\}" alt="News Image" class="w-full h-full object-cover" loading="lazy" decoding="async" onerror="this\.onerror=null; this\.src='\/pwa-icon\.png';"/g, 
  `<img src="\${item.thumbnail}" alt="News Image" class="w-full h-full object-cover" loading="lazy" decoding="async" onload="this.classList.add('loaded')" onerror="this.onerror=null; this.src='/pwa-icon.png'; this.classList.add('loaded');"`);

code = code.replace(/<img src="\$\{item\.thumbnail\}" alt="News thumbnail" class="w-full h-full object-cover" loading="lazy" decoding="async" onerror="this\.onerror=null; this\.src='\/pwa-icon\.png';"/g, 
  `<img src="\${item.thumbnail}" alt="News thumbnail" class="w-full h-full object-cover" loading="lazy" decoding="async" onload="this.classList.add('loaded')" onerror="this.onerror=null; this.src='/pwa-icon.png'; this.classList.add('loaded');"`);

code = code.replace(/<img src="https:\/\/img\.youtube\.com\/vi\/\$\{videoId\}\/maxresdefault\.jpg" onerror="this\.onerror=null; this\.src='https:\/\/img\.youtube\.com\/vi\/\$\{videoId\}\/hqdefault\.jpg';" alt="YouTube Video Thumbnail" class="w-full h-full object-cover" loading="lazy" decoding="async" \/>/g,
  `<img src="https://img.youtube.com/vi/\${videoId}/maxresdefault.jpg" onload="this.classList.add('loaded')" onerror="this.onerror=null; this.src='https://img.youtube.com/vi/\${videoId}/hqdefault.jpg'; this.classList.add('loaded');" alt="YouTube Video Thumbnail" class="w-full h-full object-cover" loading="lazy" decoding="async" />`);

// Also do the article content images
const optimizedRegex = /return match\.replace\('<img ', '<img loading="lazy" decoding="async" '\);/g;
const optimizedReplacement = `return match.replace('<img ', '<img loading="lazy" decoding="async" onload="this.classList.add(\\'loaded\\')" ');`;
code = code.replace(optimizedRegex, optimizedReplacement);

fs.writeFileSync('src/components/newsFeed.js', code);
console.log('patched newsFeed.js img tags');
