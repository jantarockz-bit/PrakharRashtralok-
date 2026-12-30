const fs = require('fs');
let code = fs.readFileSync('src/main.js', 'utf8');

const langLogic = `
window.toggleLanguage = function() {
  const isEng = localStorage.getItem('janta_lang') === 'en';
  const newLang = isEng ? 'hi' : 'en';
  localStorage.setItem('janta_lang', newLang);
  updateLanguageUI(newLang === 'en');
  // Refresh the page to apply new language
  window.location.reload(true);
};

function updateLanguageUI(isEng) {
  const thumb = document.getElementById('lang-toggle-thumb');
  const bg = document.getElementById('lang-toggle-bg');
  const icon = document.getElementById('lang-icon');
  
  if (isEng) {
    if (thumb) thumb.style.left = 'calc(100% - 1.25rem)';
    if (bg) { bg.classList.remove('bg-gray-300'); bg.classList.add('bg-[#D92C2C]'); }
    if (icon) { icon.classList.add('text-[#D92C2C]'); icon.classList.remove('text-gray-500'); }
  } else {
    if (thumb) thumb.style.left = '0.25rem';
    if (bg) { bg.classList.add('bg-gray-300'); bg.classList.remove('bg-[#D92C2C]'); }
    if (icon) { icon.classList.remove('text-[#D92C2C]'); icon.classList.add('text-gray-500'); }
  }
}
`;

if (!code.includes('window.toggleLanguage =')) {
  // inject just before document.addEventListener('DOMContentLoaded'
  code = code.replace("document.addEventListener('DOMContentLoaded', async () => {", langLogic + "\ndocument.addEventListener('DOMContentLoaded', async () => {");
}

// And in DOMContentLoaded we need to initialize language toggle UI
const initLangStr = `
  setTimeout(() => {
    const isEng = localStorage.getItem('janta_lang') === 'en';
    if(window.updateLanguageUI) window.updateLanguageUI(isEng);
  }, 100);
`;
code = code.replace("const isDark = localStorage.getItem('janta_dark_mode') === 'true';", "const isDark = localStorage.getItem('janta_dark_mode') === 'true';\n" + initLangStr);


fs.writeFileSync('src/main.js', code);
console.log("Patched main.js with language toggle");
