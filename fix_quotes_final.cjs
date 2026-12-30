const fs = require('fs');

function fix(filepath) {
  let content = fs.readFileSync(filepath, 'utf8');

  // Replace the broken line
  // <img src="https://img.youtube.com/vi/${videoId}/maxresdefault.jpg" onload="this.classList.add('loaded')" onerror="this.onerror=null; this.src="https://img.youtube.com/vi/${videoId}/hqdefault.jpg"; this.classList.add('loaded');" alt="YouTube Video Thumbnail" class="w-full h-full object-cover" loading="lazy" decoding="async" / referrerpolicy="no-referrer">
  
  // Actually, I'll just rewrite the whole `<img ...>` tag for simplicity
  content = content.replace(/<img src="https:\/\/img\.youtube\.com\/vi\/\$\{videoId\}\/maxresdefault\.jpg"[\s\S]*?alt="YouTube Video Thumbnail"([^>]+)>/gi, 
  `<img src="https://i.ytimg.com/vi/\${videoId}/maxresdefault.jpg" onload="this.classList.add('loaded')" onerror="this.onerror=null; this.src='https://i.ytimg.com/vi/\${videoId}/hqdefault.jpg'; this.classList.add('loaded');" alt="YouTube Video Thumbnail" class="w-full h-full object-cover" loading="lazy" decoding="async" referrerpolicy="no-referrer" />`);

  // Wait, let's just make it simpler, find the youtube-facade block and replace its contents.
  const regex = /<img src="https:\/\/img\.youtube\.com\/vi\/\$\{videoId\}\/maxresdefault\.jpg"[^>]+referrerpolicy="no-referrer">/gi;
  content = content.replace(regex, `<img src="https://i.ytimg.com/vi/\${videoId}/maxresdefault.jpg" onload="this.classList.add('loaded')" onerror="this.onerror=null; this.src='https://i.ytimg.com/vi/\${videoId}/hqdefault.jpg'; this.classList.add('loaded');" alt="YouTube Video Thumbnail" class="w-full h-full object-cover" loading="lazy" decoding="async" referrerpolicy="no-referrer" />`);

  fs.writeFileSync(filepath, content);
}

fix('src/components/newsFeed.js');
fix('src/components/articleView.js');
console.log('fixed quotes');
