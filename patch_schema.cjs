const fs = require('fs');
let code = fs.readFileSync('index.html', 'utf8');

const schemaScript = `
    <!-- Schema.org Markup -->
    <script type="application/ld+json">
    {
      "@context": "https://schema.org",
      "@graph": [
        {
          "@type": "NewsMediaOrganization",
          "name": "Janta Rockz News Network",
          "url": "https://jantarockz.in/",
          "founder": {
            "@type": "Person",
            "name": "Anurag Singh"
          },
          "editor": {
            "@type": "Person",
            "name": "Anurag Singh"
          },
          "identifier": {
            "@type": "PropertyValue",
            "name": "RNI Registration",
            "value": "UPMUL/25/A4910"
          }
        },
        {
          "@type": "WebSite",
          "name": "Janta Rockz News Network",
          "url": "https://jantarockz.in/"
        }
      ]
    }
    </script>
</head>`;

if (!code.includes('application/ld+json')) {
  code = code.replace('</head>', schemaScript);
  fs.writeFileSync('index.html', code);
  console.log('patched index.html with Schema markup');
}
