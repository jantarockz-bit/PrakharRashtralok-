const fs = require('fs');
let code = fs.readFileSync('src/components/header.js', 'utf8');

const oldHeaderStr = `
      <div id="header-default" class="w-full flex items-center justify-between transition-opacity duration-300">
        <button id="menu-btn" aria-label="Menu" class="text-gray-800 p-1 cursor-pointer">
          <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="4" x2="20" y1="12" y2="12"/><line x1="4" x2="20" y1="6" y2="6"/><line x1="4" x2="20" y1="18" y2="18"/></svg>
        </button>
        <h1 class="text-[#D92C2C] font-black text-xl tracking-tighter uppercase">Janta Rockz</h1>
        <div class="flex items-center gap-1">
          <button id="refresh-btn" aria-label="Refresh" class="text-gray-800 hover:text-[#D92C2C] hover:rotate-180 transition-all duration-500 p-1 cursor-pointer">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/></svg>
          </button>
          <button id="search-btn" aria-label="Search" class="text-gray-800 p-1 cursor-pointer">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
          </button>
        </div>
      </div>
`.trim();

const newHeaderStr = `
      <div id="header-default" class="w-full flex items-center justify-between transition-opacity duration-300">
        <div class="flex items-center gap-2">
          <button id="menu-btn" aria-label="Menu" class="text-gray-800 p-1 cursor-pointer">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="4" x2="20" y1="12" y2="12"/><line x1="4" x2="20" y1="6" y2="6"/><line x1="4" x2="20" y1="18" y2="18"/></svg>
          </button>
          <h1 class="text-[#D92C2C] font-black text-xl tracking-tighter uppercase pl-1">Janta Rockz</h1>
        </div>
        <div class="flex items-center gap-3">
          <button id="search-btn" aria-label="Search" class="text-gray-800 p-1 cursor-pointer">
            <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
          </button>
          <button id="profile-btn" aria-label="Profile" onclick="window.openProfile()" class="text-gray-800 cursor-pointer overflow-hidden rounded-full w-8 h-8 bg-gray-100 border border-gray-200 flex items-center justify-center transition-transform active:scale-95 hover:shadow-sm">
            <svg id="header-profile-placeholder" class="w-5 h-5 text-gray-500" fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z"></path></svg>
            <div id="header-profile-initials" class="hidden w-full h-full text-white font-bold text-sm flex items-center justify-center" style="background-color: var(--primary-color);"></div>
            <img id="header-profile-img" class="w-full h-full object-cover hidden" alt="Profile" />
          </button>
        </div>
      </div>
`.trim();

// Try replacing
if (code.includes('id="refresh-btn"')) {
   // regex replace the old block
   // We can just use string replace if it matches exactly, or a smart regex
   const regex = /<div id="header-default" class="w-full flex items-center justify-between transition-opacity duration-300">[\s\S]*?<\/div>\s*<!-- Search Input Container -->/;
   code = code.replace(regex, newHeaderStr + '\n      <!-- Search Input Container -->');
}

// Now we need to remove refreshBtn logic and add auth observer in initHeader if possible.
code = code.replace(/const refreshBtn = document\.getElementById\('refresh-btn'\);\s*/, '');
code = code.replace(/if \(refreshBtn\) \{[\s\S]*?\}\s*if \(searchBtn/, 'if (searchBtn');

// Add firebase auth to initHeader to listen for profile photo changes
const importAuthStr = "import { auth } from '../firebase.js';\nimport { onAuthStateChanged } from 'firebase/auth';\n";
if (!code.includes("import { auth }")) {
   code = importAuthStr + code;
}

const authListenerStr = `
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
`;

// Insert before the end of initHeader
const initHeaderCloseIdx = code.lastIndexOf('}');
code = code.substring(0, initHeaderCloseIdx) + authListenerStr + '\n}';

fs.writeFileSync('src/components/header.js', code);
console.log('Header patched');
