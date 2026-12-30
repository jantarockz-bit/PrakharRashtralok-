const fs = require('fs');

// 1. newsFeed.js
let newsFeed = fs.readFileSync('src/components/newsFeed.js', 'utf8');
newsFeed = newsFeed.replace(/const blogId = import\.meta\.env\.VITE_BLOG_ID;[\s\S]*?return \[\];\s*\}/, 
`const blogId = '6351350463559293883';
  const apiKey = 'AIzaSyD_XhhiS_6FSOzsf4LORU5kY04weXR5WG8';`);
newsFeed = newsFeed.replace(/const blogId = import\.meta\.env\.VITE_BLOG_ID;[\s\S]*?to environment variables\.'\);\s*\}/, 
`const blogId = '6351350463559293883';
    const apiKey = 'AIzaSyD_XhhiS_6FSOzsf4LORU5kY04weXR5WG8';`);
fs.writeFileSync('src/components/newsFeed.js', newsFeed);

// 2. articleView.js
let articleView = fs.readFileSync('src/components/articleView.js', 'utf8');
articleView = articleView.replace(/const blogId = import\.meta\.env\.VITE_BLOG_ID;\s*const apiKey = import\.meta\.env\.VITE_BLOGGER_API_KEY;/g,
`const blogId = '6351350463559293883';
  const apiKey = 'AIzaSyD_XhhiS_6FSOzsf4LORU5kY04weXR5WG8';`);
fs.writeFileSync('src/components/articleView.js', articleView);

// 3. EPaperReact.jsx
let ePaper = fs.readFileSync('src/components/EPaperReact.jsx', 'utf8');
ePaper = ePaper.replace(/const BLOG_ID = import\.meta\.env\.VITE_BLOG_ID;\s*const API_KEY = import\.meta\.env\.VITE_BLOGGER_API_KEY;/g,
`const BLOG_ID = '6351350463559293883';
const API_KEY = 'AIzaSyD_XhhiS_6FSOzsf4LORU5kY04weXR5WG8';`);
fs.writeFileSync('src/components/EPaperReact.jsx', ePaper);

console.log('Successfully reverted all VITE_ environment variables to hardcoded values.');
