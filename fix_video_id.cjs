const fs = require('fs');
let content = fs.readFileSync('src/components/VideoSectionReact.jsx', 'utf8');

const oldMapLogic = `        {videos.map((video) => {
          // Extract video ID from URL or guid
          let videoId = '';
          try { 
             if (video.link) {
               const urlObj = new URL(video.link);
               videoId = urlObj.searchParams.get('v');
             }
             if (!videoId && video.guid) {
               const parts = video.guid.split(':');
               if (parts.length > 2) videoId = parts[2];
             }
          } catch(e) {
             console.error('Error parsing video ID');
          }
          if (!videoId) return null;`;

const newMapLogic = `        {videos.map((video) => {
          // Extract video ID from URL or guid
          let videoId = video.guid; // Since we are using YouTube API, guid is the exact videoId
          if (!videoId) return null;`;

if(content.includes('let videoId = \'\';')) {
  // Use string replacement
  content = content.replace(/ \/\/ Extract video ID from URL or guid\s+let videoId = '';\s+try \{\s+if \(video\.link\) \{\s+const urlObj = new URL\(video\.link\);\s+videoId = urlObj\.searchParams\.get\('v'\);\s+\}\s+if \(!videoId && video\.guid\) \{\s+const parts = video\.guid\.split\(':'\);\s+if \(parts\.length > 2\) videoId = parts\[2\];\s+\}\s+\} catch\(e\) \{\s+console\.error\('Error parsing video ID'\);\s+\}\s+if \(!videoId\) return null;/g, newMapLogic);
  fs.writeFileSync('src/components/VideoSectionReact.jsx', content);
  console.log('Fixed video ID extraction');
}

