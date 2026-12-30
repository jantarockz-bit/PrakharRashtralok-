const fs = require('fs');
let code = fs.readFileSync('index.html', 'utf8');

const newSEO = `<title>Janta Rockz | Latest Varanasi & UP News in Hindi</title>
    <meta name="description" content="Janta Rockz is a trusted, RNI-registered (UPMUL/25/A4910) Hindi news network in Varanasi. Read the latest breaking news, UP politics, crime updates, sports, and local Banaras news.">
    <meta name="keywords" content="Janta Rockz, Varanasi news in Hindi, UP latest news, Banaras breaking news, Uttar Pradesh Samachar, Hindi news portal, UP crime news, today political news Hindi, Kashi live news, Janta Rockz e-paper, RNI registered Hindi newspaper, Varanasi local news">
    <link rel="canonical" href="https://jantarockz.in/">
    
    <!-- Open Graph / Facebook -->
    <meta property="og:type" content="website">
    <meta property="og:url" content="https://jantarockz.in/">
    <meta property="og:title" content="Janta Rockz | Latest Varanasi & UP News in Hindi">
    <meta property="og:description" content="Janta Rockz is a trusted, RNI-registered (UPMUL/25/A4910) Hindi news network in Varanasi. Read the latest breaking news, UP politics, crime updates, sports, and local Banaras news.">
    <meta property="og:locale" content="hi_IN">
    <meta property="og:image" content="https://jantarockz.in/new-logo.webp.png">

    <!-- Twitter -->
    <meta name="twitter:card" content="summary_large_image">
    <meta name="twitter:title" content="Janta Rockz | Latest Varanasi & UP News in Hindi">
    <meta name="twitter:description" content="Janta Rockz is a trusted, RNI-registered (UPMUL/25/A4910) Hindi news network in Varanasi. Read the latest breaking news, UP politics, crime updates, sports, and local Banaras news.">
    <meta name="twitter:image" content="https://jantarockz.in/new-logo.webp.png">`;

code = code.replace(/<title>.*?<\/title>/, newSEO);

// Fix html lang attribute
code = code.replace(/<html lang="en"/, '<html lang="hi"');

fs.writeFileSync('index.html', code);
console.log('patched SEO in index.html');
