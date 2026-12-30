const fs = require('fs');
let content = fs.readFileSync('src/components/newsFeed.js', 'utf8');

const oldImageContainer = `<div class="relative h-56 md:h-[400px] bg-gray-300 overflow-hidden md:rounded-t-xl">`;
const newImageContainer = `<div class="relative h-56 md:h-[400px] bg-gray-300 overflow-hidden">`;
content = content.replace(oldImageContainer, newImageContainer);

const oldImageContainer2 = `<div class="relative h-24 w-1/3 min-w-[100px] bg-gray-200 overflow-hidden">`;
const newImageContainer2 = `<div class="relative h-24 w-1/3 min-w-[100px] bg-gray-200 overflow-hidden">`;
content = content.replace(oldImageContainer2, newImageContainer2);

fs.writeFileSync('src/components/newsFeed.js', content);
console.log('Fixed image radius');
