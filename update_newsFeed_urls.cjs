const fs = require('fs');
let code = fs.readFileSync('src/components/newsFeed.js', 'utf8');

// Replace googleapis calls with /api/content calls

// In fetchNews:
// let url = `https://www.googleapis.com/blogger/v3/blogs/${blogId}/posts?maxResults=${resultsPerPage}&fetchImages=true&key=${apiKey}`;
// becomes:
// let url = `/api/content/posts?maxResults=${resultsPerPage}&fetchImages=true`;
code = code.replace(/let url = \`https:\/\/www\.googleapis\.com\/blogger\/v3\/blogs\/\$\{blogId\}\/posts\?maxResults=\$\{resultsPerPage\}&fetchImages=true&key=\$\{apiKey\}\`;/g, 
"let url = `/api/content/posts?maxResults=${resultsPerPage}&fetchImages=true`;");

// In fetchNews with page token:
// url = `https://www.googleapis.com/blogger/v3/blogs/${blogId}/posts?pageToken=${pageToken}&maxResults=${resultsPerPage}&fetchImages=true&key=${apiKey}`;
code = code.replace(/url = \`https:\/\/www\.googleapis\.com\/blogger\/v3\/blogs\/\$\{blogId\}\/posts\?pageToken=\$\{pageToken\}&maxResults=\$\{resultsPerPage\}&fetchImages=true&key=\$\{apiKey\}\`;/g,
"url = `/api/content/posts?pageToken=${pageToken}&maxResults=${resultsPerPage}&fetchImages=true`;");

// Category fetch:
// let url = `https://www.googleapis.com/blogger/v3/blogs/${blogId}/posts/search?q=${encodeURIComponent(categoryName)}&key=${apiKey}`;
code = code.replace(/let url = \`https:\/\/www\.googleapis\.com\/blogger\/v3\/blogs\/\$\{blogId\}\/posts\/search\?q=\$\{encodeURIComponent\(categoryName\)\}&key=\$\{apiKey\}\`;/g,
"let url = `/api/content/posts/search?q=${encodeURIComponent(categoryName)}`;");

// In searchNews:
// const url = `https://www.googleapis.com/blogger/v3/blogs/${blogId}/posts/search?q=${encodeURIComponent(query)}&key=${apiKey}`;
code = code.replace(/const url = \`https:\/\/www\.googleapis\.com\/blogger\/v3\/blogs\/\$\{blogId\}\/posts\/search\?q=\$\{encodeURIComponent\(query\)\}&key=\$\{apiKey\}\`;/g,
"const url = `/api/content/posts/search?q=${encodeURIComponent(query)}`;");

// In fetchSpecificArticle:
// const url = `https://www.googleapis.com/blogger/v3/blogs/${blogId}/posts/${postId}?fetchImages=true&key=${apiKey}`;
code = code.replace(/const url = \`https:\/\/www\.googleapis\.com\/blogger\/v3\/blogs\/\$\{blogId\}\/posts\/\$\{postId\}\?fetchImages=true&key=\$\{apiKey\}\`;/g,
"const url = `/api/content/posts/${postId}?fetchImages=true`;");

// Now append translation param logic just before fetch(url)
const translateAppend = `
    if (localStorage.getItem('janta_lang') === 'en') {
      url += (url.includes('?') ? '&' : '?') + 'translate=en';
    }
`;

// There are two fetch calls in newsFeed.js, let's just insert it dynamically
// Replace all instances of `const response = await fetch(url);` with the append
code = code.replace(/const response = await fetch\(url\);/g, translateAppend + "\n    const response = await fetch(url);");

fs.writeFileSync('src/components/newsFeed.js', code);
console.log('patched newsFeed.js for urls');
