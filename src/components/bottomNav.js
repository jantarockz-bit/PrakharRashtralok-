export function renderBottomNav() {
  return `
    <nav class="fixed bottom-0 left-0 right-0 max-w-5xl mx-auto bg-white border-t shadow-[0_-2px_10px_rgba(0,0,0,0.05)] h-16 flex items-center justify-around px-2 z-50 pb-safe">
      <button data-tab="Home" class="bottom-tab flex flex-col items-center space-y-1 text-[#D92C2C] cursor-pointer">
        <i class="fa-solid fa-house text-xl"></i>
        <span class="text-[10px] font-bold">होम</span>
      </button>
      <button data-tab="Video" class="bottom-tab flex flex-col items-center space-y-1 text-gray-400 hover:text-gray-900 transition-colors cursor-pointer">
        <i class="fa-regular fa-circle-play text-xl"></i>
        <span class="text-[10px] font-medium">वीडियो</span>
      </button>
      <button data-tab="EPaper" class="bottom-tab flex flex-col items-center space-y-1 text-gray-400 hover:text-gray-900 transition-colors cursor-pointer">
        <i class="fa-regular fa-newspaper text-xl"></i>
        <span class="text-[10px] font-medium">अख़बार</span>
      </button>
      
    </nav>
  `;
}

export function initBottomNav() {
  const tabs = document.querySelectorAll('.bottom-tab');
  const homeView = document.getElementById('home-view');
  const videoView = document.getElementById('video-view');
  const epaperView = document.getElementById('epaper-view');
  const profilePopup = document.getElementById('profile-popup');
  
  tabs.forEach(tab => {
    tab.addEventListener('click', (e) => {
      const clickedTab = e.currentTarget;
      const tabName = clickedTab.getAttribute('data-tab');
      

      
      // 1. Remove active styling from all tabs
      tabs.forEach(t => {
        t.className = 'bottom-tab flex flex-col items-center space-y-1 text-gray-400 hover:text-gray-900 transition-colors cursor-pointer';
        const span = t.querySelector('span');
        if (span) span.className = 'text-[10px] font-medium';
        const icon = t.querySelector('i');
        if (icon) {
          if (icon.classList.contains('fa-house')) {
            // house has no regular in free FA, stay solid
          } else {
            icon.classList.remove('fa-solid');
            icon.classList.add('fa-regular');
          }
        }
      });
      
      // 2. Apply active styling to clicked tab
      clickedTab.className = 'bottom-tab flex flex-col items-center space-y-1 text-[#D92C2C] cursor-pointer';
      const activeSpan = clickedTab.querySelector('span');
      if (activeSpan) activeSpan.className = 'text-[10px] font-bold';
      const activeIcon = clickedTab.querySelector('i');
      if (activeIcon) {
        if (!activeIcon.classList.contains('fa-house')) {
          activeIcon.classList.remove('fa-regular');
          activeIcon.classList.add('fa-solid');
        }
      }
      
      // 3. Switch Views
      if (tabName === 'Home') {
        const tabs = document.getElementById('category-tabs');
        if (tabs && tabs.innerHTML.includes('सेव की गई ख़बरें')) {
            if (window.fetchCategoryFeed) {
                window.fetchCategoryFeed('all');
            }
        }
        homeView.classList.remove('hidden');
        homeView.classList.add('block');
        videoView.classList.add('hidden');
        videoView.classList.remove('block');
        epaperView.classList.add('hidden');
        epaperView.classList.remove('block');
      } else if (tabName === 'Video') {
        homeView.classList.add('hidden');
        homeView.classList.remove('block');
        videoView.classList.remove('hidden');
        videoView.classList.add('block');
        epaperView.classList.add('hidden');
        epaperView.classList.remove('block');
      } else if (tabName === 'EPaper') {
        homeView.classList.add('hidden');
        homeView.classList.remove('block');
        videoView.classList.add('hidden');
        videoView.classList.remove('block');
        epaperView.classList.remove('hidden');
        epaperView.classList.add('block');
      }
      
      // 4. Log active view
      console.log(`Switched to ${tabName} View`);
    });
  });
}
