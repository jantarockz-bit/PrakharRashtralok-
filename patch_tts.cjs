const fs = require('fs');
let content = fs.readFileSync('src/components/articleView.js', 'utf8');

// 1. Add TTS Global Logic
const ttsLogic = `
window.ttsState = {
  synth: window.speechSynthesis,
  utterance: null,
  isPlaying: false
};

window.toggleTTS = function() {
  const btn = document.getElementById('tts-btn');
  const icon = document.getElementById('tts-icon');
  const textElem = document.getElementById('tts-text');

  if (!window.ttsState.synth) {
    alert("आपका ब्राउज़र इस फीचर को सपोर्ट नहीं करता।");
    return;
  }

  if (window.ttsState.isPlaying) {
    window.ttsState.synth.cancel();
    window.ttsState.isPlaying = false;
    icon.innerHTML = '<path d="M11 5L6 9H2v6h4l5 4V5z"></path><path d="M15.54 8.46a5 5 0 0 1 0 7.07"></path><path d="M19.07 4.93a10 10 0 0 1 0 14.14"></path>';
    textElem.innerText = 'ख़बर सुनें';
    btn.classList.remove('bg-red-50', 'text-[#D92C2C]', 'border-[#D92C2C]');
    btn.classList.add('bg-gray-50', 'text-gray-700', 'border-gray-200');
    return;
  }

  // Get article text (title + body)
  const title = document.querySelector('.article-title')?.innerText || '';
  const bodyText = document.querySelector('.article-content')?.innerText || '';
  
  // Clean up text
  const cleanText = (title + ". " + bodyText).replace(/https?:\\/\\/\\S+/g, "").replace(/Share/gi, "");

  window.ttsState.utterance = new SpeechSynthesisUtterance(cleanText);
  window.ttsState.utterance.lang = 'hi-IN';
  window.ttsState.utterance.rate = 1.0;
  
  window.ttsState.utterance.onend = function() {
    window.ttsState.isPlaying = false;
    if(icon) icon.innerHTML = '<path d="M11 5L6 9H2v6h4l5 4V5z"></path><path d="M15.54 8.46a5 5 0 0 1 0 7.07"></path><path d="M19.07 4.93a10 10 0 0 1 0 14.14"></path>';
    if(textElem) textElem.innerText = 'ख़बर सुनें';
    if(btn) {
      btn.classList.remove('bg-red-50', 'text-[#D92C2C]', 'border-[#D92C2C]');
      btn.classList.add('bg-gray-50', 'text-gray-700', 'border-gray-200');
    }
  };

  window.ttsState.synth.speak(window.ttsState.utterance);
  window.ttsState.isPlaying = true;
  
  icon.innerHTML = '<rect x="6" y="4" width="4" height="16"></rect><rect x="14" y="4" width="4" height="16"></rect>';
  textElem.innerText = 'पढ़ना रोकें';
  btn.classList.remove('bg-gray-50', 'text-gray-700', 'border-gray-200');
  btn.classList.add('bg-red-50', 'text-[#D92C2C]', 'border-[#D92C2C]');
};

// Also stop TTS when article is closed
const originalCloseArticle = window.closeArticleView || function(){};
window.closeArticleView = function() {
  if (window.ttsState && window.ttsState.synth) {
    window.ttsState.synth.cancel();
    window.ttsState.isPlaying = false;
  }
  originalCloseArticle();
};
`;

if (!content.includes('window.ttsState')) {
  content += '\n' + ttsLogic;
}

// 2. Inject Button into HTML
const targetHeader = `<div class="flex items-center gap-3 mt-2">
          \${formattedUpdated ? \`<p class="article-date text-gray-600 font-medium text-sm underline">\${formattedUpdated}</p>\` : ''}
          <span id="view-count-\${articleData.id}" class="text-[#D92C2C] font-bold text-sm bg-red-50 px-2 py-0.5 rounded-full">👁 Views: ...</span>
        </div>`;

const replaceHeader = `<div class="flex flex-wrap items-center gap-3 mt-2">
          \${formattedUpdated ? \`<p class="article-date text-gray-600 font-medium text-sm underline">\${formattedUpdated}</p>\` : ''}
          <span id="view-count-\${articleData.id}" class="text-[#D92C2C] font-bold text-sm bg-red-50 px-2 py-0.5 rounded-full border border-red-100">👁 Views: ...</span>
          
          <button id="tts-btn" onclick="window.toggleTTS()" class="flex items-center gap-1.5 px-3 py-1 rounded-full border border-gray-200 bg-gray-50 text-gray-700 font-bold text-xs transition-colors shadow-sm ml-auto cursor-pointer">
            <svg id="tts-icon" xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
              <path d="M11 5L6 9H2v6h4l5 4V5z"></path>
              <path d="M15.54 8.46a5 5 0 0 1 0 7.07"></path>
              <path d="M19.07 4.93a10 10 0 0 1 0 14.14"></path>
            </svg>
            <span id="tts-text">ख़बर सुनें</span>
          </button>
        </div>`;

if (content.includes(targetHeader)) {
  content = content.replace(targetHeader, replaceHeader);
  fs.writeFileSync('src/components/articleView.js', content);
  console.log('patched tts successfully');
} else {
  console.log('Could not find target header');
}
