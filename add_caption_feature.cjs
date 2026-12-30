const fs = require('fs');

// 1. Add parseImageCaptions function to textParser.js
let tp = fs.readFileSync('src/utils/textParser.js', 'utf8');

const parseCaptionsFunc = `
// Parses (caption: text) or [caption: text] right after an image or standalone
export function parseImageCaptions(html) {
  if (!html) return '';
  
  // Create a temporary DOM to manipulate image + caption structures safely
  const parser = new DOMParser();
  const doc = parser.parseFromString(html, 'text/html');
  
  // Find all text nodes that contain "(caption:" or "[caption:"
  const walker = document.createTreeWalker(doc.body, NodeFilter.SHOW_TEXT, null, false);
  const nodesToReplace = [];
  
  let node;
  while ((node = walker.nextNode())) {
    if (/(?:\\(|\\[)caption:\\s*(.*?)(?:\\)|\\])/i.test(node.nodeValue)) {
      nodesToReplace.push(node);
    }
  }
  
  nodesToReplace.forEach(textNode => {
    // Replace the text node with HTML containing the caption box
    const newHtml = textNode.nodeValue.replace(/(?:\\(|\\[)caption:\\s*(.*?)(?:\\)|\\])/gi, (match, captionText) => {
      return \`<div class="text-center text-gray-500 text-sm mt-1 mb-4 italic font-medium px-4">\${captionText}</div>\`;
    });
    
    const wrapper = document.createElement('div');
    wrapper.innerHTML = newHtml;
    
    // Insert all children of wrapper before the text node, then remove the text node
    while(wrapper.firstChild) {
      textNode.parentNode.insertBefore(wrapper.firstChild, textNode);
    }
    textNode.parentNode.removeChild(textNode);
  });
  
  return doc.body.innerHTML;
}
`;

if (!tp.includes('parseImageCaptions')) {
  tp = tp.replace(/export function parsePolls/, parseCaptionsFunc + '\nexport function parsePolls');
  fs.writeFileSync('src/utils/textParser.js', tp);
}


// 2. Import and use in articleView.js
let av = fs.readFileSync('src/components/articleView.js', 'utf8');

if (!av.includes('parseImageCaptions')) {
  av = av.replace(/parseSocialLinks, /g, 'parseSocialLinks, parseImageCaptions, ');
  av = av.replace(/\$\{parsePolls\(parseSocialLinks\(parseCustomTags\(contentHtml\)\)\)\}/g, '${parseImageCaptions(parsePolls(parseSocialLinks(parseCustomTags(contentHtml))))}');
  fs.writeFileSync('src/components/articleView.js', av);
}

console.log('Added image captions feature');
