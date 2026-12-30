const fs = require('fs');

let code = fs.readFileSync('src/components/newsFeed.js', 'utf8');

// replace the base URL
code = code.replace(/https:\/\/www\.googleapis\.com\/blogger\/v3\/blogs\/\$\{blogId\}\/posts/g, "/api/content/posts");

// remove &key=${apiKey}
code = code.replace(/&key=\$\{apiKey\}/g, "");
code = code.replace(/\?key=\$\{apiKey\}/g, "");

fs.writeFileSync('src/components/newsFeed.js', code);
console.log("fixed urls");
