const fs = require('fs');

let catContent = fs.readFileSync('src/components/categoryTabs.js', 'utf8');

const newCatContent = `
import { fetchNews } from './newsFeed.js';

export const categoriesList = [
  { name: "टॉप न्यूज़", id: "all", active: true, icon: "fa-solid fa-fire text-red-500" },
  { name: "वाराणसी", id: "varanasi", active: false, icon: "fa-solid fa-map-marker-alt" },
  { name: "उत्तर प्रदेश", id: "up", active: false, icon: "fa-solid fa-map-marked-alt" },
  { name: "राजनीति", id: "politics", active: false, icon: "fa-solid fa-landmark" },
  { name: "देश", id: "desh", active: false, icon: "fa-solid fa-flag" },
  { name: "विदेश", id: "international", active: false, icon: "fa-solid fa-globe" },
  { name: "क्राइम", id: "crime", active: false, icon: "fa-solid fa-shield-alt" },
  { name: "खेल", id: "sports", active: false, icon: "fa-solid fa-futbol" },
  { name: "मनोरंजन", id: "entertainment", active: false, icon: "fa-solid fa-clapperboard" }
];

export function renderCategoryTabs() {
  const tabsHtml = categoriesList.map(cat => \`
    <button data-category="\${cat.id}" class="category-tab \${cat.active ? 'text-[#D92C2C] font-bold text-sm border-b-2 border-[#D92C2C] h-full flex items-center whitespace-nowrap px-4' : 'text-gray-500 font-medium text-sm whitespace-nowrap h-full flex items-center px-4 transition-colors hover:text-gray-900 cursor-pointer'}">
      <i class="\${cat.icon} mr-1.5 \${cat.active && !cat.icon.includes('text-red-500') ? 'text-[#D92C2C]' : ''}"></i> \${cat.name}
    </button>
  \`).join('');
  return \`
    <nav class="bg-white border-b flex overflow-x-auto no-scrollbar h-10 items-center space-x-2 sticky top-14 z-20 shadow-sm" id="category-nav">
      \${tabsHtml}
    </nav>
  \`;
}

export function initCategoryTabs() {
  const tabs = document.querySelectorAll('.category-tab');
  
  tabs.forEach(tab => {
    tab.addEventListener('click', (e) => {
      // 1. Remove active styling from all tabs
      tabs.forEach(t => {
        t.className = 'category-tab text-gray-500 font-medium text-sm whitespace-nowrap h-full flex items-center px-4 transition-colors hover:text-gray-900 cursor-pointer';
        const icon = t.querySelector('i');
        if (icon && !icon.className.includes('text-red-500')) {
          icon.classList.remove('text-[#D92C2C]');
        }
      });
      
      // 2. Apply active styling to clicked tab
      const clickedTab = e.currentTarget;
      clickedTab.className = 'category-tab text-[#D92C2C] font-bold text-sm border-b-2 border-[#D92C2C] h-full flex items-center whitespace-nowrap px-4';
      const activeIcon = clickedTab.querySelector('i');
      if (activeIcon && !activeIcon.className.includes('text-red-500')) {
        activeIcon.classList.add('text-[#D92C2C]');
      }
      
      // Auto-scroll the tab into view
      clickedTab.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
      
      // 3. Fetch news for selected category
      const categoryId = clickedTab.getAttribute('data-category');
      
      // Show loading state optionally (basic UX improvement)
      const feedContainer = document.getElementById('news-feed');
      if (feedContainer) {
        feedContainer.innerHTML = '<div class="p-8 flex justify-center"><div class="w-6 h-6 border-2 border-[#D92C2C] border-t-transparent rounded-full animate-spin"></div></div>';
      }
      
      fetchNews(categoryId);
    });
  });
}

export function initSwipeGestures() {
  const container = document.getElementById('news-feed');
  if (!container) return;
  
  let touchStartX = 0;
  let touchStartY = 0;
  let touchEndX = 0;
  let touchEndY = 0;
  
  container.addEventListener('touchstart', (e) => {
    touchStartX = e.changedTouches[0].screenX;
    touchStartY = e.changedTouches[0].screenY;
  }, { passive: true });
  
  container.addEventListener('touchend', (e) => {
    touchEndX = e.changedTouches[0].screenX;
    touchEndY = e.changedTouches[0].screenY;
    handleSwipe();
  }, { passive: true });
  
  function handleSwipe() {
    const dx = touchEndX - touchStartX;
    const dy = touchEndY - touchStartY;
    
    // Check if it's mostly a horizontal swipe, not vertical scrolling
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) {
      const activeTab = document.querySelector('.category-tab.text-\\\\[\\\\#D92C2C\\\\]');
      if (!activeTab) return;
      
      const currentId = activeTab.getAttribute('data-category');
      const currentIndex = categoriesList.findIndex(c => c.id === currentId);
      if (currentIndex === -1) return;
      
      let nextIndex = currentIndex;
      
      if (dx > 0) {
        // Swiped right -> go to previous category
        if (currentIndex > 0) {
          nextIndex = currentIndex - 1;
        }
      } else {
        // Swiped left -> go to next category
        if (currentIndex < categoriesList.length - 1) {
          nextIndex = currentIndex + 1;
        }
      }
      
      if (nextIndex !== currentIndex) {
        const nextCategoryId = categoriesList[nextIndex].id;
        const targetTab = document.querySelector(\`.category-tab[data-category="\${nextCategoryId}"]\`);
        if (targetTab) {
          targetTab.click();
        }
      }
    }
  }
}
`;

fs.writeFileSync('src/components/categoryTabs.js', newCatContent);
console.log('patched categoryTabs.js');
