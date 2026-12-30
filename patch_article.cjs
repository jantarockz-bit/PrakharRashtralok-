const fs = require('fs');
let code = fs.readFileSync('src/components/articleView.js', 'utf8');

if (!code.includes('parsePolls')) {
  // Fix imports
  code = code.replace(
    /import { parseCustomTags, renderColoredTitle, stripCustomTags, formatOrganicViews, parseSocialLinks, formatHindiDate } from '\.\.\/utils\/textParser\.js';/,
    "import { parseCustomTags, renderColoredTitle, stripCustomTags, formatOrganicViews, parseSocialLinks, formatHindiDate, parsePolls } from '../utils/textParser.js';\nimport { initPollWidgets } from './pollWidget.js';"
  );
  
  // Apply parser
  code = code.replace(
    'parseSocialLinks(parseCustomTags(contentHtml))',
    'parsePolls(parseSocialLinks(parseCustomTags(contentHtml)))'
  );
  
  // Call init
  code = code.replace(
    '// Update URL for routing',
    '// Init interactive widgets\n  initPollWidgets(articleData.id);\n\n  // Update URL for routing'
  );
  
  fs.writeFileSync('src/components/articleView.js', code);
}
