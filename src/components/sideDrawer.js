import { auth } from '../firebase.js';
import { onAuthStateChanged } from 'firebase/auth';
import { escapeHtml } from '../utils/sanitize.js';

export function renderSideDrawer() {
  return `
    <div class="flex items-center justify-between p-4 border-b border-gray-100">
      <img src="/assets/aistudio/1798543043046_0d120cca.jpg" alt="प्रखर राष्ट्रलोक" class="h-8 w-auto max-w-[190px] object-contain brand-logo-img" />
      <button id="close-drawer" aria-label="Close Menu" class="text-gray-500 hover:text-gray-800 p-1 cursor-pointer">
        <svg class="w-6 h-6" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12"></path></svg>
      </button>
    </div>
    <div class="flex-1 overflow-y-auto py-2">
      <ul class="space-y-1 px-3">
        <li>
          <a href="#" class="flex items-center gap-3 py-3 px-4 transition-all duration-200 active:scale-95 active:opacity-80 active:bg-gray-100 text-[#1A1A1A] font-medium rounded-lg hover:bg-gray-50 cursor-pointer" style="-webkit-tap-highlight-color: transparent;" onclick="window.navigateCategory('all', 'Top News'); return false;">
            <i class="fa-solid fa-fire text-red-500 w-5 text-center text-lg"></i>
            टॉप न्यूज़
          </a>
        </li>
        <li>
          <a href="#" class="flex items-center gap-3 py-3 px-4 transition-all duration-200 active:scale-95 active:opacity-80 active:bg-gray-100 text-[#1A1A1A] font-medium rounded-lg hover:bg-gray-50 cursor-pointer" style="-webkit-tap-highlight-color: transparent;" onclick="window.navigateCategory('barabanki', 'बाराबंकी'); return false;">
            <i class="fa-solid fa-map-marker-alt text-[#D92C2C] w-5 text-center text-lg"></i>
            बाराबंकी
          </a>
        </li>
        <li>
          <a href="#" class="flex items-center gap-3 py-3 px-4 transition-all duration-200 active:scale-95 active:opacity-80 active:bg-gray-100 text-[#1A1A1A] font-medium rounded-lg hover:bg-gray-50 cursor-pointer" style="-webkit-tap-highlight-color: transparent;" onclick="window.navigateCategory('up', 'उत्तर प्रदेश'); return false;">
            <i class="fa-solid fa-map-marked-alt text-blue-500 w-5 text-center text-lg"></i>
            उत्तर प्रदेश
          </a>
        </li>
        <li>
          <a href="#" class="flex items-center gap-3 py-3 px-4 transition-all duration-200 active:scale-95 active:opacity-80 active:bg-gray-100 text-[#1A1A1A] font-medium rounded-lg hover:bg-gray-50 cursor-pointer" style="-webkit-tap-highlight-color: transparent;" onclick="window.navigateCategory('politics', 'राजनीति'); return false;">
            <i class="fa-solid fa-landmark text-gray-700 w-5 text-center text-lg"></i>
            राजनीति
          </a>
        </li>
        <li>
          <a href="#" class="flex items-center gap-3 py-3 px-4 transition-all duration-200 active:scale-95 active:opacity-80 active:bg-gray-100 text-[#1A1A1A] font-medium rounded-lg hover:bg-gray-50 cursor-pointer" style="-webkit-tap-highlight-color: transparent;" onclick="window.navigateCategory('desh', 'देश'); return false;">
            <i class="fa-solid fa-flag text-orange-500 w-5 text-center text-lg"></i>
            देश
          </a>
        </li>
        <li>
          <a href="#" class="flex items-center gap-3 py-3 px-4 transition-all duration-200 active:scale-95 active:opacity-80 active:bg-gray-100 text-[#1A1A1A] font-medium rounded-lg hover:bg-gray-50 cursor-pointer" style="-webkit-tap-highlight-color: transparent;" onclick="window.navigateCategory('international', 'विदेश'); return false;">
            <i class="fa-solid fa-globe text-blue-600 w-5 text-center text-lg"></i>
            विदेश
          </a>
        </li>
        <li>
          <a href="#" class="flex items-center gap-3 py-3 px-4 transition-all duration-200 active:scale-95 active:opacity-80 active:bg-gray-100 text-[#1A1A1A] font-medium rounded-lg hover:bg-gray-50 cursor-pointer" style="-webkit-tap-highlight-color: transparent;" onclick="window.navigateCategory('crime', 'क्राइम'); return false;">
            <i class="fa-solid fa-shield-alt text-yellow-600 w-5 text-center text-lg"></i>
            क्राइम
          </a>
        </li>
        <li>
          <a href="#" class="flex items-center gap-3 py-3 px-4 transition-all duration-200 active:scale-95 active:opacity-80 active:bg-gray-100 text-[#1A1A1A] font-medium rounded-lg hover:bg-gray-50 cursor-pointer" style="-webkit-tap-highlight-color: transparent;" onclick="window.navigateCategory('sports', 'खेल'); return false;">
            <i class="fa-solid fa-futbol text-green-600 w-5 text-center text-lg"></i>
            खेल
          </a>
        </li>
        <li>
          <a href="#" class="flex items-center gap-3 py-3 px-4 transition-all duration-200 active:scale-95 active:opacity-80 active:bg-gray-100 text-[#1A1A1A] font-medium rounded-lg hover:bg-gray-50 cursor-pointer" style="-webkit-tap-highlight-color: transparent;" onclick="window.navigateCategory('entertainment', 'मनोरंजन'); return false;">
            <i class="fa-solid fa-clapperboard text-purple-600 w-5 text-center text-lg"></i>
            मनोरंजन
          </a>
        </li>
      </ul>
      
      <hr class="my-2 border-gray-100">
      
      <ul class="space-y-1 px-3">

        <li><a href="#" class="flex items-center gap-3 py-3 px-4 transition-all duration-200 active:scale-95 active:opacity-80 active:bg-gray-100 text-[#1A1A1A] font-medium rounded-lg hover:bg-gray-50 transition-colors cursor-pointer" style="-webkit-tap-highlight-color: transparent;" onclick="window.closeDrawer(); window.openSavedArticles(); return false;"><i class="fa-solid fa-bookmark text-[#D92C2C] w-5 text-center"></i>सेव की गई ख़बरें</a></li>
        
        <li><a href="join.html" class="flex items-center gap-3 py-3 px-4 transition-all duration-200 active:scale-95 active:opacity-80 active:bg-gray-100 text-[#1A1A1A] font-medium rounded-lg hover:bg-gray-50 transition-colors cursor-pointer" style="-webkit-tap-highlight-color: transparent;"><i class="fa-solid fa-briefcase text-gray-400 w-5 text-center"></i>Work With Us</a></li>

        <li><a href="#" class="flex items-center justify-between py-3 px-4 transition-all duration-200 active:scale-95 active:opacity-80 active:bg-gray-100 text-[#1A1A1A] font-medium rounded-lg hover:bg-gray-50 transition-colors cursor-pointer" style="-webkit-tap-highlight-color: transparent;" onclick="window.toggleDarkMode(); return false;"><div class="flex items-center gap-3"><i class="fa-solid fa-moon text-gray-500 w-5 text-center" id="dark-mode-icon"></i>डार्क मोड</div><div class="w-10 h-5 bg-gray-300 rounded-full relative"><div id="dark-mode-thumb" class="w-4 h-4 bg-white rounded-full absolute top-0.5 left-1 transition-all"></div></div></a></li>


        <li><a href="#" class="flex items-center gap-3 py-3 px-4 transition-all duration-200 active:scale-95 active:opacity-80 active:bg-gray-100 text-[#1A1A1A] font-medium rounded-lg hover:bg-gray-50 transition-colors cursor-pointer" style="-webkit-tap-highlight-color: transparent;" onclick="window.closeDrawer(); window.openAboutUs(); return false;"><i class="fa-solid fa-circle-info text-gray-400 w-5 text-center"></i>About Us</a></li>
        <li><a href="#" class="flex items-center gap-3 py-3 px-4 transition-all duration-200 active:scale-95 active:opacity-80 active:bg-gray-100 text-[#1A1A1A] font-medium rounded-lg hover:bg-gray-50 transition-colors cursor-pointer" style="-webkit-tap-highlight-color: transparent;" onclick="window.closeDrawer(); window.openContactUs(); return false;"><i class="fa-solid fa-envelope text-gray-400 w-5 text-center"></i>Contact</a></li>
        <li><a href="#" class="flex items-center gap-3 py-3 px-4 transition-all duration-200 active:scale-95 active:opacity-80 active:bg-gray-100 text-[#1A1A1A] font-medium rounded-lg hover:bg-gray-50 transition-colors cursor-pointer" style="-webkit-tap-highlight-color: transparent;" onclick="window.closeDrawer(); window.openPrivacyPolicy(); return false;"><i class="fa-solid fa-shield-halved text-gray-400 w-5 text-center"></i>Privacy Policy</a></li>
      
        <li><a href="#" class="flex items-center gap-3 py-3 px-4 text-[#1A1A1A] font-medium rounded-lg transition-all duration-200 active:scale-95 active:opacity-80 active:bg-gray-100 hover:bg-gray-50 cursor-pointer" style="-webkit-tap-highlight-color: transparent;" onclick="window.closeDrawer(); window.shareApp(); return false;"><i class="fa-solid fa-share-nodes text-gray-400 w-5 text-center"></i>Share App</a></li>
      </ul>
    </div>
    <div id="drawer-user-info" class="hidden p-4 border-t border-gray-100 text-center text-xs font-medium text-gray-500">
      Loading...
    </div>
  `;
}

export function openDrawer() {
  const drawer = document.getElementById('side-drawer');
  const overlay = document.getElementById('side-drawer-overlay');
  
  if (drawer && overlay) {
    overlay.classList.remove('hidden');
    drawer.classList.remove('-translate-x-full');
  }
}

export function closeDrawer() {
  const drawer = document.getElementById('side-drawer');
  const overlay = document.getElementById('side-drawer-overlay');
  
  if (drawer && overlay) {
    overlay.classList.add('hidden');
    drawer.classList.add('-translate-x-full');
  }
}

export function initSideDrawer() {
  const overlay = document.getElementById('side-drawer-overlay');
  const closeBtn = document.getElementById('close-drawer');
  
  if (overlay) {
    overlay.addEventListener('click', closeDrawer);
  }
  
  if (closeBtn) {
    closeBtn.addEventListener('click', closeDrawer);
  }

  if (auth) {
    onAuthStateChanged(auth, (user) => {
      const userInfoDiv = document.getElementById('drawer-user-info');
      if (userInfoDiv) {
        if (user) {
          userInfoDiv.innerHTML = `Welcome, <span class="text-[#D92C2C] font-bold">${escapeHtml(user.displayName || user.email || 'User')}</span>`;
        } else {
          userInfoDiv.innerHTML = 'Not signed in';
        }
      }
    });
  }
  
  // Make closeDrawer globally available for onclick handlers in the HTML string
  window.closeDrawer = closeDrawer;
  
  
  
  
  window.navigateCategory = function(categoryId, headingLabel) {
    window.closeDrawer();
    
    // First, try to scroll to the heading if we are on the 'all' tab feed
    let scrolled = false;
    const allTab = document.querySelector('button[data-tab="all"]') || document.querySelector('button[data-category="all"]');
    const isAllTabActive = allTab && allTab.className.includes('text-[#D92C2C]');
    
    if (isAllTabActive && headingLabel) {
      const headings = Array.from(document.querySelectorAll('h2.category-heading, h2'));
      const targetHeading = headings.find(h => 
        h.innerText.trim().toLowerCase() === headingLabel.toLowerCase() || 
        h.innerText.includes(headingLabel)
      );
      
      if (targetHeading) {
        const headerOffset = 100;
        const elementPosition = targetHeading.getBoundingClientRect().top;
        const offsetPosition = elementPosition + window.scrollY - headerOffset;
        window.scrollTo({
           top: offsetPosition,
           behavior: 'smooth'
        });
        scrolled = true;
      }
    }
    
    if (!scrolled) {
      if (categoryId === 'all') {
        if (allTab) {
          allTab.click();
        } else if (window.fetchCategoryFeed) {
          window.fetchCategoryFeed('all');
        }
        window.scrollTo({top: 0, behavior: 'smooth'});
      } else {
        const tab = document.querySelector(`button[data-category="${categoryId}"]`);
        if (tab) {
          tab.click();
          window.scrollTo({top: 0, behavior: 'smooth'});
        } else {
          // Remove active from all tabs
          const tabs = document.querySelectorAll('.category-tab');
          tabs.forEach(t => {
            t.className = 'category-tab text-gray-500 font-medium text-sm whitespace-nowrap h-full flex items-center px-4 transition-colors hover:text-gray-900 cursor-pointer';
            const icon = t.querySelector('i');
            if (icon && !icon.className.includes('text-red-500')) {
              icon.classList.remove('text-[#D92C2C]');
            }
          });
          window.scrollTo({top: 0, behavior: 'smooth'});
          if (window.fetchCategoryFeed) {
            window.fetchCategoryFeed(categoryId);
          }
        }
      }
    }
  };


  window.shareApp = function() {
    const shareData = {
      title: 'प्रखर राष्ट्रलोक हिन्दी दैनिक अखबार',
      text: 'ताज़ा खबरों के लिए प्रखर राष्ट्रलोक ऐप देखें!',
      url: window.location.origin
    };
    if (navigator.share) {
      navigator.share(shareData).catch((err) => console.log('Error sharing', err));
    } else {
      navigator.clipboard.writeText(shareData.url).then(() => {
        alert('App link copied to clipboard!');
      });
    }
  };
  
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      const drawer = document.getElementById('side-drawer');
      if (drawer && !drawer.classList.contains('-translate-x-full')) {
        closeDrawer();
      }
    }
  });

    window.switchToVideos = function() {
    const videoTabBtn = document.querySelector('button[data-tab="Video"]');
    if (videoTabBtn) {
      videoTabBtn.click();
    }
  };
}


window.toggleDarkMode = function() {
  const html = document.documentElement;
  html.classList.toggle('dark');
  const isDark = html.classList.contains('dark');
  try { try { try { localStorage.setItem('janta_dark_mode', isDark); } catch(e) {} } catch(e) {} } catch(e) {}
  updateDarkModeUI(isDark);
};

function updateDarkModeUI(isDark) {
  const thumb = document.getElementById('dark-mode-thumb');
  const thumbBg = thumb ? thumb.parentElement : null;
  const icon = document.getElementById('dark-mode-icon');
  
  if (isDark) {
    if (thumb) thumb.style.left = 'calc(100% - 1.25rem)';
    if (thumbBg) thumbBg.classList.replace('bg-gray-300', 'bg-[#D92C2C]');
    if (icon) {
      icon.classList.remove('fa-moon', 'text-gray-500');
      icon.classList.add('fa-sun', 'text-yellow-400');
    }
  } else {
    if (thumb) thumb.style.left = '0.25rem';
    if (thumbBg) thumbBg.classList.replace('bg-[#D92C2C]', 'bg-gray-300');
    if (icon) {
      icon.classList.remove('fa-sun', 'text-yellow-400');
      icon.classList.add('fa-moon', 'text-gray-500');
    }
  }
}

// Initial setup
document.addEventListener('DOMContentLoaded', () => {
  let isDark = false; try { isDark = localStorage.getItem('janta_dark_mode') === 'true'; } catch(e) {}
  if (isDark) {
    document.documentElement.classList.add('dark');
  }
  // Let UI initialize first
  setTimeout(() => updateDarkModeUI(isDark), 100);
});
