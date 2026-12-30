const fs = require('fs');
let html = fs.readFileSync('index.html', 'utf8');

// Update html lang
html = html.replace(/<html[^>]*>/i, '<html lang="hi">');

// Replace or add title
const newTitle = '<title>Janta Rockz News Network - Latest Hindi News</title>';
if (html.includes('<title>')) {
    html = html.replace(/<title>.*?<\/title>/is, newTitle);
} else {
    html = html.replace('<head>', '<head>\n    ' + newTitle);
}

// Prepare new meta tags
const metaTags = `
    <meta name="description" content="Janta Rockz is an official, unbiased Hindi news portal covering local and national news, ground reporting, and real-time updates.">
    <meta name="keywords" content="Hindi News, Janta Rockz, Varanasi News, Latest News, Local News, National News, UP News, Politics">
    <meta property="og:title" content="Janta Rockz News Network - Latest Hindi News">
    <meta property="og:description" content="Official, unbiased Hindi news portal covering local and national news.">
    <meta property="og:type" content="website">
    <meta property="og:url" content="https://jantarockz.in/">
    <meta property="og:site_name" content="Janta Rockz">
`;

// Remove old meta description and og tags to avoid duplicates
html = html.replace(/<meta\s+name="description"\s+content="[^"]*"\s*\/?>/gi, '');
html = html.replace(/<meta\s+property="og:[^"]+"\s+content="[^"]*"\s*\/?>/gi, '');
html = html.replace(/<meta\s+name="keywords"\s+content="[^"]*"\s*\/?>/gi, '');

// Inject new meta tags right after title
html = html.replace(newTitle, newTitle + metaTags);

fs.writeFileSync('index.html', html);
console.log('index.html updated for SEO');

// also update metadata.json to keep it in sync
let metaJson = {};
try {
  metaJson = JSON.parse(fs.readFileSync('metadata.json', 'utf8'));
} catch(e) {}
metaJson.name = "Janta Rockz News Network - Latest Hindi News";
metaJson.description = "Official, unbiased Hindi news portal covering local and national news.";
fs.writeFileSync('metadata.json', JSON.stringify(metaJson, null, 2));

