const fs = require('fs');
let code = fs.readFileSync('index.html', 'utf8');

const gtScript = `
    <!-- Google Translate Script -->
    <style>
      .goog-te-banner-frame.skiptranslate { display: none !important; }
      body { top: 0px !important; }
      .goog-logo-link { display: none !important; }
      .goog-te-gadget { color: transparent !important; }
    </style>
    <div id="google_translate_element" style="display: none;"></div>
    <script type="text/javascript">
      function googleTranslateElementInit() {
        new google.translate.TranslateElement({pageLanguage: 'hi', includedLanguages: 'en,hi', layout: google.translate.TranslateElement.InlineLayout.SIMPLE, autoDisplay: false}, 'google_translate_element');
      }
    </script>
    <script type="text/javascript" src="https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit"></script>
</head>`;

if (!code.includes('googleTranslateElementInit')) {
  code = code.replace('</head>', gtScript);
  fs.writeFileSync('index.html', code);
  console.log('patched index.html');
}
