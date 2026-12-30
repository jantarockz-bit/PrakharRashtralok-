const fs = require('fs');
let content = fs.readFileSync('src/components/articleView.js', 'utf8');

// Ensure useLiveViewCount is imported
if (!content.includes('useLiveViewCount')) {
  content = content.replace("import { incrementArticleView } from '../utils/viewTracker.js';", "import { incrementArticleView, useLiveViewCount } from '../utils/viewTracker.js';");
}

// Update the header part to include the view counter span
const oldHeader = "        ${formattedUpdated ? `<p class=\"article-date text-gray-600 font-medium text-sm underline\">${formattedUpdated}</p>` : ''}\n      </div>";
const newHeader = "        <div class=\"flex items-center gap-3 mt-2\">\n          ${formattedUpdated ? `<p class=\"article-date text-gray-600 font-medium text-sm underline\">${formattedUpdated}</p>` : ''}\n          <span id=\"view-count-${articleData.id}\" class=\"text-[#D92C2C] font-bold text-sm bg-red-50 px-2 py-0.5 rounded-full\">👁 Views: ...</span>\n        </div>\n      </div>";

if (content.includes(oldHeader)) {
  content = content.replace(oldHeader, newHeader);
}

// Add the call to useLiveViewCount after setting innerHTML
const initPollWidgetsLine = "  // Init interactive widgets\n  initPollWidgets(articleData.id);";
const bindViewCount = "  // Bind live view count\n  useLiveViewCount(articleData.id, `view-count-${articleData.id}`);\n\n  // Init interactive widgets\n  initPollWidgets(articleData.id);";

if (content.includes(initPollWidgetsLine) && !content.includes('useLiveViewCount(articleData.id')) {
  content = content.replace(initPollWidgetsLine, bindViewCount);
}

fs.writeFileSync('src/components/articleView.js', content);
console.log('patched articleView');
