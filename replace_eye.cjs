const fs = require('fs');

const eyeSVG16 = `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#D92C2C" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" class="inline-block"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>`;
const eyeSVG14 = `<svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" class="inline-block"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg>`;

// 1. Replace in newsFeed.js
let nf = fs.readFileSync('src/components/newsFeed.js', 'utf8');
nf = nf.replace(/<span style="color:red; font-size:1\.1em; line-height:1;">👁<\/span>/g, eyeSVG16);
fs.writeFileSync('src/components/newsFeed.js', nf);

// 2. Replace in articleView.js
let av = fs.readFileSync('src/components/articleView.js', 'utf8');
// For related articles
av = av.replace(/<span style="color:red; font-size:1\.1em; line-height:1;">👁<\/span>/g, eyeSVG16);
// For main article header
const oldHeader = `<span id="view-count-\${articleData.id}" class="text-[#D92C2C] font-bold text-sm bg-red-50 px-2 py-0.5 rounded-full border border-red-100">👁 Views: ...</span>`;
const newHeader = `<span id="view-count-\${articleData.id}" class="flex items-center gap-1 text-[#D92C2C] font-bold text-sm bg-red-50 px-2 py-0.5 rounded-full border border-red-100">${eyeSVG14} <span>Views: ...</span></span>`;
av = av.replace(oldHeader, newHeader);
fs.writeFileSync('src/components/articleView.js', av);

// 3. Replace in viewTracker.js
let vt = fs.readFileSync('src/utils/viewTracker.js', 'utf8');
const oldTracker = `el.innerHTML = '👁 Views: ' + realViews.toLocaleString('en-IN');`;
const newTracker = `el.innerHTML = '${eyeSVG14} <span>Views: ' + realViews.toLocaleString('en-IN') + '</span>';`;
vt = vt.replace(oldTracker, newTracker);
fs.writeFileSync('src/utils/viewTracker.js', vt);

console.log('Replaced eye icons');
