const fs = require('fs');
let content = fs.readFileSync('src/components/articleView.js', 'utf8');

const oldTTSLogic = `  window.ttsState.utterance.lang = 'hi-IN';
  window.ttsState.utterance.rate = 1.0;`;

const newTTSLogic = `  window.ttsState.utterance.lang = 'hi-IN';
  
  // Make it sound more like a serious news anchor (slightly slower, slightly deeper pitch)
  window.ttsState.utterance.rate = 0.95; 
  window.ttsState.utterance.pitch = 0.9; 

  // Try to find the best available Hindi voice (Google Network voices sound much more natural)
  const voices = window.speechSynthesis.getVoices();
  if (voices && voices.length > 0) {
    // 1. Try to find a premium/network Google Hindi voice
    let bestVoice = voices.find(v => v.lang.includes('hi-IN') && v.name.includes('Google') && !v.localService);
    // 2. Fallback to any Google Hindi voice
    if (!bestVoice) bestVoice = voices.find(v => v.lang.includes('hi-IN') && v.name.includes('Google'));
    // 3. Fallback to any Hindi voice
    if (!bestVoice) bestVoice = voices.find(v => v.lang.includes('hi-IN'));
    
    if (bestVoice) {
      window.ttsState.utterance.voice = bestVoice;
    }
  }
`;

if (content.includes(oldTTSLogic)) {
  content = content.replace(oldTTSLogic, newTTSLogic);
  fs.writeFileSync('src/components/articleView.js', content);
  console.log('patched tts voice settings');
} else {
  console.log('could not find old tts logic');
}
