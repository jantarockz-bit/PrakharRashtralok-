const fs = require('fs');
let code = fs.readFileSync('src/main.js', 'utf8');

const profileLogic = `
window.openProfile = function() {
  const profilePopup = document.getElementById('profile-popup');
  if (profilePopup) {
    profilePopup.classList.remove('hidden');
  }
};
`;

if (!code.includes('window.openProfile =')) {
  code = profileLogic + '\n' + code;
  fs.writeFileSync('src/main.js', code);
}
