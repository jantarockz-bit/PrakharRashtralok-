const fs = require('fs');

let mainCode = fs.readFileSync('src/main.js', 'utf8');

const newToggleLogic = `
window.toggleNotifications = async function() {
  if (window.self !== window.top) {
    alert('नोटिफिकेशन चालू करने के लिए कृपया इस ऐप को नए टैब (New Tab) में खोलें। (Preview window में सुरक्षा कारणों से ब्राउज़र इसे ब्लॉक कर देता है)');
    return;
  }

  const isEnabled = localStorage.getItem('janta_notifications_enabled') === 'true';
  
  if (!isEnabled) {
    // Turn ON
    const result = await requestNotificationPermission();
    if (result) {
      localStorage.setItem('janta_notifications_enabled', 'true');
      window.updateNotificationUI(true);
      alert('नोटिफिकेशन्स सफलतापूर्वक चालू हो गए हैं!');
    } else {
      alert('नोटिफिकेशन चालू करने में कोई समस्या आई। कृपया सुनिश्चित करें कि आपने ब्राउज़र सेटिंग्स में परमिशन (Allow) दी है।');
    }
  } else {
    // Turn OFF
    localStorage.setItem('janta_notifications_enabled', 'false');
    window.updateNotificationUI(false);
    alert('नोटिफिकेशन्स म्यूट कर दिए गए हैं।');
  }
};

window.updateNotificationUI = function(isEnabled) {
  const thumb = document.getElementById('noti-toggle-thumb');
  const bg = document.getElementById('noti-toggle-bg');
  const icon = document.getElementById('noti-icon');
  
  if (isEnabled) {
    if (thumb) thumb.style.left = 'calc(100% - 1.25rem)';
    if (bg) { bg.classList.remove('bg-gray-300'); bg.classList.add('bg-[#D92C2C]'); }
    if (icon) { icon.classList.add('text-[#D92C2C]'); icon.classList.remove('text-gray-500'); }
  } else {
    if (thumb) thumb.style.left = '0.25rem';
    if (bg) { bg.classList.add('bg-gray-300'); bg.classList.remove('bg-[#D92C2C]'); }
    if (icon) { icon.classList.remove('text-[#D92C2C]'); icon.classList.add('text-gray-500'); }
  }
};

window.showAutoNotiPrompt = function() {
  // If already prompted or enabled, do nothing
  if (localStorage.getItem('janta_notifications_prompted') === 'true' || localStorage.getItem('janta_notifications_enabled') === 'true') {
    return;
  }
  
  // Do not prompt inside an iframe to prevent bad UX
  if (window.self !== window.top) {
    return;
  }

  const banner = document.createElement('div');
  banner.id = 'auto-noti-banner';
  banner.className = 'fixed bottom-4 left-4 right-4 bg-white rounded-xl shadow-2xl border border-gray-100 p-4 z-50 transform translate-y-24 transition-transform duration-500 flex flex-col gap-3';
  banner.innerHTML = \`
    <div class="flex items-start gap-3">
      <div class="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center flex-shrink-0">
        <i class="fa-solid fa-bell text-[#D92C2C] text-lg"></i>
      </div>
      <div>
        <h4 class="font-bold text-[#1A1A1A]">ताज़ा ख़बरें पाना चाहते हैं?</h4>
        <p class="text-xs text-gray-500 mt-1">ब्रेकिंग न्यूज़ और अहम अपडेट्स की जानकारी सबसे पहले पाएं।</p>
      </div>
    </div>
    <div class="flex gap-2 w-full mt-1">
      <button onclick="window.dismissNotiPrompt()" class="flex-1 py-2 rounded-lg font-bold text-gray-500 bg-gray-100 hover:bg-gray-200 text-sm">नहीं, धन्यवाद</button>
      <button onclick="window.acceptNotiPrompt()" class="flex-1 py-2 rounded-lg font-bold text-white bg-[#D92C2C] hover:bg-red-700 text-sm shadow-md shadow-red-200">चालू करें</button>
    </div>
  \`;
  document.body.appendChild(banner);
  
  // Slide up animation
  setTimeout(() => {
    banner.classList.remove('translate-y-24');
  }, 3000);
};

window.dismissNotiPrompt = function() {
  localStorage.setItem('janta_notifications_prompted', 'true');
  const banner = document.getElementById('auto-noti-banner');
  if(banner) {
    banner.classList.add('translate-y-32', 'opacity-0');
    setTimeout(() => banner.remove(), 500);
  }
};

window.acceptNotiPrompt = function() {
  window.dismissNotiPrompt();
  window.toggleNotifications();
};

// Replace the old Initial setup block
`;

// regex to replace everything from window.toggleNotifications = to the end of the file
const startIdx = mainCode.indexOf('window.toggleNotifications =');
if (startIdx !== -1) {
    mainCode = mainCode.substring(0, startIdx);
}

mainCode += newToggleLogic;

mainCode += `
document.addEventListener('DOMContentLoaded', () => {
  setTimeout(() => {
    const isEnabled = localStorage.getItem('janta_notifications_enabled') === 'true';
    if (window.updateNotificationUI) window.updateNotificationUI(isEnabled);
    
    if (isEnabled) {
      requestNotificationPermission().catch(console.error);
    } else {
      window.showAutoNotiPrompt();
    }
  }, 150);
});
`;

fs.writeFileSync('src/main.js', mainCode);
console.log("Fixed main logic");
