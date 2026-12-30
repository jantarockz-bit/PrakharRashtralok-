const fs = require('fs');
let code = fs.readFileSync('src/components/newsFeed.js', 'utf8');

const fetchLogicRegex = /try \{\s*let url = '';\s*if \(currentSearchTerm\) \{[\s\S]*?const response = await fetch\(url\);/;

const newFetchLogic = `
  try {
    let url = '';
    let isEnglish = false;
    try { isEnglish = localStorage.getItem('janta_lang') === 'en'; } catch(e){}
    
    if (currentSearchTerm) {
      if (isEnglish) {
        url = \`/api/content/posts/search?q=\${encodeURIComponent(currentSearchTerm)}&fetchImages=true&translate=en&maxResults=10\`;
      } else {
        url = \`https://www.googleapis.com/blogger/v3/blogs/\${blogId}/posts/search?q=\${encodeURIComponent(currentSearchTerm)}&fetchImages=true&key=\${apiKey}\`;
      }
    } else {
      if (isEnglish) {
        url = \`/api/content/posts?fetchImages=true&maxResults=10&translate=en\`;
        if (nextPageToken) {
          url += \`&pageToken=\${nextPageToken}\`;
        }
        if (currentCategory !== 'all' && currentCategory !== 'search') {
          const categoryMapping = {
            'desh': 'देश',
            'varanasi': 'वाराणसी',
            'up': 'उत्तर प्रदेश',
            'crime': 'क्राइम',
            'entertainment': 'मनोरंजन',
            'politics': 'राजनीति',
            'international': 'विदेश',
            'sports': 'खेल'
          };
          const label = categoryMapping[currentCategory] || currentCategory;
          url += \`&labels=\${encodeURIComponent(label)}\`;
        }
      } else {
        url = \`https://www.googleapis.com/blogger/v3/blogs/\${blogId}/posts?fetchImages=true&maxResults=500&key=\${apiKey}\`;
        if (nextPageToken) {
          url += \`&pageToken=\${nextPageToken}\`;
        }
        if (currentCategory !== 'all' && currentCategory !== 'search') {
          const categoryMapping = {
            'desh': 'देश',
            'varanasi': 'वाराणसी',
            'up': 'उत्तर प्रदेश',
            'crime': 'क्राइम',
            'entertainment': 'मनोरंजन',
            'politics': 'राजनीति',
            'international': 'विदेश',
            'sports': 'खेल'
          };
          const label = categoryMapping[currentCategory] || currentCategory;
          url += \`&labels=\${encodeURIComponent(label)}\`;
        }
      }
    }

    const response = await fetch(url);
`;

code = code.replace(fetchLogicRegex, newFetchLogic.trim());

// Also need to patch fetchSpecificArticle
const articleFetchRegex = /export async function fetchSpecificArticle.*?try \{\s*const url = \`https:\/\/www\.googleapis\.com\/blogger\/v3\/blogs\/\$\{blogId\}\/posts\/\$\{postId\}\?fetchImages=true&key=\$\{apiKey\}\`;\s*const response = await fetch\(url\);/s;

const newArticleFetch = `
export async function fetchSpecificArticle(postId) {
  const blogId = '6351350463559293883';
  const apiKey = 'AIzaSyD_XhhiS_6FSOzsf4LORU5kY04weXR5WG8';
  try {
    let isEnglish = false;
    try { isEnglish = localStorage.getItem('janta_lang') === 'en'; } catch(e){}
    
    let url = \`https://www.googleapis.com/blogger/v3/blogs/\${blogId}/posts/\${postId}?fetchImages=true&key=\${apiKey}\`;
    if (isEnglish) {
       url = \`/api/content/posts/\${postId}?fetchImages=true&translate=en\`;
    }
    
    const response = await fetch(url);
`;

code = code.replace(articleFetchRegex, newArticleFetch.trim());

fs.writeFileSync('src/components/newsFeed.js', code);
console.log("Patched newsFeed.js");
