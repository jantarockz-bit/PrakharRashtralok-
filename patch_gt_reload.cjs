const fs = require('fs');
let code = fs.readFileSync('src/main.js', 'utf8');

const toggleRegex = /window\.toggleLanguage = function\(\) \{[\s\S]*?\}\;/;
const newToggle = `window.toggleLanguage = function() {
  const isEng = localStorage.getItem('janta_lang') === 'en';
  const newLang = isEng ? 'hi' : 'en';
  localStorage.setItem('janta_lang', newLang);
  
  if (newLang === 'en') {
    document.cookie = "googtrans=/hi/en; path=/";
  } else {
    document.cookie = "googtrans=/hi/hi; path=/";
  }
  
  window.location.reload();
};`;

code = code.replace(toggleRegex, newToggle);

const updateUIRegex = /function updateLanguageUI\(isEng\) \{[\s\S]*?\}\s*\}/;
const newUpdateUI = `function updateLanguageUI(isEng) {
  const thumb = document.getElementById('lang-toggle-thumb');
  const bg = document.getElementById('lang-toggle-bg');
  const icon = document.getElementById('lang-icon');
  const text = document.getElementById('lang-text');
  
  if (isEng) {
    if (thumb) thumb.style.left = 'calc(100% - 1.25rem)';
    if (bg) { bg.classList.remove('bg-gray-300'); bg.classList.add('bg-[#D92C2C]'); }
    if (icon) { icon.classList.add('text-[#D92C2C]'); icon.classList.remove('text-gray-500'); }
    if (text) text.textContent = 'हिंदी समाचार';
  } else {
    if (thumb) thumb.style.left = '0.25rem';
    if (bg) { bg.classList.add('bg-gray-300'); bg.classList.remove('bg-[#D92C2C]'); }
    if (icon) { icon.classList.remove('text-[#D92C2C]'); icon.classList.add('text-gray-500'); }
    if (text) text.textContent = 'English News';
  }
}`;

code = code.replace(updateUIRegex, newUpdateUI);

// Clean up the `setTimeout` trick I added earlier which might interfere
const initRegex = /const isEng = localStorage\.getItem\('janta_lang'\) === 'en';\s*if \(typeof updateLanguageUI !== 'undefined'\) updateLanguageUI\(isEng\);\s*setTimeout\(\(\) => \{[\s\S]*?\}, 1000\);/g;
const newInit = `
    const isEng = localStorage.getItem('janta_lang') === 'en';
    if (typeof updateLanguageUI !== 'undefined') updateLanguageUI(isEng);
`;
code = code.replace(initRegex, newInit.trim());


fs.writeFileSync('src/main.js', code);
console.log('patched toggle to cookie reload');
