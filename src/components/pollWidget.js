import { db } from '../firebase.js';
import { doc, getDoc, setDoc, updateDoc, increment } from 'firebase/firestore';
import { escapeHtml } from '../utils/sanitize.js';

// Get or create device ID for non-logged in users
function getDeviceId() {
  let deviceId = 'fallback_' + Math.random().toString(36).substr(2, 9);
  try {
    let stored = localStorage.getItem('janta_device_id');
    if (stored) deviceId = stored;
  if (!deviceId) {
    deviceId = 'device_' + Math.random().toString(36).substr(2, 9) + Date.now().toString(36);
    localStorage.setItem('janta_device_id', deviceId);
    }
  } catch(e) {}
  return deviceId;
}

// Generate a simple hash for poll ID
function hashString(str) {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash;
  }
  return Math.abs(hash).toString(16);
}

export async function renderPoll(container, articleId) {
  const question = container.getAttribute('data-question');
  const optionsRaw = container.getAttribute('data-options');
  if (!question || !optionsRaw) return;
  
  const options = optionsRaw.split(',').map(o => o.trim());
  const pollId = `poll_${articleId}_${hashString(question)}`;
  const deviceId = getDeviceId();
  
  // Create UI shell
  container.innerHTML = `
    <div class="bg-gray-50 border border-gray-200 rounded-xl p-4 my-6 shadow-sm">
      <h3 class="font-bold text-[#1A1A1A] text-lg mb-4">\uD83D\uDDF3\uFE0F ${escapeHtml(question)}</h3>
      <div class="poll-options space-y-3">
        <div class="text-center text-gray-500 text-sm">लोड हो रहा है...</div>
      </div>
    </div>
  `;
  
  const optionsContainer = container.querySelector('.poll-options');
  if (!db) {
    if (optionsContainer) {
      optionsContainer.innerHTML = '<div class="text-gray-500 text-sm">पोल अभी उपलब्ध नहीं है।</div>';
    }
    return;
  }
  const pollRef = doc(db, 'polls', pollId);
  
  try {
    let pollSnap = await getDoc(pollRef);
    let pollData = {};
    
    if (!pollSnap.exists()) {
      // Initialize poll
      let initialVotes = {};
      options.forEach(opt => initialVotes[opt] = 0);
      pollData = { question, options, votes: initialVotes, voters: {} };
      try {
        await setDoc(pollRef, pollData);
      } catch (e) {
        console.warn("Failed to create poll (rules might restrict). Proceeding read-only locally.");
      }
    } else {
      pollData = pollSnap.data();
    }
    
    // Check if current device voted
    const hasVoted = pollData.voters && pollData.voters[deviceId];
    
    function drawUI(data, userVotedFor) {
      let totalVotes = 0;
      if(data && data.votes) Object.values(data.votes).forEach(v => totalVotes += v);
      
      let html = '';
      options.forEach(opt => {
        const votes = (data && data.votes && data.votes[opt]) ? data.votes[opt] : 0;
        const percent = totalVotes > 0 ? Math.round((votes / totalVotes) * 100) : 0;
        const isSelected = userVotedFor === opt;
        
        if (userVotedFor) {
          // Results view
          html += `
            <div class="relative w-full bg-white border ${isSelected ? 'border-[#D92C2C]' : 'border-gray-200'} rounded-lg overflow-hidden h-12 flex items-center px-4 z-10">
              <div class="absolute top-0 left-0 h-full ${isSelected ? 'bg-red-100' : 'bg-gray-100'} transition-all duration-500 z-0" style="width: ${percent}%"></div>
              <div class="relative z-10 flex justify-between w-full">
                <span class="font-medium ${isSelected ? 'text-[#D92C2C]' : 'text-gray-700'}">${escapeHtml(opt)}</span>
                <span class="font-bold ${isSelected ? 'text-[#D92C2C]' : 'text-gray-900'}">${percent}%</span>
              </div>
            </div>
          `;
        } else {
          // Voting view
          html += `
            <button class="w-full bg-white border border-gray-200 hover:border-[#D92C2C] hover:bg-gray-50 rounded-lg h-12 flex items-center justify-between px-4 transition-colors group poll-vote-btn" data-opt="${escapeHtml(opt)}">
              <span class="font-medium text-gray-700 group-hover:text-[#D92C2C]">${escapeHtml(opt)}</span>
              <div class="w-5 h-5 rounded-full border-2 border-gray-300 group-hover:border-[#D92C2C] flex items-center justify-center"></div>
            </button>
          `;
        }
      });
      
      if (userVotedFor) {
        html += `<div class="text-right text-xs text-gray-500 mt-2">कुल वोट: ${totalVotes}</div>`;
      }
      
      optionsContainer.innerHTML = html;
      
      if (!userVotedFor) {
        const btns = optionsContainer.querySelectorAll('.poll-vote-btn');
        btns.forEach(btn => {
          btn.addEventListener('click', async (e) => {
            const selectedOpt = e.currentTarget.getAttribute('data-opt');
            
            // Optimistic UI update
            if(!data.votes) data.votes = {};
            if(!data.votes) data.votes = {};
            if(!data.votes) data.votes = {};
            data.votes[selectedOpt] = (data.votes[selectedOpt] || 0) + 1;
            drawUI(data, selectedOpt);
            
            // Save to Firebase
            try {
              const updates = {};
              updates[`votes.${selectedOpt}`] = increment(1);
              updates[`voters.${deviceId}`] = selectedOpt;
              await updateDoc(pollRef, updates);
            } catch (err) {
              console.error("Error voting:", err);
            }
          });
        });
      }
    }
    
    drawUI(pollData, hasVoted);
    
  } catch (error) {
    console.error("Error loading poll:", error);
    optionsContainer.innerHTML = '<div class="text-red-500 text-sm">पोल लोड करने में समस्या आई।</div>';
  }
}

export function initPollWidgets(articleId) {
  const polls = document.querySelectorAll('.poll-widget');
  polls.forEach(poll => renderPoll(poll, articleId));
}
