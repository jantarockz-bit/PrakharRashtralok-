const fs = require('fs');
let code = fs.readFileSync('src/components/bottomNav.js', 'utf8');

const regex = /if \(tabName === 'Home'\) \{/;
const replacement = `if (tabName === 'Home') {
        const tabs = document.getElementById('category-tabs');
        if (tabs && tabs.innerHTML.includes('सेव की गई ख़बरें')) {
            if (window.fetchCategoryFeed) {
                window.fetchCategoryFeed('all');
            }
        }`;

code = code.replace(regex, replacement);
fs.writeFileSync('src/components/bottomNav.js', code);
console.log('patched bottomNav');
