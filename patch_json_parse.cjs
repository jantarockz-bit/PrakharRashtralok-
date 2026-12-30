const fs = require('fs');

let serverCode = fs.readFileSync('server.ts', 'utf8');

serverCode = serverCode.replace(
  'const translations = JSON.parse(translatedJson);',
  'translatedJson = translatedJson.replace(/^```json\\n?/, "").replace(/\\n?```$/, "");\n    const translations = JSON.parse(translatedJson);'
);

fs.writeFileSync('server.ts', serverCode);
console.log('patched JSON parsing');
