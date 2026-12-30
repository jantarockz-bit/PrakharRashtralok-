const fs = require('fs');

let code = fs.readFileSync('src/components/sideDrawer.js', 'utf8');

const englishLangToggle = `
        <li><a href="#" class="flex items-center justify-between py-3 px-4 transition-all duration-200 active:scale-95 active:opacity-80 active:bg-gray-100 text-[#1A1A1A] font-medium rounded-lg hover:bg-gray-50 transition-colors cursor-pointer" style="-webkit-tap-highlight-color: transparent;" onclick="window.toggleLanguage(); return false;"><div class="flex items-center gap-3"><i class="fa-solid fa-language text-gray-500 w-5 text-center" id="lang-icon"></i>English News</div><div class="w-10 h-5 bg-gray-300 rounded-full relative" id="lang-toggle-bg"><div id="lang-toggle-thumb" class="w-4 h-4 bg-white rounded-full absolute top-0.5 left-1 transition-all"></div></div></a></li>
`;

code = code.replace(/<div id="dark-mode-thumb".*?<\/a><\/li>/, '$&\n' + englishLangToggle);

fs.writeFileSync('src/components/sideDrawer.js', code);
console.log('patched sideDrawer');
