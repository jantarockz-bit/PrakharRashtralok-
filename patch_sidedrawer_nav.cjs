const fs = require('fs');
let code = fs.readFileSync('src/components/sideDrawer.js', 'utf8');

const regex = /if \(!scrolled\) \{\s*\/\/[^\n]*\n\s*if \(categoryId === 'all'\) \{\s*if \(allTab\) allTab\.click\(\);\s*window\.scrollTo\(\{top: 0, behavior: 'smooth'\}\);\s*\} else \{/;

const replacement = `if (!scrolled) {
      if (categoryId === 'all') {
        if (allTab) {
          allTab.click();
        } else if (window.fetchCategoryFeed) {
          window.fetchCategoryFeed('all');
        }
        window.scrollTo({top: 0, behavior: 'smooth'});
      } else {`;

code = code.replace(regex, replacement);
fs.writeFileSync('src/components/sideDrawer.js', code);
console.log('patched sideDrawer navigateCategory');
