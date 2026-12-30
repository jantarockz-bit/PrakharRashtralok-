const fs = require('fs');
let content = fs.readFileSync('src/components/newsFeed.js', 'utf8');

// 1. Category container padding (Top News)
content = content.replace('let html = `<div class="mb-6 px-4">`;', 'let html = `<div class="mb-6">`;');
content = content.replace('let html = `<div class="mb-6 px-3">`;', 'let html = `<div class="mb-6">`;');
content = content.replace('html += `<h2 class="text-xl font-black text-[#1A1A1A] mb-4 border-l-4 border-[var(--primary-color)] pl-2">${cat.title}</h2>`;', 'html += `<h2 class="text-xl font-black text-[#1A1A1A] mb-4 border-l-4 border-[var(--primary-color)] pl-2 mx-3">${cat.title}</h2>`;');
content = content.replace('container.innerHTML = `<div class="mb-6 px-3"><h2 class="text-xl font-black text-[#1A1A1A] mb-4 border-l-4 border-[var(--primary-color)] pl-2">${cat.title}</h2>', 'container.innerHTML = `<div class="mb-6"><h2 class="text-xl font-black text-[#1A1A1A] mb-4 border-l-4 border-[var(--primary-color)] pl-2 mx-3">${cat.title}</h2>');

// 2. Full Photo Card (Remove rounded corners, side borders)
const oldFullPhoto = `<article class="bg-white rounded-xl mb-4 overflow-hidden cursor-pointer border border-gray-100 shadow-sm hover:bg-gray-50 transition-colors news-card"`;
const newFullPhoto = `<article class="bg-white mb-2 overflow-hidden cursor-pointer shadow-sm hover:bg-gray-50 transition-colors news-card"`;
content = content.replace(oldFullPhoto, newFullPhoto);

// 3. Small Thumbnail Card
const oldSmallPhoto = `<article class="bg-white p-3 mb-2 flex gap-3 cursor-pointer hover:bg-gray-50 transition-colors news-card"`;
const newSmallPhoto = `<article class="bg-white p-3 mb-2 flex gap-3 cursor-pointer shadow-sm hover:bg-gray-50 transition-colors news-card"`;
content = content.replace(oldSmallPhoto, newSmallPhoto);

// 4. all-news-grid and category-news-grid
content = content.replace('html += `<div id="all-news-grid" class="px-3 py-2 grid grid-cols-1 md:grid-cols-2 gap-4">`;', 'html += `<div id="all-news-grid" class="py-1 grid grid-cols-1 md:grid-cols-2 gap-2 md:gap-4 md:px-3">`;');
content = content.replace('html += `<div id="category-news-grid" class="px-3 py-2 grid grid-cols-1 md:grid-cols-2 gap-4">`;', 'html += `<div id="category-news-grid" class="py-1 grid grid-cols-1 md:grid-cols-2 gap-2 md:gap-4 md:px-3">`;');

// 5. skeleton loader fix
content = content.replace('html += `<div id="home-category-${cat.id}" class="mb-6 px-3">`;', 'html += `<div id="home-category-${cat.id}" class="mb-6">`;');
content = content.replace('html += `<div class="px-3 mt-4">`;', 'html += `<div class="mt-4">`;');
content = content.replace('html += `<h2 class="text-xl font-black text-[#1A1A1A] mb-4 border-l-4 border-[var(--primary-color)] pl-2">ताज़ा ख़बरें</h2>`;', 'html += `<h2 class="text-xl font-black text-[#1A1A1A] mb-4 border-l-4 border-[var(--primary-color)] pl-2 mx-3">ताज़ा ख़बरें</h2>`;');

fs.writeFileSync('src/components/newsFeed.js', content);
console.log('Fixed full width layout');
