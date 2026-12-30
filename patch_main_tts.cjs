const fs = require('fs');
let content = fs.readFileSync('src/main.js', 'utf8');

const target = `    } else {
      // Close article if no postId in URL
      const container = document.getElementById('article-view');`;

const replacement = `    } else {
      // Close article if no postId in URL
      if (window.ttsState && window.ttsState.synth) {
        window.ttsState.synth.cancel();
        window.ttsState.isPlaying = false;
      }
      const container = document.getElementById('article-view');`;

if(content.includes(target)) {
  content = content.replace(target, replacement);
  fs.writeFileSync('src/main.js', content);
  console.log('patched main.js popstate');
}
