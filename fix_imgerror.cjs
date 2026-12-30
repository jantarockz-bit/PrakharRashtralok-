const fs = require('fs');
let content = fs.readFileSync('src/components/VideoSectionReact.jsx', 'utf8');

const oldImageRender = `  // Use YouTube's standard image domain, hqdefault as fallback if maxres fails
  const thumbUrl = imgError ? \`https://i.ytimg.com/vi/\${videoId}/hqdefault.jpg\` : \`https://i.ytimg.com/vi/\${videoId}/maxresdefault.jpg\`;

  return (
    <div 
      className="relative w-full h-[240px] bg-gray-900 cursor-pointer flex items-center justify-center group"
      onClick={onPlay}
    >
      <img 
        src={thumbUrl} 
        onError={(e) => { 
          if (!imgError) { 
             setImgError(true);
          } else { 
             // If both fail, use a blank data URI to avoid broken image icon
             e.target.style.display = 'none';
          }
        }}`;

const newImageRender = `  // Smarter fallback strategy: try provided/hqdefault -> maxresdefault -> default (0.jpg)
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

if(content.includes('const thumbUrl = imgError')) {
  // We need to use regex because the whitespace might be different
  content = content.replace(/ \/\/ Use YouTube's standard image domain, hqdefault as fallback if maxres fails\s+const thumbUrl = imgError \? `https:\/\/i\.ytimg\.com\/vi\/\$\{videoId\}\/hqdefault\.jpg` : `https:\/\/i\.ytimg\.com\/vi\/\$\{videoId\}\/maxresdefault\.jpg`;\s+return \(\s+<div\s+className="relative w-full h-\[240px\] bg-gray-900 cursor-pointer flex items-center justify-center group"\s+onClick=\{onPlay\}\s+>\s+<img\s+src=\{thumbUrl\}\s+onError=\{\(e\) => \{\s+if \(!imgError\) \{\s+setImgError\(true\);\s+\} else \{\s+\/\/ If both fail, use a blank data URI to avoid broken image icon\s+e\.target\.style\.display = 'none';\s+\}\s+\}\}/g, newImageRender);
  fs.writeFileSync('src/components/VideoSectionReact.jsx', content);
  console.log('patched video thumbnails with regex');
} else {
  console.log('could not find string');
}

