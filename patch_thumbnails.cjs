const fs = require('fs');

function patchFile(filepath) {
  let content = fs.readFileSync(filepath, 'utf8');

  // We are going to replace this block:
  // if (post.images && post.images.length > 0) {
  //   thumbnailUrl = optimizeImageUrl(post.images[0].url);
  // } else {
  //    const imgRegex = /<img[^>]+src="([^">]+)"/i;
  //    const match = post.content.match(imgRegex);
  //    if (match && match[1]) {
  //      thumbnailUrl = optimizeImageUrl(match[1]);
  //    }
  // }
  
  // Or in articleView without optimizeImageUrl:
  // if (post.images && post.images.length > 0) {
  //   thumbnailUrl = post.images[0].url;
  // } else {
  //    const imgRegex = /<img[^>]+src="([^">]+)"/i;
  //    const match = post.content.match(imgRegex);
  //    if (match && match[1]) {
  //      thumbnailUrl = match[1];
  //    }
  // }

  const replacementWithOptimize = `if (post.images && post.images.length > 0) {
        thumbnailUrl = optimizeImageUrl(post.images[0].url);
      } else {
         const imgRegex = /<img[^>]+src="([^">]+)"/i;
         const match = post.content.match(imgRegex);
         if (match && match[1]) {
           thumbnailUrl = optimizeImageUrl(match[1]);
         } else {
           const ytRegex = /(?:youtube\\.com\\/(?:embed\\/|v\\/|watch\\?v=)|youtu\\.be\\/)([^"&?\\s>]+)/i;
           const ytMatch = post.content.match(ytRegex);
           if (ytMatch && ytMatch[1]) {
             thumbnailUrl = \`https://img.youtube.com/vi/\${ytMatch[1]}/hqdefault.jpg\`;
           }
         }
      }`;

  const replacementWithoutOptimize = `if (post.images && post.images.length > 0) {
          thumbnailUrl = post.images[0].url;
        } else {
           const imgRegex = /<img[^>]+src="([^">]+)"/i;
           const match = post.content.match(imgRegex);
           if (match && match[1]) {
             thumbnailUrl = match[1];
           } else {
             const ytRegex = /(?:youtube\\.com\\/(?:embed\\/|v\\/|watch\\?v=)|youtu\\.be\\/)([^"&?\\s>]+)/i;
             const ytMatch = post.content.match(ytRegex);
             if (ytMatch && ytMatch[1]) {
               thumbnailUrl = \`https://img.youtube.com/vi/\${ytMatch[1]}/hqdefault.jpg\`;
             }
           }
        }`;

  // Replace all occurrences
  const regexOptimize = /if\s*\(post\.images\s*&&\s*post\.images\.length\s*>\s*0\)\s*\{\s*thumbnailUrl\s*=\s*optimizeImageUrl\(post\.images\[0\]\.url\);\s*\}\s*else\s*\{\s*const\s*imgRegex\s*=\s*\/<img\[\^>\]\+src="\(\[\^">\]\+\)"\/i;\s*const\s*match\s*=\s*post\.content\.match\(imgRegex\);\s*if\s*\(match\s*&&\s*match\[1\]\)\s*\{\s*thumbnailUrl\s*=\s*optimizeImageUrl\(match\[1\]\);\s*\}\s*\}/g;
  
  const regexWithoutOptimize = /if\s*\(post\.images\s*&&\s*post\.images\.length\s*>\s*0\)\s*\{\s*thumbnailUrl\s*=\s*post\.images\[0\]\.url;\s*\}\s*else\s*\{\s*const\s*imgRegex\s*=\s*\/<img\[\^>\]\+src="\(\[\^">\]\+\)"\/i;\s*const\s*match\s*=\s*post\.content\.match\(imgRegex\);\s*if\s*\(match\s*&&\s*match\[1\]\)\s*\{\s*thumbnailUrl\s*=\s*match\[1\];\s*\}\s*\}/g;

  content = content.replace(regexOptimize, replacementWithOptimize);
  content = content.replace(regexWithoutOptimize, replacementWithoutOptimize);

  fs.writeFileSync(filepath, content);
}

patchFile('src/components/newsFeed.js');
patchFile('src/components/articleView.js');

console.log('Patched video thumbnails');
