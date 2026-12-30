const fs = require('fs');

// Fix index.html CSS
let index = fs.readFileSync('index.html', 'utf8');

// Replace line-height and br rules
index = index.replace(/\.article-content \{\s*line-height: 1\.8;\s*font-size: 1\.05rem;\s*letter-spacing: 0\.01em;\s*\}/g, '.article-content { line-height: 1.6; font-size: 1.05rem; letter-spacing: 0.01em; }');
index = index.replace(/\.article-content p \{\s*margin-bottom: 1\.5rem;\s*\}/g, '');
index = index.replace(/\.article-content p \{\s*margin-bottom: 1\.25rem;\s*\}/g, '.article-content p { margin-bottom: 1rem; }');
index = index.replace(/\.article-content br \{\s*content: "";\s*display: block;\s*margin-bottom: 0\.5rem;\s*\}/g, '');
index = index.replace(/\.article-content img \{\s*margin-top: 1rem;\s*margin-bottom: 1rem;\s*border-radius: 0\.375rem;\s*\}/g, '.article-content img { border-radius: 0.375rem; }');

fs.writeFileSync('index.html', index);

// Fix articleView.js JS classes for images
let av = fs.readFileSync('src/components/articleView.js', 'utf8');
av = av.replace("img.classList.add('w-full', 'h-auto', 'rounded', 'my-4', 'shadow-sm', 'cursor-pointer');", "img.classList.add('w-full', 'h-auto', 'rounded', 'mt-2', 'mb-4', 'shadow-sm', 'cursor-pointer');");
// If there's an empty div or br at the top of blogger content, it adds gap. 
// We can trim it via CSS: .article-content > *:first-child { margin-top: 0; }
fs.writeFileSync('src/components/articleView.js', av);

console.log('Fixed gaps');
index = fs.readFileSync('index.html', 'utf8');
index = index.replace('</style>', '  .article-content > *:first-child { margin-top: 0 !important; }\n      .article-content > br:first-child { display: none; }\n    </style>');
fs.writeFileSync('index.html', index);
