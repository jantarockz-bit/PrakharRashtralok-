const fs = require('fs');

let content = fs.readFileSync('src/main.js', 'utf8');

// Update import
content = content.replace(
  "import { renderCategoryTabs, initCategoryTabs } from './components/categoryTabs.js';",
  "import { renderCategoryTabs, initCategoryTabs, initSwipeGestures } from './components/categoryTabs.js';"
);

// Add initSwipeGestures()
if (!content.includes('initSwipeGestures();')) {
  content = content.replace(
    "initCategoryTabs();",
    "initCategoryTabs();\n  initSwipeGestures();"
  );
}

fs.writeFileSync('src/main.js', content);
console.log('patched main.js');
