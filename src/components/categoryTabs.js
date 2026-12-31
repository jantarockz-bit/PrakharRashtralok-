import { fetchNews } from './newsFeed.js';
import { BARABANKI_SUBCATEGORIES, isBarabankiSubcategory } from '../utils/categoryLabels.js';

export const categoriesList = [
  { name: "टॉप न्यूज़", id: "all", active: true, icon: "fa-solid fa-fire text-red-500" },
  { name: "बाराबंकी", id: "barabanki", active: false, icon: "fa-solid fa-map-marker-alt" },
  { name: "उत्तर प्रदेश", id: "up", active: false, icon: "fa-solid fa-map-marked-alt" },
  { name: "राजनीति", id: "politics", active: false, icon: "fa-solid fa-landmark" },
  { name: "देश", id: "desh", active: false, icon: "fa-solid fa-flag" },
  { name: "विदेश", id: "international", active: false, icon: "fa-solid fa-globe" },
  { name: "क्राइम", id: "crime", active: false, icon: "fa-solid fa-shield-alt" },
  { name: "खेल", id: "sports", active: false, icon: "fa-solid fa-futbol" },
  { name: "मनोरंजन", id: "entertainment", active: false, icon: "fa-solid fa-clapperboard" }
];

let lastMainCategoryId = 'all';
let lastSubCategoryId = 'barabanki';

function setSlideDirectionForMain(nextId) {
  const prevIdx = categoriesList.findIndex((c) => c.id === lastMainCategoryId);
  const nextIdx = categoriesList.findIndex((c) => c.id === nextId);
  if (prevIdx !== -1 && nextIdx !== -1 && prevIdx !== nextIdx) {
    window.__categorySlideDirection = nextIdx > prevIdx ? 'right' : 'left';
  }
  lastMainCategoryId = nextId;
  if (nextId === 'barabanki') {
    lastSubCategoryId = 'barabanki';
  }
}

function setSlideDirectionForSub(nextSubId) {
  const subOrder = BARABANKI_SUBCATEGORIES.map((s) => (s.id === 'all' ? 'barabanki' : s.id));
  const prevIdx = subOrder.indexOf(lastSubCategoryId);
  const nextIdx = subOrder.indexOf(nextSubId);
  if (prevIdx !== -1 && nextIdx !== -1 && prevIdx !== nextIdx) {
    window.__categorySlideDirection = nextIdx > prevIdx ? 'right' : 'left';
  } else {
    window.__categorySlideDirection = 'right';
  }
  lastMainCategoryId = 'barabanki';
  lastSubCategoryId = nextSubId;
}

function setSubtabActiveState(activeSubId = 'barabanki') {
  const subtabs = document.querySelectorAll('.barabanki-subtab');
  subtabs.forEach((btn) => {
    const subId = btn.getAttribute('data-subcategory');
    const isActive = subId === activeSubId;
    btn.className = isActive
      ? 'barabanki-subtab bg-[#D92C2C] text-white font-bold text-xs px-3 py-1 rounded-lg whitespace-nowrap flex items-center gap-1.5 shadow-xs cursor-pointer transition-all duration-200'
      : 'barabanki-subtab bg-gray-100 text-[#1A1A1A] border border-gray-200 font-medium text-xs px-3 py-1 rounded-lg whitespace-nowrap flex items-center gap-1.5 hover:bg-gray-200 cursor-pointer transition-all duration-200';
  });
}

export function syncBarabankiSubtabs(categoryId) {
  const subNav = document.getElementById('barabanki-subtabs');
  if (!subNav) return;

  if (categoryId === 'barabanki' || isBarabankiSubcategory(categoryId)) {
    subNav.classList.remove('hidden');
    setSubtabActiveState(categoryId === 'barabanki' ? 'barabanki' : categoryId);
  } else {
    subNav.classList.add('hidden');
    setSubtabActiveState('barabanki');
  }
}

export function renderCategoryTabs() {
  const tabsHtml = categoriesList.map(cat => `
    <button data-category="${cat.id}" class="category-tab rounded-none ${cat.active ? 'text-[#D92C2C] font-bold text-sm border-b-2 border-[#D92C2C] h-full flex items-center whitespace-nowrap px-4 transition-all duration-200' : 'text-gray-500 font-medium text-sm whitespace-nowrap h-full flex items-center px-4 transition-all duration-200 hover:text-gray-900 cursor-pointer'}">
      <i class="${cat.icon} mr-1.5 ${cat.active && !cat.icon.includes('text-red-500') ? 'text-[#D92C2C]' : ''}"></i> ${cat.name}
    </button>
  `).join('');

  const subtabsHtml = BARABANKI_SUBCATEGORIES.map(sub => {
    const targetId = sub.id === 'all' ? 'barabanki' : sub.id;
    const isActive = targetId === 'barabanki';
    return `
      <button data-subcategory="${targetId}" class="barabanki-subtab ${isActive ? 'bg-[#D92C2C] text-white font-bold text-xs px-3 py-1 rounded-lg whitespace-nowrap flex items-center gap-1.5 shadow-xs cursor-pointer transition-all duration-200' : 'bg-gray-100 text-[#1A1A1A] border border-gray-200 font-medium text-xs px-3 py-1 rounded-lg whitespace-nowrap flex items-center gap-1.5 hover:bg-gray-200 cursor-pointer transition-all duration-200'}">
        <i class="${sub.icon} text-[11px]"></i> ${sub.name}
      </button>
    `;
  }).join('');

  return `
    <div class="sticky top-14 z-20 bg-white shadow-sm">
      <nav class="bg-white border-b flex overflow-x-auto no-scrollbar h-10 items-center space-x-2" id="category-nav">
        ${tabsHtml}
      </nav>
      <div id="barabanki-subtabs" class="hidden bg-white border-b border-gray-200 flex overflow-x-auto no-scrollbar items-center gap-2 px-3 py-2">
        ${subtabsHtml}
      </div>
    </div>
  `;
}

function setMainTabActiveState(targetCategoryId) {
  const tabs = document.querySelectorAll('.category-tab');
  tabs.forEach(t => {
    const isTarget = t.getAttribute('data-category') === targetCategoryId;
    t.className = isTarget
      ? 'category-tab rounded-none text-[#D92C2C] font-bold text-sm border-b-2 border-[#D92C2C] h-full flex items-center whitespace-nowrap px-4 transition-all duration-200'
      : 'category-tab rounded-none text-gray-500 font-medium text-sm whitespace-nowrap h-full flex items-center px-4 transition-all duration-200 hover:text-gray-900 cursor-pointer';
    const icon = t.querySelector('i');
    if (icon && !icon.className.includes('text-red-500')) {
      if (isTarget) {
        icon.classList.add('text-[#D92C2C]');
      } else {
        icon.classList.remove('text-[#D92C2C]');
      }
    }
    if (isTarget) {
      t.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
    }
  });
}

export function initCategoryTabs() {
  const tabs = document.querySelectorAll('.category-tab');
  
  tabs.forEach(tab => {
    tab.addEventListener('click', (e) => {
      const clickedTab = e.currentTarget;
      const categoryId = clickedTab.getAttribute('data-category');
      setSlideDirectionForMain(categoryId);
      setMainTabActiveState(categoryId);
      syncBarabankiSubtabs(categoryId);
      fetchNews(categoryId);
    });
  });

  const subtabs = document.querySelectorAll('.barabanki-subtab');
  subtabs.forEach(subtab => {
    subtab.addEventListener('click', (e) => {
      const clickedSub = e.currentTarget;
      const subCategoryId = clickedSub.getAttribute('data-subcategory');
      setSlideDirectionForSub(subCategoryId);
      setSubtabActiveState(subCategoryId);
      clickedSub.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
      fetchNews(subCategoryId);
    });
  });

  window.syncBarabankiSubtabs = syncBarabankiSubtabs;
  window.selectBarabankiSubcategory = (subCategoryId = 'barabanki') => {
    setSlideDirectionForSub(subCategoryId);
    setMainTabActiveState('barabanki');
    syncBarabankiSubtabs(subCategoryId);

    const activeSubBtn = document.querySelector(`.barabanki-subtab[data-subcategory="${subCategoryId}"]`);
    if (activeSubBtn) {
      activeSubBtn.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
    }

    window.scrollTo({ top: 0, behavior: 'smooth' });
    fetchNews(subCategoryId);
  };
}

export function initSwipeGestures() {
  const container = document.getElementById('news-feed');
  if (!container) return;
  
  let touchStartX = 0;
  let touchStartY = 0;
  let touchEndX = 0;
  let touchEndY = 0;
  let isHorizontalDrag = false;
  
  container.addEventListener('touchstart', (e) => {
    touchStartX = e.changedTouches[0].screenX;
    touchStartY = e.changedTouches[0].screenY;
    isHorizontalDrag = false;
  }, { passive: true });

  container.addEventListener('touchmove', (e) => {
    const currentX = e.changedTouches[0].screenX;
    const currentY = e.changedTouches[0].screenY;
    const dx = currentX - touchStartX;
    const dy = currentY - touchStartY;

    if (!isHorizontalDrag && Math.abs(dx) > 16 && Math.abs(dx) > Math.abs(dy) * 1.4) {
      isHorizontalDrag = true;
    }

    if (isHorizontalDrag) {
      const dampedDx = Math.max(-75, Math.min(75, dx * 0.35));
      container.style.transition = 'none';
      container.style.transform = `translate3d(${dampedDx}px, 0, 0)`;
    }
  }, { passive: true });
  
  container.addEventListener('touchend', (e) => {
    touchEndX = e.changedTouches[0].screenX;
    touchEndY = e.changedTouches[0].screenY;
    if (isHorizontalDrag) {
      container.style.transition = 'transform 0.24s cubic-bezier(0.22, 1, 0.36, 1)';
      container.style.transform = 'translate3d(0, 0, 0)';
      setTimeout(() => {
        container.style.transition = '';
        container.style.transform = '';
      }, 250);
    }
    handleSwipe();
    isHorizontalDrag = false;
  }, { passive: true });
  
  function handleSwipe() {
    const dx = touchEndX - touchStartX;
    const dy = touchEndY - touchStartY;
    
    // Check if it's mostly a horizontal swipe, not vertical scrolling
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) {
      const activeTab = document.querySelector('.category-tab.text-\\[\\#D92C2C\\]');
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
        const targetTab = document.querySelector(`.category-tab[data-category="${nextCategoryId}"]`);
        if (targetTab) {
          targetTab.click();
        }
      }
    }
  }
}
