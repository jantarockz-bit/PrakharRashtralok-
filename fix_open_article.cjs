const fs = require('fs');
let content = fs.readFileSync('src/components/newsFeed.js', 'utf8');

// In fetchAndRenderHomepageCategories:
const targetPush = `        // Add to globalNewsData so they can be opened
        posts.forEach(p => {
          if (!globalNewsData.find(g => g.id === p.id)) {
            globalNewsData.push(p);
          }
        });`;

const replacePush = `        // Add to window.categoryArticlesCache so they can be opened
        if (!window.categoryArticlesCache) window.categoryArticlesCache = [];
        posts.forEach(p => {
          if (!window.categoryArticlesCache.find(g => g.id === p.id)) {
            window.categoryArticlesCache.push(p);
          }
        });`;

content = content.replace(targetPush, replacePush);

const targetOpen = `window.openArticle = function(id) {
  const article = globalNewsData.find(item => item.id === id);`;
const replaceOpen = `window.openArticle = function(id) {
  let article = globalNewsData.find(item => item.id === id);
  if (!article && window.categoryArticlesCache) {
    article = window.categoryArticlesCache.find(item => item.id === id);
  }`;

content = content.replace(targetOpen, replaceOpen);

fs.writeFileSync('src/components/newsFeed.js', content);
console.log('patched openArticle');
