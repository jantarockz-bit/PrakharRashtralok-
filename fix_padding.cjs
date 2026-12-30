const fs = require('fs');
let content = fs.readFileSync('src/components/newsFeed.js', 'utf8');

// The issue seems to be in the renderFullPhotoCard padding
// Let's check the container padding and the card padding

// Currently it has `px-4 py-3` which might be adding too much padding on the sides
// Actually, look at the container for Top News:
// let html = \`<div class="mb-6 px-3">\`;

// And look at the card:
// <article class="bg-white mb-3 overflow-hidden cursor-pointer hover:bg-gray-50 transition-colors news-card" onclick="window.openArticle('${item.id}')">
// <div class="relative h-56 md:h-[400px] bg-gray-300 overflow-hidden md:rounded-t-xl"> // Note that rounded-t-xl is only md: now, so it has no border radius on mobile
// In a previous edit I might have removed rounded-xl from the article class

const oldFullCard = `<article class="bg-white mb-3 overflow-hidden cursor-pointer hover:bg-gray-50 transition-colors news-card" onclick="window.openArticle('\${item.id}')">`;
const newFullCard = `<article class="bg-white rounded-xl mb-4 overflow-hidden cursor-pointer border border-gray-100 shadow-sm hover:bg-gray-50 transition-colors news-card" onclick="window.openArticle('\${item.id}')">`;

content = content.replace(oldFullCard, newFullCard);

// Let's also check the container of Top News
const oldTopNews = `let html = \`<div class="mb-6 px-3">\`;`;
const newTopNews = `let html = \`<div class="mb-6 px-4">\`;`;
content = content.replace(oldTopNews, newTopNews);

fs.writeFileSync('src/components/newsFeed.js', content);
console.log('Fixed padding');
