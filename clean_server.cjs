const fs = require('fs');
let code = fs.readFileSync('server.ts', 'utf8');

// Remove Gemini imports and instances
code = code.replace(/import \{ GoogleGenAI \} from "@google\/genai";/g, '');
code = code.replace(/const ai = process\.env\.GEMINI_API_KEY \? new GoogleGenAI\(\{ apiKey: process\.env\.GEMINI_API_KEY \}\) : null;/g, '');

// Remove translatePosts function completely
const funcStart = code.indexOf('async function translatePosts(items) {');
const funcEnd = code.indexOf('async function startServer() {');
if (funcStart !== -1 && funcEnd !== -1) {
    code = code.slice(0, funcStart) + code.slice(funcEnd);
}

// Remove translate blocks from routes
const translateRegex = /if \(req\.query\.translate === 'en' && data\.items\) \{[\s\S]*?data = translated\[0\];\s*\}/g;
code = code.replace(translateRegex, '');

fs.writeFileSync('server.ts', code);
console.log('Cleaned server.ts');
