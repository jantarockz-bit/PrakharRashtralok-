const fs = require('fs');

let serverCode = fs.readFileSync('server.ts', 'utf8');

const genaiImport = `
import { GoogleGenAI } from "@google/genai";

const ai = process.env.GEMINI_API_KEY ? new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY }) : null;

async function translatePosts(items) {
  if (!ai || !items || items.length === 0) return items;
  
  // Prepare payload
  const payload = items.map((item, idx) => ({
    id: idx,
    title: item.title,
    content: item.content
  }));

  const prompt = \`Translate the following news titles and contents from Hindi to English. 
Use a professional journalism tone similar to "The Times of India". 
Preserve all HTML tags exactly as they are in the content.
Return the result as a JSON array of objects with "id", "title" and "content" fields matching the input.
Do not wrap the response in markdown blocks like \\\`\\\`\\\`json, just raw JSON.\`;

  try {
    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: [
            prompt,
            JSON.stringify(payload)
        ],
        config: {
            responseMimeType: "application/json",
            temperature: 0.2
        }
    });
    
    let translatedJson = response.text;
    const translations = JSON.parse(translatedJson);
    
    // Apply translations back
    const result = [...items];
    for (const t of translations) {
        if (result[t.id]) {
            result[t.id].title = t.title;
            result[t.id].content = t.content;
        }
    }
    return result;
  } catch(e) {
    console.error("Translation error", e);
    return items; // return original if failed
  }
}
`;

// Insert the import and function after API_KEY declaration
serverCode = serverCode.replace("const API_KEY = 'AIzaSyD_XhhiS_6FSOzsf4LORU5kY04weXR5WG8';", "const API_KEY = 'AIzaSyD_XhhiS_6FSOzsf4LORU5kY04weXR5WG8';\n" + genaiImport);

// Now patch the API endpoints to use this if translate=en
serverCode = serverCode.replace(/const data = await response\.json\(\);\s*res\.status\(response\.status\)\.json\(data\);/g, `
      let data = await response.json();
      if (req.query.translate === 'en' && data.items) {
        data.items = await translatePosts(data.items);
      } else if (req.query.translate === 'en' && data.id) { // for single post
        const translated = await translatePosts([data]);
        data = translated[0];
      }
      res.status(response.status).json(data);
`);

fs.writeFileSync('server.ts', serverCode);
console.log('server.ts patched');
