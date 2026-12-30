const fs = require('fs');
let code = fs.readFileSync('src/main.js', 'utf8');

const initBlock = `
  // Init Language UI
  try {
    const isEng = localStorage.getItem('janta_lang') === 'en';
    if (typeof updateLanguageUI !== 'undefined') updateLanguageUI(isEng);
  } catch(e) {}
`;

if (!code.includes("updateLanguageUI(isEng)")) {
  // We need to make sure updateLanguageUI is called on start
  const domLoadedRegex = /document\.addEventListener\('DOMContentLoaded',\s*(?:async\s*)?\(\)\s*=>\s*\{/;
  code = code.replace(domLoadedRegex, "document.addEventListener('DOMContentLoaded', async () => {\n" + initBlock);
  fs.writeFileSync('src/main.js', code);
  console.log('Patched main.js with Language Init');
} else {
  console.log('Language Init already present');
}
