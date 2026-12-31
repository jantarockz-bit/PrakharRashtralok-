import { renderHeader, initHeader } from './components/header.js';
import { renderCategoryTabs, initCategoryTabs, initSwipeGestures } from './components/categoryTabs.js';
import { fetchNews, fetchSpecificArticle } from './components/newsFeed.js';
import { renderBottomNav, initBottomNav } from './components/bottomNav.js';
import { renderVideoSection } from './components/videoSection.jsx';
import { renderEPaperSection } from './components/epaperSection.jsx';
import { renderProfilePopup, initProfilePopup } from './components/profilePopup.js';
import { renderSideDrawer, initSideDrawer } from './components/sideDrawer.js';
import { openArticle } from './components/articleView.js';
import { openAboutUs, closeAboutUs, openContactUs, openPrivacyPolicy } from './components/aboutView.js';
import { initInstallAppPrompt } from './components/InstallAppPrompt.jsx';






document.addEventListener('DOMContentLoaded', async () => {
  // OS Detection for theming
  const userAgent = window.navigator.userAgent || window.navigator.vendor || window.opera;
  let os = 'android';
  if (/iPad|iPhone|iPod/.test(userAgent) && !window.MSStream) {
    os = 'ios';
  } else if (/Mac/.test(userAgent) && 'ontouchend' in document) {
    os = 'ios';
  }
  document.body.classList.add(os === 'ios' ? 'theme-ios' : 'theme-md3');

  // Global Event Listener for YouTube Facades
  document.addEventListener('click', (e) => {
    const facade = e.target.closest('.youtube-facade');
    if (facade) {
      const videoId = facade.getAttribute('data-videoid');
      if (videoId) {
        facade.innerHTML = `<iframe class="w-full h-full" src="https://www.youtube.com/embed/${videoId}?autoplay=1" frameborder="0" allow="autoplay; encrypted-media" allowfullscreen></iframe>`;
      }
    }
  });

  const isPWA = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone;

  document.getElementById('app-header').innerHTML = renderHeader();
  initHeader();

  // Render tabs HTML
  document.getElementById('category-tabs').innerHTML = renderCategoryTabs();
  // Initialize tab interactions (must be called after HTML is injected)
  initCategoryTabs();
  initSwipeGestures();

  // Render video section HTML
  document.getElementById('video-view').innerHTML = renderVideoSection();

  // Render epaper section HTML
  document.getElementById('epaper-view').innerHTML = renderEPaperSection();

  // Render profile popup HTML
  document.getElementById('profile-popup').innerHTML = renderProfilePopup();
  initProfilePopup();
  
  // Render side drawer HTML
  document.getElementById('side-drawer').innerHTML = renderSideDrawer();
  initSideDrawer();

  // Initialize bottom nav
  document.getElementById('bottom-nav').innerHTML = renderBottomNav();
  initBottomNav();
  
  // Initialize install app prompt
  initInstallAppPrompt();
  
  // Handle direct link to a specific article
  const urlParams = new URLSearchParams(window.location.search);
  const postId = urlParams.get('postId');
  const pageParam = urlParams.get('page');
  
  if (postId) {
    // Optionally fetch news in the background so it's ready when back is pressed
    fetchNews('all');
    
    // Fetch and open the specific article
    const specificArticle = await fetchSpecificArticle(postId);
    if (specificArticle) {
      openArticle(specificArticle);
    }
  } else if (pageParam === 'about') {
    fetchNews('all');
    openAboutUs();
  } else if (pageParam === 'contact') {
    fetchNews('all');
    openContactUs();
  } else if (pageParam === 'privacy') {
    fetchNews('all');
    openPrivacyPolicy();
  } else {
    // Load initial news feed ('all' category)
    fetchNews('all');
  }
  
  // Handle popstate for back button
  window.addEventListener('popstate', async (event) => {
    const params = new URLSearchParams(window.location.search);
    const id = params.get('postId');
    const p = params.get('page');
    
    if (id) {
      const article = await fetchSpecificArticle(id);
      if (article) openArticle(article);
    } else if (p === 'about') {
      openAboutUs();
    } else if (p === 'contact') {
      openContactUs();
    } else if (p === 'privacy') {
      openPrivacyPolicy();
    } else {
      // Close article if no postId in URL
      if (window.ttsState && window.ttsState.synth) {
        window.ttsState.synth.cancel();
        window.ttsState.isPlaying = false;
      }
      const container = document.getElementById('article-view');
      if (container && !container.classList.contains('hidden')) {
        container.innerHTML = '';
        container.classList.add('hidden');
        document.body.classList.remove('overflow-hidden');
      }
      const aboutContainer = document.getElementById('about-view');
      if (aboutContainer && !aboutContainer.classList.contains('hidden')) {
        if (window.closeAboutUs) window.closeAboutUs();
      }
    }
  });

  // Pull-to-refresh logic
  let touchStartY = 0;
  let isRefreshing = false;
  const ptrIndicator = document.createElement('div');
  ptrIndicator.id = 'ptr-indicator';
  ptrIndicator.className = 'fixed top-14 left-0 right-0 flex justify-center z-[20] pointer-events-none transition-transform duration-300';
  ptrIndicator.style.transform = 'translateY(-100px)';
  ptrIndicator.innerHTML = '<div class="bg-white rounded-full shadow-md p-2 mt-2"><svg class="animate-spin h-6 w-6 text-[#D92C2C]" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg></div>';
  document.body.appendChild(ptrIndicator);

  window.addEventListener('touchstart', (e) => {
    if (window.scrollY === 0 && !isRefreshing) {
      touchStartY = e.touches[0].clientY;
    }
  }, { passive: true });

  window.addEventListener('touchmove', (e) => {
    if (window.scrollY === 0 && touchStartY > 0 && !isRefreshing) {
      const currentY = e.touches[0].clientY;
      const dy = currentY - touchStartY;
      if (dy > 60) {
        ptrIndicator.style.transform = 'translateY(16px)';
      }
    }
  }, { passive: true });

  window.addEventListener('touchend', async (e) => {
    if (window.scrollY === 0 && touchStartY > 0 && !isRefreshing) {
      const touchEndY = e.changedTouches[0].clientY;
      if (touchEndY - touchStartY > 80) {
        isRefreshing = true;
        ptrIndicator.style.transform = 'translateY(16px)';
        
        try {
          // Trigger refresh for current category (or active Barabanki subcategory)
          const activeTab = document.querySelector('.category-tab.text-\\[\\#D92C2C\\]');
          let category = activeTab ? activeTab.getAttribute('data-category') : 'all';
          if (category === 'barabanki') {
            const activeSub = document.querySelector('.barabanki-subtab.bg-\\[\\#D92C2C\\]');
            if (activeSub) {
              category = activeSub.getAttribute('data-subcategory') || 'barabanki';
            }
          }
          await fetchNews(category, false);
        } finally {
          ptrIndicator.style.transform = 'translateY(-100px)';
          setTimeout(() => { isRefreshing = false; }, 300);
        }
      } else {
        ptrIndicator.style.transform = 'translateY(-100px)';
      }
    }
    touchStartY = 0;
  });

});

window.fetchCategoryFeed = function(category) { 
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
  if (window.syncBarabankiSubtabs) {
    window.syncBarabankiSubtabs(category);
  }
  fetchNews(category); 
};

window.openSavedArticles = function() {
  const feed = document.getElementById('news-feed');
  const tabs = document.getElementById('category-tabs');
  if (tabs) tabs.innerHTML = '<div class="px-4 py-3 border-b border-gray-200 bg-white"><h2 class="text-xl font-bold text-[#D92C2C]">सेव की गई ख़बरें</h2></div>';
  
  let saved = []; try { saved = JSON.parse(localStorage.getItem('janta_bookmarks') || '[]'); } catch(e) {}
  
  if (saved.length === 0) {
    feed.innerHTML = '<div class="p-8 text-center text-gray-500 font-medium">आपने अभी तक कोई ख़बर सेव नहीं की है।</div>';
    return;
  }
  
  // Render similar to renderNews
  const html = saved.map(item => `
    <article class="bg-white p-3 mb-2 flex gap-3 cursor-pointer hover:bg-gray-50 transition-colors news-card" onclick="window.openArticle('${item.id}')">
      <div class="flex-1 min-w-0 flex flex-col justify-between">
        <h4 class="text-[#1A1A1A] font-bold text-sm leading-snug mb-1 line-clamp-3">
          ${item.title}
        </h4>
        <div class="flex justify-between items-center mt-2">
           <span class="text-[11px] text-gray-500 font-medium">${new Date(item.savedAt).toLocaleDateString('hi-IN')}</span>
           <button onclick="window.toggleBookmark(event, '${item.id}', '${encodeURIComponent(item.title)}', '${item.thumbnail}'); window.openSavedArticles();" class="text-[#D92C2C] text-xs font-bold p-1">हटाएं</button>
        </div>
      </div>
      ${item.thumbnail ? `<div class="w-24 h-24 bg-gray-200 rounded-lg flex-shrink-0 flex items-center justify-center overflow-hidden"><img src="${item.thumbnail}" alt="Thumbnail" class="w-full h-full object-cover" /></div>` : ''}
    </article>
  `).join('');
  
  feed.innerHTML = html;
};
window.renderSavedArticles = function() {
  const tabs = document.getElementById('category-tabs');
  if (tabs && tabs.innerHTML.includes('सेव की गई ख़बरें')) {
    window.openSavedArticles();
  }
};

window.openProfile = function() {
  const popup = document.getElementById('profile-popup');
  if (popup) {
    popup.classList.remove('hidden');
  }
};
