const fs = require('fs');
let code = fs.readFileSync('src/components/newsFeed.js', 'utf8');

// The original logic just used /api/content/posts or /api/content/posts/search or direct Blogger URLs.
// Wait, actually earlier I used the /api/content/... endpoints, which is good. We should keep using them but remove the `&translate=en` param.
// And we don't need `isEnglish` logic.

code = code.replace(/let isEnglish = false;[\s\S]*?try \{ isEnglish = localStorage\.getItem\('janta_lang'\) === 'en'; \} catch\(e\)\{\}/g, '');
code = code.replace(/&translate=en/g, '');

// Wait, the fetch logic for general news feed:
const fetchLogicRegex = /if \(currentSearchTerm\) \{[\s\S]*?const response = await fetch\(url\);/;
const newFetchLogic = `
    if (currentSearchTerm) {
      url = \`/api/content/posts/search?q=\${encodeURIComponent(currentSearchTerm)}&fetchImages=true&maxResults=10\`;
    } else {
      url = \`/api/content/posts?fetchImages=true&maxResults=10\`;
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

    const response = await fetch(url);
`;
code = code.replace(fetchLogicRegex, newFetchLogic.trim());

const articleFetchRegex = /let url = \`\/api\/content\/posts\/\$\{postId\}\?fetchImages=true\`;[\s\S]*?const response = await fetch\(url\);/;
const newArticleFetch = `
    let url = \`/api/content/posts/\${postId}?fetchImages=true\`;
    const response = await fetch(url);
`;
code = code.replace(articleFetchRegex, newArticleFetch.trim());

fs.writeFileSync('src/components/newsFeed.js', code);
console.log('patched newsFeed.js');
