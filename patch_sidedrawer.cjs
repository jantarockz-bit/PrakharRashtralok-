const fs = require('fs');
const lines = fs.readFileSync('src/components/sideDrawer.js', 'utf8').split('\n');
const newLines = lines.filter(line => !line.includes('window.toggleLanguage()'));
fs.writeFileSync('src/components/sideDrawer.js', newLines.join('\n'));
console.log('Removed from sideDrawer.js');
