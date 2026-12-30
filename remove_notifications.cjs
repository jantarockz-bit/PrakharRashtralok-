const fs = require('fs');

// --- 1. Clean src/main.js ---
let mainCode = fs.readFileSync('src/main.js', 'utf8');

// Remove import
mainCode = mainCode.replace("import { requestNotificationPermission } from './components/notifications.js';\n", '');

// Find the start of window.toggleNotifications and cut everything after it
const startIdx = mainCode.indexOf('window.toggleNotifications =');
if (startIdx !== -1) {
    mainCode = mainCode.substring(0, startIdx);
}
fs.writeFileSync('src/main.js', mainCode.trim() + '\n');


// --- 2. Clean src/components/sideDrawer.js ---
let drawerCode = fs.readFileSync('src/components/sideDrawer.js', 'utf8');

const notiItemRegex = /<li>\s*<a href="#" class="flex items-center justify-between py-3 px-4 transition-all duration-200 active:scale-95 active:opacity-80 active:bg-gray-100 text-\[#1A1A1A\] font-medium rounded-lg hover:bg-gray-50 transition-colors cursor-pointer" style="-webkit-tap-highlight-color: transparent;" onclick="window\.toggleNotifications\(\);\s*return false;">.*?<\/a>\s*<\/li>/gs;

drawerCode = drawerCode.replace(notiItemRegex, '');
fs.writeFileSync('src/components/sideDrawer.js', drawerCode);

console.log('Notification code removed from main.js and sideDrawer.js');
