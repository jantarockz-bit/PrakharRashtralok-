const fs = require('fs');
let code = fs.readFileSync('src/main.js', 'utf8');

// 1. Update window.fetchCategoryFeed
const fetchCatRegex = /window\.fetchCategoryFeed = function\(category\) \{ fetchNews\(category\); \};/;
const fetchCatReplacement = `window.fetchCategoryFeed = function(category) { 
  const tabs = document.getElementById('category-tabs');
  if (tabs && tabs.innerHTML.includes('सेव की गई ख़बरें')) {
     tabs.innerHTML = renderCategoryTabs();
     initCategoryTabs();
     const tabButtons = tabs.querySelectorAll('.category-tab');
     tabButtons.forEach(t => {
       if (t.getAttribute('data-category') === category) {
         t.className = 'category-tab text-[#D92C2C] font-bold text-sm border-b-2 border-[#D92C2C] h-full flex items-center whitespace-nowrap px-4';
         const icon = t.querySelector('i');
         if (icon && !icon.className.includes('text-red-500')) icon.classList.add('text-[#D92C2C]');
       } else {
         t.className = 'category-tab text-gray-500 font-medium text-sm whitespace-nowrap h-full flex items-center px-4 transition-colors hover:text-gray-900 cursor-pointer';
         const icon = t.querySelector('i');
         if (icon && !icon.className.includes('text-red-500')) icon.classList.remove('text-[#D92C2C]');
       }
     });
  }
  fetchNews(category); 
};`;

code = code.replace(fetchCatRegex, fetchCatReplacement);

// 2. Update window.renderSavedArticles
const renderSavedRegex = /window\.renderSavedArticles = window\.openSavedArticles;/;
const renderSavedReplacement = `window.renderSavedArticles = function() {
  const tabs = document.getElementById('category-tabs');
  if (tabs && tabs.innerHTML.includes('सेव की गई ख़बरें')) {
    window.openSavedArticles();
  }
};`;

code = code.replace(renderSavedRegex, renderSavedReplacement);

fs.writeFileSync('src/main.js', code);
console.log('patched main.js for saved articles logic');
