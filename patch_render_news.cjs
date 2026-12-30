const fs = require('fs');

let content = fs.readFileSync('src/components/newsFeed.js', 'utf8');

// Update fetchNews calls
content = content.replace(/renderNews\(globalNewsData\);/g, (match, offset, string) => {
  // we need to be careful. The ones in cached data don't have newPosts.
  return match;
});

// We can just use a simpler replacement
content = content.replace(
  `      globalNewsData = [...globalNewsData, ...newPosts];\n      renderNews(globalNewsData);`,
  `      const oldLength = globalNewsData.length;
      globalNewsData = [...globalNewsData, ...newPosts];
      renderNews(globalNewsData, true, newPosts, oldLength);`
);

// Update renderNews definition
content = content.replace(`export function renderNews(data) {`, `export function renderNews(data, isAppend = false, newPosts = [], oldLength = 0) {`);

// Update logic inside renderNews to handle append
const isAllCategoryLogicStart = `  // Expose render functions globally for the async category fetcher`;
const endOfRenderNews = `  if (scrollObserver) {`;

// regex to capture the whole rendering block
const regex = /  \/\/ Expose render functions globally[\s\S]*?(?=  if \(scrollObserver\))/;

const newLogic = `  // Expose render functions globally for the async category fetcher
  window.renderFullPhotoCardRef = renderFullPhotoCard;
  window.renderSmallThumbnailCardRef = renderSmallThumbnailCard;

  const getGridHtml = (items, startIndex = 0) => {
    return items.map((item, i) => {
      const index = startIndex + i;
      if (index % 5 === 0) {
        return \`<div class="md:col-span-2">\${renderFullPhotoCard(item)}</div>\`;
      }
      return renderSmallThumbnailCard(item);
    }).join('');
  };

  if (isAppend) {
    // Append to existing grid
    let gridContainer = document.querySelector(isAllCategory && !isSearch ? '#all-news-grid' : '#category-news-grid');
    if (gridContainer) {
      gridContainer.insertAdjacentHTML('beforeend', getGridHtml(newPosts, oldLength));
    }
  } else {
    // Initial Render
    if (isAllCategory && !isSearch) {
      html += \`<div id="home-categories-container">\`;
      const categories = [
        { id: 'top-news' }, { id: 'varanasi' }, { id: 'up' }, 
        { id: 'politics' }, { id: 'national' }, { id: 'international' }, 
        { id: 'crime' }, { id: 'sports' }, { id: 'entertainment' }
      ];
      categories.forEach(cat => {
        html += \`<div id="home-category-\${cat.id}" class="mb-6 px-3">\`;
        html += \`<div class="h-6 w-32 bg-gray-200 rounded animate-pulse mb-4"></div>\`;
        html += \`<div class="h-48 w-full bg-gray-200 rounded-lg animate-pulse mb-3"></div>\`;
        html += \`</div>\`;
      });
      html += \`</div>\`;
      
      setTimeout(fetchAndRenderHomepageCategories, 100);

      // All News (Latest News) Feed at the bottom
      html += \`<div class="px-3 mt-4">\`;
      html += \`<h2 class="text-xl font-black text-[#1A1A1A] mb-4 border-l-4 border-[var(--primary-color)] pl-2">ताज़ा ख़बरें (All News)</h2>\`;
      html += \`</div>\`;
      
      html += \`<div id="all-news-grid" class="px-3 py-2 grid grid-cols-1 md:grid-cols-2 gap-4">\`;
      html += getGridHtml(data);
      html += \`</div>\`;
    } else {
      // Category / Search layout
      html += \`<div id="category-news-grid" class="px-3 py-2 grid grid-cols-1 md:grid-cols-2 gap-4">\`;
      html += getGridHtml(data);
      html += \`</div>\`;
    }

    container.innerHTML = html;
    container.style.animation = 'none';
    container.offsetHeight; // trigger reflow
    container.style.animation = 'fadeIn 0.4s ease-out';
  }
  
`;

content = content.replace(regex, newLogic);

fs.writeFileSync('src/components/newsFeed.js', content);
console.log('patched append logic');
