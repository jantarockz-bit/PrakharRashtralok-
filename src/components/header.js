import { auth } from '../firebase.js';
import { onAuthStateChanged } from 'firebase/auth';
import { openDrawer } from './sideDrawer.js';
import { searchNews } from './newsFeed.js';

export function renderHeader() {
  return `
    <header class="bg-white sticky top-0 z-30 shadow-md px-4 h-14 flex items-center justify-between relative overflow-hidden">
      <!-- Default Header -->
      <div id="header-default" class="w-full flex items-center justify-between transition-opacity duration-300">
        <div class="flex items-center gap-2 min-w-0">
          <button id="menu-btn" aria-label="Menu" class="text-gray-800 p-1 cursor-pointer shrink-0">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="4" x2="20" y1="12" y2="12"/><line x1="4" x2="20" y1="6" y2="6"/><line x1="4" x2="20" y1="18" y2="18"/></svg>
          </button>
          <a href="/" aria-label="प्रखर राष्ट्रलोक" class="flex items-center pl-1 shrink-0">
            <img src="/assets/aistudio/1798543043046_0d120cca.jpg" alt="प्रखर राष्ट्रलोक" class="h-8 sm:h-9 w-auto max-w-[180px] sm:max-w-[220px] object-contain brand-logo-img fade-in-content" />
          </a>
        </div>
        <div class="flex items-center gap-3">
          <button id="search-btn" aria-label="Search" class="text-gray-800 p-1 cursor-pointer">
            <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
          </button>
          <button id="profile-btn" aria-label="Profile" onclick="window.openProfile()" class="hidden text-gray-800 cursor-pointer overflow-hidden rounded-full w-8 h-8 bg-gray-100 border border-gray-200 flex items-center justify-center transition-transform active:scale-95 hover:shadow-sm">
            <svg id="header-profile-placeholder" class="w-5 h-5 text-gray-500" fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z"></path></svg>
            <div id="header-profile-initials" class="hidden w-full h-full text-white font-bold text-sm flex items-center justify-center" style="background-color: var(--primary-color);"></div>
            <img id="header-profile-img" class="w-full h-full object-cover hidden" alt="Profile" />
          </button>
        </div>
      </div>
      <!-- Search Input Container -->
      <div id="header-search" class="absolute inset-0 px-4 bg-white flex items-center hidden transition-opacity duration-300">
        <button id="close-search-btn" aria-label="Close Search" class="text-gray-800 p-1 mr-2 cursor-pointer">
          <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="19" y1="12" x2="5" y2="12"></line><polyline points="12 19 5 12 12 5"></polyline></svg>
        </button>
        <input type="text" id="search-input" placeholder="Search news..." class="w-full bg-gray-100 rounded-full px-4 py-2 text-sm outline-none text-[#1A1A1A] placeholder-gray-500 border border-transparent focus:border-gray-300" />
      </div>
    </header>
  `;
}

export function initHeader() {
  const menuBtn = document.getElementById('menu-btn');
  const searchBtn = document.getElementById('search-btn');
  const closeSearchBtn = document.getElementById('close-search-btn');
  const headerDefault = document.getElementById('header-default');
  const headerSearch = document.getElementById('header-search');
  const searchInput = document.getElementById('search-input');

  if (menuBtn) {
    menuBtn.addEventListener('click', openDrawer);
  }
  
  if (searchBtn && closeSearchBtn && headerDefault && headerSearch) {
    searchBtn.addEventListener('click', () => {
      headerDefault.classList.add('hidden');
      headerSearch.classList.remove('hidden');
      searchInput.focus();
    });

    closeSearchBtn.addEventListener('click', () => {
      headerSearch.classList.add('hidden');
      headerDefault.classList.remove('hidden');
      searchInput.value = '';
      searchNews(''); // Reset search
    });
  }

  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      searchNews(e.target.value);
    });
  }

  const profileImg = document.getElementById('header-profile-img');
  const profileInitials = document.getElementById('header-profile-initials');
  const profilePlaceholder = document.getElementById('header-profile-placeholder');
  
  if (auth && typeof onAuthStateChanged === 'function') {
    onAuthStateChanged(auth, (user) => {
      if (user) {
        profilePlaceholder.classList.add('hidden');
        if (user.photoURL) {
          profileImg.src = user.photoURL;
          profileImg.classList.remove('hidden');
          profileInitials.classList.add('hidden');
        } else {
          profileImg.classList.add('hidden');
          profileInitials.classList.remove('hidden');
          profileInitials.textContent = user.displayName ? user.displayName.charAt(0).toUpperCase() : 'U';
        }
      } else {
        profileImg.classList.add('hidden');
        profileInitials.classList.add('hidden');
        profilePlaceholder.classList.remove('hidden');
      }
    });
  }

}