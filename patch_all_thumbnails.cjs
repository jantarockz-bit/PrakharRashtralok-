const fs = require('fs');

function patchFile(filepath) {
  let content = fs.readFileSync(filepath, 'utf8');

  // We are going to replace:
  // const ytRegex = /(?:youtube\.com\/(?:embed\/|v\/|watch\?v=)|youtu\.be\/)([^"&?\s>]+)/i;
  // const ytMatch = post.content.match(ytRegex);
  // if (ytMatch && ytMatch[1]) {
  //   thumbnailUrl = `https://img.youtube.com/vi/${ytMatch[1]}/hqdefault.jpg`;
  // }
  
  const regexOld = /const ytRegex = \/\(\?:youtube\\\.com\\\/\(\?:embed\\\/\|v\\\/\|watch\\\?v=\)\|youtu\\\.be\\\/\)\(\[\^"&\?\\s>\]\+\)\/i;\s*const ytMatch = post\.content\.match\(ytRegex\);\s*if \(ytMatch && ytMatch\[1\]\) \{\s*thumbnailUrl = `https:\/\/img\.youtube\.com\/vi\/\$\{ytMatch\[1\]\}\/hqdefault\.jpg`;\s*\}/g;
  
  const newCode = `const ytRegex = /(?:youtu\\.be\\/|youtube\\.com\\/(?:embed\\/|v\\/|watch\\?v=|shorts\\/)|youtube-nocookie\\.com\\/(?:embed\\/|v\\/|watch\\?v=|shorts\\/))([\\w-]{11})/i;
           const ytMatch = post.content.match(ytRegex);
           if (ytMatch && ytMatch[1]) {
             thumbnailUrl = \`https://img.youtube.com/vi/\${ytMatch[1]}/maxresdefault.jpg\`;
           }`;

  content = content.replace(regexOld, newCode);
  fs.writeFileSync(filepath, content);
}

patchFile('src/components/newsFeed.js');
patchFile('src/components/articleView.js');
console.log('Patched newsFeed and articleView');
