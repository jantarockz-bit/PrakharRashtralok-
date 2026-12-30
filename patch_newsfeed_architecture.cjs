const fs = require('fs');

let content = fs.readFileSync('src/components/newsFeed.js', 'utf8');

// 1. Change maxResults=10 to maxResults=15
content = content.replace(/maxResults=10/g, 'maxResults=15');

// 2. Add fetchAndRenderHomepageCategories function before renderNews
const fetchCategoriesFunc = `
async function fetchAndRenderHomepageCategories() {
  const categories = [
    { id: 'top-news', label: 'Top News', title: 'Top News' },
    { id: 'varanasi', label: 'वाराणसी', title: 'वाराणसी' },
    { id: 'up', label: 'उत्तर प्रदेश', title: 'उत्तर प्रदेश' },
    { id: 'politics', label: 'राजनीति', title: 'राजनीति' },
    { id: 'national', label: 'देश', title: 'देश' },
    { id: 'international', label: 'विदेश', title: 'विदेश' },
    { id: 'crime', label: 'क्राइम', title: 'क्राइम' },
    { id: 'sports', label: 'खेल', title: 'खेल' },
    { id: 'entertainment', label: 'मनोरंजन', title: 'मनोरंजन' }
  ];

  const blogId = '6351350463559293883';
  const apiKey = 'AIzaSyD_XhhiS_6FSOzsf4LORU5kY04weXR5WG8';

  for (const cat of categories) {
    const container = document.getElementById('home-category-' + cat.id);
    if (!container) continue;

    try {
      const url = \`https://www.googleapis.com/blogger/v3/blogs/\${blogId}/posts?labels=\${encodeURIComponent(cat.label)}&key=\${apiKey}&fetchImages=true&maxResults=5\`;
      const response = await fetch(url);
      const data = await response.json();
      
      if (data.items && data.items.length > 0) {
        const posts = data.items.map(post => {
           let thumbnailUrl = 'https://images.unsplash.com/photo-1585829365295-ab7cd400c167?auto=format&fit=crop&w=800&q=80';
           if (post.images && post.images.length > 0) {
              thumbnailUrl = optimizeImageUrl(post.images[0].url);
           } else {
              const imgRegex = /<img[^>]+src="([^">]+)"/i;
              const match = post.content.match(imgRegex);
              if (match && match[1]) thumbnailUrl = optimizeImageUrl(match[1]);
           }
           
           return {
              id: post.id,
              title: post.title,
              thumbnail: thumbnailUrl,
              labels: post.labels || [],
              updated: post.updated || post.published,
              realViews: post.views ? Number(post.views) : 0,
              htmlContent: optimizeContent(post.content)
           };
        });

        // Add to globalNewsData so they can be opened
        posts.forEach(p => {
          if (!globalNewsData.find(g => g.id === p.id)) {
            globalNewsData.push(p);
          }
        });
        
        // Fetch views from Firebase
        if (window.rtdb) {
          const promises = posts.map(p => 
            new Promise(resolve => {
              window.rtdb.ref('articleViews/' + p.id + '/realViews').once('value')
                .then(snap => { p.realViews = snap.val() || 0; resolve(); })
                .catch(() => { p.realViews = 0; resolve(); });
            })
          );
          await Promise.all(promises);
        }

        // Render HTML
        let html = \`<div class="mb-6 px-3">\`;
        html += \`<h2 class="text-xl font-black text-[#1A1A1A] mb-4 border-l-4 border-[var(--primary-color)] pl-2">\${cat.title}</h2>\`;
        html += \`<div class="flex flex-col">\`;
        if (posts[0]) html += window.renderFullPhotoCardRef(posts[0]);
        if (posts.length > 1) {
          html += \`<div class="grid grid-cols-1 md:grid-cols-2 gap-4 mt-2">\`;
          for(let i=1; i<posts.length; i++) {
            html += window.renderSmallThumbnailCardRef(posts[i]);
          }
          html += \`</div>\`;
        }
        html += \`</div></div>\`;
        container.innerHTML = html;
      } else {
        container.innerHTML = \`<div class="mb-6 px-3"><h2 class="text-xl font-black text-[#1A1A1A] mb-4 border-l-4 border-[var(--primary-color)] pl-2">\${cat.title}</h2><div class="p-4 text-center text-gray-500 bg-white rounded-xl border border-gray-200">इस केटेगरी में अभी कोई ताज़ा खबर नहीं है।</div></div>\`;
      }
    } catch (e) {
      console.warn("Error fetching category", cat.label, e);
      container.innerHTML = '';
    }
  }
}

export function renderNews(data) {
`;

content = content.replace("export function renderNews(data) {", fetchCategoriesFunc);

// 3. Update renderNews isAllCategory logic
const isAllCategoryLogicStart = `  if (isAllCategory && !isSearch) {`;
const isAllCategoryLogicEnd = `  } else {
    // If inside a specific category tab or search, list them using responsive grid`;

// Extract everything between isAllCategoryLogicStart and isAllCategoryLogicEnd and replace it
const regex = new RegExp("if \\(isAllCategory && !isSearch\\) \\{[\\s\\S]*?\\} else \\{");

const newIsAllCategoryLogic = `  // Expose render functions globally for the async category fetcher
  window.renderFullPhotoCardRef = renderFullPhotoCard;
  window.renderSmallThumbnailCardRef = renderSmallThumbnailCard;

  if (isAllCategory && !isSearch) {
    // Check if we are rendering for the first time (not load more)
    const isFirstLoad = !document.getElementById('home-categories-container');
    
    if (isFirstLoad) {
      html += \`<div id="home-categories-container">\`;
      
      const categories = [
        { id: 'top-news' }, { id: 'varanasi' }, { id: 'up' }, 
        { id: 'politics' }, { id: 'national' }, { id: 'international' }, 
        { id: 'crime' }, { id: 'sports' }, { id: 'entertainment' }
      ];
      
      categories.forEach(cat => {
        // Skeleton loader for each category section
        html += \`<div id="home-category-\${cat.id}" class="mb-6 px-3">\`;
        html += \`<div class="h-6 w-32 bg-gray-200 rounded animate-pulse mb-4"></div>\`;
        html += \`<div class="h-48 w-full bg-gray-200 rounded-lg animate-pulse mb-3"></div>\`;
        html += \`</div>\`;
      });
      
      html += \`</div>\`;
      
      // Start fetching categories asynchronously
      setTimeout(fetchAndRenderHomepageCategories, 100);
    } else {
      // Preserve existing categories container HTML
      const existingContainer = document.getElementById('home-categories-container');
      if (existingContainer) {
        html += \`<div id="home-categories-container">\${existingContainer.innerHTML}</div>\`;
      }
    }

    // All News (Latest News) Feed at the bottom
    html += \`<div class="px-3 mt-4">\`;
    if (isFirstLoad) {
      html += \`<h2 class="text-xl font-black text-[#1A1A1A] mb-4 border-l-4 border-[var(--primary-color)] pl-2">ताज़ा ख़बरें (All News)</h2>\`;
    }
    html += \`</div>\`;
    
    html += \`<div class="px-3 py-2 grid grid-cols-1 md:grid-cols-2 gap-4">\`;
    html += data.map((item, index) => {
      if (index % 5 === 0) {
        return \`<div class="md:col-span-2">\${renderFullPhotoCard(item)}</div>\`;
      }
      return renderSmallThumbnailCard(item);
    }).join('');
    html += \`</div>\`;

  } else {`;

content = content.replace(regex, newIsAllCategoryLogic);

fs.writeFileSync('src/components/newsFeed.js', content);
console.log('patched newsFeed architecture');
