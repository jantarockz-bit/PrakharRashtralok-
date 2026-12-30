const fs = require('fs');
let code = fs.readFileSync('index.html', 'utf8');

// Ensure dark mode initializes instantly on page load before React/JS loads
const initScript = `
    <script>
      (function() {
        if (localStorage.getItem('janta_dark_mode') === 'true') {
          document.documentElement.classList.add('dark');
        }
      })();
    </script>
</head>
`;
if(!code.includes('janta_dark_mode')) {
    code = code.replace('</head>', initScript);
    fs.writeFileSync('index.html', code);
}
