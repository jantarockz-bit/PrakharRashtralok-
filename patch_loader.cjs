const fs = require('fs');
let code = fs.readFileSync('src/components/newsFeed.js', 'utf8');

// Replace spinner with Skeleton Shimmer for infinite scroll
const oldLoader = `'<svg class="animate-spin h-6 w-6 text-[#D92C2C]" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>'`;
const newLoader = `renderNewsSkeleton('list')`;

// Wait, the loader needs to be responsive. renderNewsSkeleton returns HTML string.
code = code.replace(oldLoader, newLoader);

// Update class for loader container to avoid centering the skeleton too much
code = code.replace(/loader\.className = 'p-6 flex justify-center items-center pb-12';/g, "loader.className = 'w-full pb-12';");

fs.writeFileSync('src/components/newsFeed.js', code);
console.log('patched loader');
