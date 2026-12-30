const fs = require('fs');
let code = fs.readFileSync('src/components/newsFeed.js', 'utf8');

// Replace global hardcoded keys
code = code.replace(/const blogId = '6351350463559293883';/g, '');
code = code.replace(/const apiKey = 'AIzaSyD_XhhiS_6FSOzsf4LORU5kY04weXR5WG8';/g, '');

// fetchNews logic
const fetchRegex = /try \{\s*let url = '';\s*if \(currentSearchTerm\) \{\s*url = `\/api\/content\/posts\/search\?q=\$\{encodeURIComponent\(currentSearchTerm\)\}&fetchImages=true&maxResults=10`;\s*\} else \{\s*url = `\/api\/content\/posts\?fetchImages=true&maxResults=10`;/;

const fetchReplacement = `const blogId = import.meta.env.VITE_BLOG_ID;
  const apiKey = import.meta.env.VITE_BLOGGER_API_KEY;

  if (!blogId || !apiKey) {
    if (container) {
      container.innerHTML = \`<div class="p-8 text-center text-red-500 font-medium">Configuration Error: Please add VITE_BLOG_ID and VITE_BLOGGER_API_KEY to your Netlify Environment Variables.</div>\`;
    }
    isFetching = false;
    return [];
  }

  try {
    let url = '';
    if (currentSearchTerm) {
      url = \`https://www.googleapis.com/blogger/v3/blogs/\${blogId}/posts/search?q=\${encodeURIComponent(currentSearchTerm)}&key=\${apiKey}&fetchImages=true&maxResults=10\`;
    } else {
      url = \`https://www.googleapis.com/blogger/v3/blogs/\${blogId}/posts?key=\${apiKey}&fetchImages=true&maxResults=10\`;`;

code = code.replace(fetchRegex, fetchReplacement);

// fetchSpecificArticle logic
const specificRegex = /try \{\s*let url = `\/api\/content\/posts\/\$\{postId\}\?fetchImages=true`;/;

const specificReplacement = `try {
    const blogId = import.meta.env.VITE_BLOG_ID;
    const apiKey = import.meta.env.VITE_BLOGGER_API_KEY;
    
    if (!blogId || !apiKey) {
      throw new Error('API Credentials missing. Add VITE_BLOG_ID and VITE_BLOGGER_API_KEY to environment variables.');
    }

    let url = \`https://www.googleapis.com/blogger/v3/blogs/\${blogId}/posts/\${postId}?key=\${apiKey}&fetchImages=true\`;`;

code = code.replace(specificRegex, specificReplacement);

fs.writeFileSync('src/components/newsFeed.js', code);
console.log('patched newsFeed.js api fetching');
