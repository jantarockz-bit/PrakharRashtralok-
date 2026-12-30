const fs = require('fs');
let code = fs.readFileSync('src/main.js', 'utf8');

const saveCode = `
window.openSavedArticles = function() {
  const feed = document.getElementById('news-feed');
  const tabs = document.getElementById('category-tabs');
  if (tabs) tabs.innerHTML = '<div class="px-4 py-3 border-b border-gray-200 bg-white"><h2 class="text-xl font-bold text-[#D92C2C]">सेव की गई ख़बरें</h2></div>';
  
  const saved = JSON.parse(localStorage.getItem('janta_bookmarks') || '[]');
  
  if (saved.length === 0) {
    feed.innerHTML = '<div class="p-8 text-center text-gray-500 font-medium">आपने अभी तक कोई ख़बर सेव नहीं की है।</div>';
    return;
  }
  
  // Render similar to renderNews
  const html = saved.map(item => \`
    <article class="bg-white p-3 mb-2 flex gap-3 cursor-pointer hover:bg-gray-50 transition-colors news-card" onclick="window.openArticle('\${item.id}')">
      <div class="flex-1 min-w-0 flex flex-col justify-between">
        <h4 class="text-[#1A1A1A] font-bold text-sm leading-snug mb-1 line-clamp-3">
          \${item.title}
        </h4>
        <div class="flex justify-between items-center mt-2">
           <span class="text-[11px] text-gray-500 font-medium">\${new Date(item.savedAt).toLocaleDateString('hi-IN')}</span>
           <button onclick="window.toggleBookmark(event, '\${item.id}', '\${encodeURIComponent(item.title)}', '\${item.thumbnail}'); window.openSavedArticles();" class="text-[#D92C2C] text-xs font-bold p-1">हटाएं</button>
        </div>
      </div>
      \${item.thumbnail ? \`<div class="w-24 h-24 bg-gray-200 rounded-lg flex-shrink-0 flex items-center justify-center overflow-hidden"><img src="\${item.thumbnail}" alt="Thumbnail" class="w-full h-full object-cover" /></div>\` : ''}
    </article>
  \`).join('');
  
  feed.innerHTML = html;
};
window.renderSavedArticles = window.openSavedArticles;
`;

fs.writeFileSync('src/main.js', code + saveCode);
