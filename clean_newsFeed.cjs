const fs = require('fs');

let code = fs.readFileSync('src/components/newsFeed.js', 'utf8');

// We just need one logic for adding translate param
// Remove our duplicate translate logic:
const translateAppend = `
    if (localStorage.getItem('janta_lang') === 'en') {
      url += (url.includes('?') ? '&' : '?') + 'translate=en';
    }
`;
code = code.replace(translateAppend, "");
code = code.replace(translateAppend, ""); // do it multiple times if needed
code = code.replace(translateAppend, "");

fs.writeFileSync('src/components/newsFeed.js', code);
console.log("cleaned newsFeed.js");
