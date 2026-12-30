const fs = require('fs');

// 1. Update header.js
let header = fs.readFileSync('src/components/header.js', 'utf8');

const logoTextSetup = `
const logoText = "Janta Rockz";
const animatedLogoHtml = logoText.split('').map((char, index) => {
  if (char === ' ') return '<span style="display:inline-block; width: 0.3em;">&nbsp;</span>';
  return \`<span class="animated-logo-letter" style="animation-delay: \${index * 0.05 + 0.3}s">\${char}</span>\`;
}).join('');
`;

// Find where renderHeader is defined and insert logoTextSetup right inside it.
header = header.replace('export function renderHeader() {', 'export function renderHeader() {' + logoTextSetup);

// Replace the hardcoded string with the animated HTML
const oldH1 = '<h1 class="text-[#D92C2C] font-black text-xl tracking-tighter uppercase pl-1">Janta Rockz</h1>';
const newH1 = '<h1 class="text-[#D92C2C] font-black text-xl tracking-tighter uppercase pl-1 flex items-center">' + '${animatedLogoHtml}' + '</h1>';
header = header.replace(oldH1, newH1);

fs.writeFileSync('src/components/header.js', header);

// 2. Update index.html
let index = fs.readFileSync('index.html', 'utf8');

const keyframes = `
      @keyframes popLetter {
        0% { opacity: 0; transform: translateY(10px) scale(0.9); }
        60% { opacity: 1; transform: translateY(-2px) scale(1.1); }
        100% { opacity: 1; transform: translateY(0) scale(1); }
      }
      .animated-logo-letter {
        display: inline-block;
        opacity: 0;
        animation: popLetter 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards;
      }
`;

index = index.replace('</style>', keyframes + '</style>');
fs.writeFileSync('index.html', index);

console.log('Added logo animation');
