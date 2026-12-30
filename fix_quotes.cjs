const fs = require('fs');

function fix(filepath) {
  let content = fs.readFileSync(filepath, 'utf8');

  // We want to replace the broken onerror entirely.
  // The broken part: onerror="this.onerror=null; this.src="https://img.youtube.com/vi/${videoId}/hqdefault.jpg"; this.classList.add('loaded');"
  // Let's just use regex to replace the entire <img> tag for youtube.
  content = content.replace(/<img[^>]*src=["']https:\/\/img\.youtube\.com[^>]*>/gi, (match) => {
     // Wait, the regex might fail if the HTML is malformed.
     return match;
  });

  // Let's do a simpler replacement
  content = content.replace(/onerror="this\.onerror=null; this\.src="https:\/\/img\.youtube\.com[^"]*";[^"]*"/gi, `onerror="this.onerror=null; this.src='https://i.ytimg.com/vi/\${videoId}/hqdefault.jpg';"`);
  // also wait, let's just rewrite the facade generator
  fs.writeFileSync(filepath, content);
}
// Actually, let's just rewrite the whole facade block in newsFeed.js and articleView.js
