const fs = require('fs');
let code = fs.readFileSync('index.html', 'utf8');

const typographyCSS = `
      /* Typography & Readability Polish */
      .article-content {
        line-height: 1.8;
        font-size: 1.05rem;
        letter-spacing: 0.01em;
      }
      .article-content p {
        margin-bottom: 1.5rem;
      }
      /* Smooth Image Fade-in */
      img {
        transition: opacity 0.4s ease-in-out;
      }
      img[loading] {
        opacity: 0;
      }
      img.loaded {
        opacity: 1;
      }
      /* Micro-interactions */
      .news-card { 
        transition: transform 0.2s cubic-bezier(0.2, 0.8, 0.2, 1), box-shadow 0.2s cubic-bezier(0.2, 0.8, 0.2, 1); 
      }
      .news-card:active { 
        transform: scale(0.97) !important; 
        box-shadow: 0 2px 4px rgba(0,0,0,0.05); 
        opacity: 1; 
      }
`;

// Inject into head
code = code.replace(/<style>/, '<style>\n' + typographyCSS);

// Remove old active style to prevent conflict
code = code.replace(/\.news-card \{ transition: all 0\.1s ease-out; \}\s*\.news-card:active \{ transform: scale\(0\.98\); opacity: 0\.9; \}/g, '');

// Empty State illustration / polish
code = code.replace(/<div class="p-8 text-center text-gray-500 font-medium">कोई खबर नहीं मिली।<\/div>/g, 
  `<div class="p-12 text-center flex flex-col items-center justify-center">
    <div class="w-24 h-24 mb-4 bg-gray-100 rounded-full flex items-center justify-center">
      <i class="fa-solid fa-newspaper text-4xl text-gray-300"></i>
    </div>
    <h3 class="text-xl font-bold text-gray-700 mb-2">कोई खबर नहीं मिली</h3>
    <p class="text-gray-500 mb-6 text-sm">इस कैटेगरी में अभी कोई ताज़ा खबर उपलब्ध नहीं है।</p>
    <button onclick="window.location.reload()" class="bg-[#D92C2C] text-white px-6 py-2 rounded-full font-medium shadow-md active:scale-95 transition-transform">पुनः प्रयास करें</button>
  </div>`);

fs.writeFileSync('index.html', code);
console.log('patched index css');
