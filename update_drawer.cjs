const fs = require('fs');
let code = fs.readFileSync('src/components/sideDrawer.js', 'utf8');

const newItems = `
        <li><a href="#" class="flex items-center gap-3 py-3 px-4 transition-all duration-200 active:scale-95 active:opacity-80 active:bg-gray-100 text-[#1A1A1A] font-medium rounded-lg hover:bg-gray-50 transition-colors cursor-pointer" style="-webkit-tap-highlight-color: transparent;" onclick="window.closeDrawer(); window.openSavedArticles(); return false;"><i class="fa-solid fa-bookmark text-[#D92C2C] w-5 text-center"></i>सेव की गई ख़बरें</a></li>
        <li><a href="#" class="flex items-center justify-between py-3 px-4 transition-all duration-200 active:scale-95 active:opacity-80 active:bg-gray-100 text-[#1A1A1A] font-medium rounded-lg hover:bg-gray-50 transition-colors cursor-pointer" style="-webkit-tap-highlight-color: transparent;" onclick="window.toggleDarkMode(); return false;"><div class="flex items-center gap-3"><i class="fa-solid fa-moon text-gray-500 w-5 text-center" id="dark-mode-icon"></i>डार्क मोड</div><div class="w-10 h-5 bg-gray-300 rounded-full relative"><div id="dark-mode-thumb" class="w-4 h-4 bg-white rounded-full absolute top-0.5 left-1 transition-all"></div></div></a></li>
`;

code = code.replace('        <li><a href="#" class="flex items-center gap-3 py-3 px-4 transition-all duration-200 active:scale-95 active:opacity-80 active:bg-gray-100 text-[#1A1A1A] font-medium rounded-lg hover:bg-gray-50 transition-colors cursor-pointer" style="-webkit-tap-highlight-color: transparent;" onclick="window.closeDrawer(); window.openAboutUs(); return false;"><i class="fa-solid fa-circle-info text-gray-400 w-5 text-center"></i>About Us</a></li>', newItems + '        <li><a href="#" class="flex items-center gap-3 py-3 px-4 transition-all duration-200 active:scale-95 active:opacity-80 active:bg-gray-100 text-[#1A1A1A] font-medium rounded-lg hover:bg-gray-50 transition-colors cursor-pointer" style="-webkit-tap-highlight-color: transparent;" onclick="window.closeDrawer(); window.openAboutUs(); return false;"><i class="fa-solid fa-circle-info text-gray-400 w-5 text-center"></i>About Us</a></li>');

// Add dark mode toggle logic
const appendCode = `

window.toggleDarkMode = function() {
  const html = document.documentElement;
  html.classList.toggle('dark');
  const isDark = html.classList.contains('dark');
  localStorage.setItem('janta_dark_mode', isDark);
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
  const isDark = localStorage.getItem('janta_dark_mode') === 'true';
  if (isDark) {
    document.documentElement.classList.add('dark');
  }
  // Let UI initialize first
  setTimeout(() => updateDarkModeUI(isDark), 100);
});
`;

fs.writeFileSync('src/components/sideDrawer.js', code + appendCode);
