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
  code = code.replace("document.addEventListener('DOMContentLoaded', async () => {", "document.addEventListener('DOMContentLoaded', async () => {" + initBlock);
  fs.writeFileSync('src/main.js', code);
  console.log('Patched main.js with Language Init');
}
