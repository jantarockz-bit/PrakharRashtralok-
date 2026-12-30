const fs = require('fs');

// 1. Fix header.js animation delay
let header = fs.readFileSync('src/components/header.js', 'utf8');
header = header.replace('index * 0.05 + 0.3', 'index * 0.05 + 1.4');
fs.writeFileSync('src/components/header.js', header);

// 2. Fix newsFeed.js cache busting
let newsFeed = fs.readFileSync('src/components/newsFeed.js', 'utf8');

// The best way to append a timestamp is before we fetch
newsFeed = newsFeed.replace(
  'const response = await fetch(url);',
  'const cacheBuster = `&_t=${new Date().getTime()}`;\n    const fetchUrl = url.includes("?") ? url + cacheBuster : url + "?" + cacheBuster;\n    const response = await fetch(fetchUrl);'
);
// Above regex would match multiple fetches. Let's do it precisely via replacement in multiple places

newsFeed = newsFeed.replace(/const response = await fetch\(url\);/g, 'const response = await fetch(url + (url.includes("?") ? "&" : "?") + "_t=" + new Date().getTime());');

// Clear existing cache arrays when user explicitly reloads or hits category
// In loadNews, we can ensure we clear if it's a refresh.
// We don't necessarily want to bypass the internal globalNewsData cache on normal navigation, 
// BUT the user specifically said: "Jab jab relaod kre tab tab cache clear kr k latest info api wala show kre".
// A hard reload will automatically reset `globalNewsData` because the JS context is wiped!
// BUT the browser caches the `fetch()` call. 
// Adding `_t=` time string bypasses the browser's disk/memory cache. So `fetch(url + '&_t=...')` is exactly what we need!

fs.writeFileSync('src/components/newsFeed.js', newsFeed);
console.log('Fixed animation and cache');
