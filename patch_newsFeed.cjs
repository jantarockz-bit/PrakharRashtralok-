const fs = require('fs');

let code = fs.readFileSync('src/components/newsFeed.js', 'utf8');

// Find all fetch calls to /api/content/posts...
// We can use regex to append the translate param
code = code.replace(/fetch\(\`\/api\/content\/posts\/search\?([^`]+)\`\)/g, "fetch(`/api/content/posts/search?$1${localStorage.getItem('janta_lang') === 'en' ? '&translate=en' : ''}`)");
code = code.replace(/fetch\(\`\/api\/content\/posts\?([^`]+)\`\)/g, "fetch(`/api/content/posts?$1${localStorage.getItem('janta_lang') === 'en' ? '&translate=en' : ''}`)");
code = code.replace(/fetch\(\`\/api\/content\/posts\/\$\{postId\}\?([^`]+)\`\)/g, "fetch(`/api/content/posts/${postId}?$1${localStorage.getItem('janta_lang') === 'en' ? '&translate=en' : ''}`)");

// If any fetches didn't have query params originally but were added manually
// Wait, looking at server.ts they usually had '?fetchImages=true' etc. Let's see how they were called in newsFeed.js
fs.writeFileSync('src/components/newsFeed.js', code);
console.log('patched newsFeed.js');
