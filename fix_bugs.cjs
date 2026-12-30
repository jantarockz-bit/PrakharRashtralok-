const fs = require('fs');

// 1. Fix index.html (Incognito LocalStorage Crash)
let html = fs.readFileSync('index.html', 'utf8');
html = html.replace(
  "if (localStorage.getItem('janta_dark_mode') === 'true') {",
  "try { if (localStorage.getItem('janta_dark_mode') === 'true') {"
).replace(
  "document.documentElement.classList.add('dark');\n        }",
  "document.documentElement.classList.add('dark');\n        } } catch(e) {}"
);
fs.writeFileSync('index.html', html);

// 2. Fix sideDrawer.js (LocalStorage Crash)
let sideDrawer = fs.readFileSync('src/components/sideDrawer.js', 'utf8');
sideDrawer = sideDrawer.replace(
  "localStorage.setItem('janta_dark_mode', isDark);",
  "try { localStorage.setItem('janta_dark_mode', isDark); } catch(e) {}"
).replace(
  "const isDark = localStorage.getItem('janta_dark_mode') === 'true';",
  "let isDark = false; try { isDark = localStorage.getItem('janta_dark_mode') === 'true'; } catch(e) {}"
);
fs.writeFileSync('src/components/sideDrawer.js', sideDrawer);

// 3. Fix main.js (Saved Articles LocalStorage Crash)
let main = fs.readFileSync('src/main.js', 'utf8');
main = main.replace(
  "const saved = JSON.parse(localStorage.getItem('janta_bookmarks') || '[]');",
  "let saved = []; try { saved = JSON.parse(localStorage.getItem('janta_bookmarks') || '[]'); } catch(e) {}"
);
fs.writeFileSync('src/main.js', main);

// 4. Fix pollWidget.js (Device ID LocalStorage Crash)
let pollWidget = fs.readFileSync('src/components/pollWidget.js', 'utf8');
pollWidget = pollWidget.replace(
  "function getDeviceId() {\n  let deviceId = localStorage.getItem('janta_device_id');",
  "function getDeviceId() {\n  let deviceId = 'fallback_' + Math.random().toString(36).substr(2, 9);\n  try {\n    let stored = localStorage.getItem('janta_device_id');\n    if (stored) deviceId = stored;"
).replace(
  "localStorage.setItem('janta_device_id', deviceId);\n  }\n  return deviceId;",
  "localStorage.setItem('janta_device_id', deviceId);\n    }\n  } catch(e) {}\n  return deviceId;"
);
// Also fix potential undefined errors in PollUI if Firebase fails
pollWidget = pollWidget.replace(
  "let totalVotes = 0;\n      Object.values(data.votes).forEach(v => totalVotes += v);",
  "let totalVotes = 0;\n      if(data && data.votes) Object.values(data.votes).forEach(v => totalVotes += v);"
).replace(
  "const votes = data.votes[opt] || 0;",
  "const votes = (data && data.votes && data.votes[opt]) ? data.votes[opt] : 0;"
).replace(
  "data.votes[selectedOpt] = (data.votes[selectedOpt] || 0) + 1;",
  "if(!data.votes) data.votes = {};\n            data.votes[selectedOpt] = (data.votes[selectedOpt] || 0) + 1;"
);
fs.writeFileSync('src/components/pollWidget.js', pollWidget);

// 5. Fix VideoSectionReact.jsx (Safeguard Video ID parsing)
let videoSec = fs.readFileSync('src/components/VideoSectionReact.jsx', 'utf8');
videoSec = videoSec.replace(
  "let videoId = '';\n          try {\n             const urlObj = new URL(video.link);\n             videoId = urlObj.searchParams.get('v') || video.guid.split(':')[2];\n          } catch(e) {\n             videoId = video.guid.split(':')[2];\n          }",
  `let videoId = '';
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
          }`
);
fs.writeFileSync('src/components/VideoSectionReact.jsx', videoSec);

console.log("Bug fixes applied successfully.");
