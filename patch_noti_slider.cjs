const fs = require('fs');

// 1. UPDATE DRAWER UI
let drawerCode = fs.readFileSync('src/components/sideDrawer.js', 'utf8');

const oldNotiItem = `<li><a href="#" class="flex items-center justify-between py-3 px-4 transition-all duration-200 active:scale-95 active:opacity-80 active:bg-gray-100 text-[#1A1A1A] font-medium rounded-lg hover:bg-gray-50 transition-colors cursor-pointer" style="-webkit-tap-highlight-color: transparent;" onclick="window.closeDrawer(); window.enableNotifications(); return false;"><div class="flex items-center gap-3"><i class="fa-solid fa-bell text-blue-500 w-5 text-center"></i><span id="noti-btn-text">नोटिफिकेशन चालू करें</span></div></a></li>`;

const newNotiItem = `
        <li>
          <a href="#" class="flex items-center justify-between py-3 px-4 transition-all duration-200 active:scale-95 active:opacity-80 active:bg-gray-100 text-[#1A1A1A] font-medium rounded-lg hover:bg-gray-50 transition-colors cursor-pointer" style="-webkit-tap-highlight-color: transparent;" onclick="window.toggleNotifications(); return false;">
            <div class="flex items-center gap-3">
              <i class="fa-solid fa-bell text-gray-500 w-5 text-center" id="noti-icon"></i>नोटिफिकेशन्स
            </div>
            <div class="w-10 h-5 bg-gray-300 rounded-full relative" id="noti-toggle-bg">
              <div id="noti-toggle-thumb" class="w-4 h-4 bg-white rounded-full absolute top-0.5 left-1 transition-all"></div>
            </div>
          </a>
        </li>
`;

// It might have spaces differently, so let's do a regex or just replace the specific text block.
drawerCode = drawerCode.replace(/<li><a href="#"[^>]+onclick="window\.closeDrawer\(\);\s*window\.enableNotifications\(\);\s*return false;"[^>]*>.*?<\/a><\/li>/gs, newNotiItem.trim());
fs.writeFileSync('src/components/sideDrawer.js', drawerCode);

// 2. UPDATE MAIN.JS LOGIC
let mainCode = fs.readFileSync('src/main.js', 'utf8');

// Replace old enableNotifications logic
const oldLogicRegex = /window\.enableNotifications = async function\(\) \{.*?\n\};\n\n\/\/ Check if already enabled and run silent setup\nif \(localStorage\.getItem\('janta_notifications_enabled'\) === 'true'\) \{\n  requestNotificationPermission\(\)\.catch\(console\.error\);\n\}/s;

const newLogic = `
window.toggleNotifications = async function() {
  const isEnabled = localStorage.getItem('janta_notifications_enabled') === 'true';
  
  if (!isEnabled) {
    // Turn ON
    const result = await requestNotificationPermission();
    if (result) {
      localStorage.setItem('janta_notifications_enabled', 'true');
      window.updateNotificationUI(true);
      alert('नोटिफिकेशन्स सफलतापूर्वक चालू हो गए हैं!');
    } else {
      alert('नोटिफिकेशन चालू करने में कोई समस्या आई। कृपया ब्राउज़र सेटिंग्स में (Site Settings) जाकर परमिशन (Notifications -> Allow) दें।');
    }
  } else {
    // Turn OFF (Locally disables popups & state)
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

// Initial setup
document.addEventListener('DOMContentLoaded', () => {
  setTimeout(() => {
    const isEnabled = localStorage.getItem('janta_notifications_enabled') === 'true';
    if (window.updateNotificationUI) window.updateNotificationUI(isEnabled);
    if (isEnabled) {
      requestNotificationPermission().catch(console.error);
    }
  }, 150);
});
`;

mainCode = mainCode.replace(oldLogicRegex, newLogic);
fs.writeFileSync('src/main.js', mainCode);

console.log("Patched successfully");
