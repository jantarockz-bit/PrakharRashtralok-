const fs = require('fs');
let av = fs.readFileSync('src/components/articleView.js', 'utf8');

// The DOMParser approach in textParser might run before the classes are added to img in articleView
// Let's modify the image CSS in articleView.js to ensure the caption looks right below it
// Usually blogger outputs <img /> <br /> text

// Let's improve the caption parser styling to look exactly like the screenshot (centered, small, light gray text, maybe a little border or line if needed, but screenshot just shows centered text)

let tp = fs.readFileSync('src/utils/textParser.js', 'utf8');
tp = tp.replace(/<div class="text-center text-gray-500 text-sm mt-1 mb-4 italic font-medium px-4">/g, 
  '<div class="text-center text-gray-500 text-sm mt-1 mb-6 font-medium px-4">');
fs.writeFileSync('src/utils/textParser.js', tp);

console.log('Fixed caption style');
