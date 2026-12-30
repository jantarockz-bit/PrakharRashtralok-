const fs = require('fs');
let pkg = JSON.parse(fs.readFileSync('package.json', 'utf8'));

pkg.scripts.dev = 'vite';
pkg.scripts.build = 'vite build';
pkg.scripts.start = 'vite preview';

fs.writeFileSync('package.json', JSON.stringify(pkg, null, 2));
console.log('patched package.json');
