const fs = require('fs');
let code = fs.readFileSync('src/main.js', 'utf8');

const toggleRegex = /window\.toggleLanguage\s*=\s*function\(\)\s*\{[\s\S]*?\};/;
const newToggle = `window.toggleLanguage = function() {
  const isEng = localStorage.getItem('janta_lang') === 'en';
  const newLang = isEng ? 'hi' : 'en';
  localStorage.setItem('janta_lang', newLang);
  updateLanguageUI(newLang === 'en');
  
  // Trigger Google Translate
  const select = document.querySelector('.goog-te-combo');
  if (select) {
    select.value = newLang; // Set to 'en' or 'hi'
    select.dispatchEvent(new Event('change'));
  }
};`;

code = code.replace(toggleRegex, newToggle);

// Also need to initialize the translation based on localStorage on load
const initRegex = /const isEng = localStorage\.getItem\('janta_lang'\) === 'en';\s*if \(typeof updateLanguageUI !== 'undefined'\) updateLanguageUI\(isEng\);/g;
const newInit = `
    const isEng = localStorage.getItem('janta_lang') === 'en';
    if (typeof updateLanguageUI !== 'undefined') updateLanguageUI(isEng);
    setTimeout(() => {
      const select = document.querySelector('.goog-te-combo');
      if (select && isEng) {
        select.value = 'en';
        select.dispatchEvent(new Event('change'));
      }
    }, 1000);
`;
code = code.replace(initRegex, newInit.trim());

fs.writeFileSync('src/main.js', code);
console.log('patched main.js');
