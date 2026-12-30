const fs = require('fs');
let content = fs.readFileSync('src/components/VideoSectionReact.jsx', 'utf8');

content = content.replace('{videos.map((video) => {\n                 {videos.map((video) => {', '{videos.map((video) => {');

fs.writeFileSync('src/components/VideoSectionReact.jsx', content);
console.log('Fixed syntax error');
