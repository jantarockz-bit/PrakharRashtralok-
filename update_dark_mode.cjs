const fs = require('fs');
let html = fs.readFileSync('index.html', 'utf8');

const darkModeStyles = `
      html.dark {
        color-scheme: dark;
      }
      html.dark body, html.dark .bg-gray-100 {
        background-color: #121212 !important;
        color: #e0e0e0 !important;
      }
      html.dark .bg-white {
        background-color: #1e1e1e !important;
        border-color: #333 !important;
        color: #e0e0e0 !important;
      }
      html.dark .text-\\[\\#1A1A1A\\], html.dark .text-gray-900, html.dark .text-gray-800 {
        color: #f5f5f5 !important;
      }
      html.dark .text-gray-700, html.dark .text-gray-600, html.dark .text-gray-500 {
        color: #a0a0a0 !important;
      }
      html.dark .border-gray-200, html.dark .border-gray-100 {
        border-color: #333 !important;
      }
      html.dark .hover\\:bg-gray-50:hover, html.dark .hover\\:bg-gray-100:hover {
        background-color: #2a2a2a !important;
      }
      html.dark .shadow-sm, html.dark .shadow-md, html.dark .shadow-lg {
        box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.5) !important;
      }
      html.dark nav, html.dark #category-nav, html.dark .sticky {
        background-color: #1e1e1e !important;
      }
      html.dark .bg-red-600 {
        background-color: #D92C2C !important;
      }
`;

if (!html.includes('html.dark')) {
  html = html.replace('</style>', darkModeStyles + '</style>');
  fs.writeFileSync('index.html', html);
}
