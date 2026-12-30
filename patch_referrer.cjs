const fs = require('fs');

function patchFile(filepath) {
  let content = fs.readFileSync(filepath, 'utf8');

  // Find all <img> tags that look like YouTube thumbnails and add referrerpolicy="no-referrer"
  content = content.replace(/<img([^>]*)src=["'](https:\/\/(?:img\.youtube\.com|i\.ytimg\.com)[^"']+)["']([^>]*)>/gi, (match, p1, p2, p3) => {
    if (!match.includes('referrerpolicy')) {
       return `<img${p1}src="${p2}"${p3} referrerpolicy="no-referrer">`;
    }
    return match;
  });

  fs.writeFileSync(filepath, content);
}

patchFile('src/components/newsFeed.js');
patchFile('src/components/articleView.js');
console.log('patched referrer');
