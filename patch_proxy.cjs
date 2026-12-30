const fs = require('fs');
let content = fs.readFileSync('src/components/VideoSectionReact.jsx', 'utf8');

const oldImageRender = `  // Smarter fallback strategy: try provided/hqdefault -> maxresdefault -> default (0.jpg)
  let thumbUrl = providedThumbnail || \`https://i.ytimg.com/vi/\${videoId}/hqdefault.jpg\`;
  if (imgErrorLevel === 1) thumbUrl = \`https://i.ytimg.com/vi/\${videoId}/maxresdefault.jpg\`;
  if (imgErrorLevel === 2) thumbUrl = \`https://i.ytimg.com/vi/\${videoId}/0.jpg\`; // the absolute fallback

  return (
    <div 
      className="relative w-full h-[240px] bg-gray-900 cursor-pointer flex items-center justify-center group"
      onClick={onPlay}
    >
      <img 
        src={thumbUrl} 
        onError={(e) => { 
          if (imgErrorLevel < 2) { 
            setImgErrorLevel(prev => prev + 1);
          } else { 
             e.target.style.display = 'none';
          }
        }}`;

const newImageRender = `  // Smarter fallback strategy using Images.weserv.nl proxy to bypass YouTube hotlinking blocks
  let rawThumbUrl = providedThumbnail || \`https://i.ytimg.com/vi/\${videoId}/hqdefault.jpg\`;
  if (imgErrorLevel === 1) rawThumbUrl = \`https://i.ytimg.com/vi/\${videoId}/maxresdefault.jpg\`;
  if (imgErrorLevel === 2) rawThumbUrl = \`https://i.ytimg.com/vi/\${videoId}/0.jpg\`; // the absolute fallback
  
  // Wrap with proxy to ensure loading
  const thumbUrl = \`https://wsrv.nl/?url=\${encodeURIComponent(rawThumbUrl)}&w=600&output=webp\`;

  return (
    <div 
      className="relative w-full h-[240px] bg-gray-900 cursor-pointer flex items-center justify-center group"
      onClick={onPlay}
    >
      <img 
        src={thumbUrl} 
        onError={(e) => { 
          if (imgErrorLevel < 2) { 
            setImgErrorLevel(prev => prev + 1);
          } else { 
             e.target.style.display = 'none';
          }
        }}`;

if(content.includes('let thumbUrl = providedThumbnail')) {
  // Try direct replace first
  const patched = content.replace(oldImageRender, newImageRender);
  if (patched !== content) {
    fs.writeFileSync('src/components/VideoSectionReact.jsx', patched);
    console.log('patched video thumbnails with proxy direct');
  } else {
    // Regex fallback
    content = content.replace(/ \/\/ Smarter fallback strategy: try provided\/hqdefault -> maxresdefault -> default \(0\.jpg\)\s+let thumbUrl = providedThumbnail \|\| `https:\/\/i\.ytimg\.com\/vi\/\$\{videoId\}\/hqdefault\.jpg`;\s+if \(imgErrorLevel === 1\) thumbUrl = `https:\/\/i\.ytimg\.com\/vi\/\$\{videoId\}\/maxresdefault\.jpg`;\s+if \(imgErrorLevel === 2\) thumbUrl = `https:\/\/i\.ytimg\.com\/vi\/\$\{videoId\}\/0\.jpg`; \/\/ the absolute fallback\s+return \(\s+<div\s+className="relative w-full h-\[240px\] bg-gray-900 cursor-pointer flex items-center justify-center group"\s+onClick=\{onPlay\}\s+>\s+<img\s+src=\{thumbUrl\}\s+onError=\{\(e\) => \{\s+if \(imgErrorLevel < 2\) \{\s+setImgErrorLevel\(prev => prev \+ 1\);\s+\} else \{\s+e\.target\.style\.display = 'none';\s+\}\s+\}\}/g, newImageRender);
    fs.writeFileSync('src/components/VideoSectionReact.jsx', content);
    console.log('patched video thumbnails with proxy regex');
  }
} else {
  console.log('could not find string');
}
