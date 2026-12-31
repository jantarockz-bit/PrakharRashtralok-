import { auth, provider, db } from '../firebase.js';
import { signInWithPopup, signOut, onAuthStateChanged, updateProfile } from 'firebase/auth';
import { doc, setDoc } from 'firebase/firestore';
import { escapeHtml, sanitizeSafeUrl } from '../utils/sanitize.js';

const getInitials = (name) => {
  if (!name) return "👤";
  const parts = name.trim().split(" ");
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
  return name.substring(0, 2).toUpperCase();
};

export function renderProfilePopup() {
  return `
    <div class="bg-white w-full max-w-sm rounded-2xl shadow-2xl overflow-hidden relative" id="profile-card">
      <button id="close-profile" class="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition-colors p-1 cursor-pointer z-10">
        <svg class="w-6 h-6" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12"></path></svg>
      </button>
      
      <div id="profile-content" class="p-6 flex flex-col items-center min-h-[220px] justify-center">
        <!-- Auth content will be injected here -->
        <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-[#D92C2C]"></div>
      </div>
    </div>
  `;
}

export function initProfilePopup() {
  const profilePopup = document.getElementById('profile-popup');
  const closeBtn = document.getElementById('close-profile');
  const profileCard = document.getElementById('profile-card');
  const profileContent = document.getElementById('profile-content');
  
  if (!profilePopup || !closeBtn || !profileCard || !profileContent) return;

  // Close on 'X' button click
  closeBtn.addEventListener('click', () => {
    profilePopup.classList.add('hidden');
  });

  // Close when clicking outside the profile card
  profilePopup.addEventListener('click', (e) => {
    if (!profileCard.contains(e.target)) {
      profilePopup.classList.add('hidden');
    }
  });

  if (!auth) {
    profileContent.innerHTML = `
      <div class="text-center space-y-2 py-4">
        <h2 class="text-lg font-bold text-[#1A1A1A]">प्रखर राष्ट्रलोक</h2>
        <p class="text-sm text-gray-500">लॉगिन सुविधा शीघ्र उपलब्ध होगी।</p>
      </div>
    `;
    return;
  }

  // Firebase auth listener
  onAuthStateChanged(auth, (user) => {
    if (user) {
      if (!user.displayName) {
        // Needs profile
        profileContent.innerHTML = `
          <h2 class="text-xl font-bold text-[#1A1A1A] mb-4 text-center">Complete Your Profile</h2>
          <form id="profile-form" class="w-full space-y-4">
            <input type="text" id="profile-name" placeholder="Full Name" required class="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#D92C2C] text-[#1A1A1A]" />
            <select id="profile-gender" required class="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#D92C2C] text-[#1A1A1A] bg-white">
              <option value="" disabled selected>Select Gender</option>
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Other">Other</option>
            </select>
            <input type="text" id="profile-city" placeholder="City" required class="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#D92C2C] text-[#1A1A1A]" />
            <button type="submit" class="w-full py-3 bg-[#D92C2C] rounded-xl text-white font-bold text-sm hover:bg-red-700 transition-colors cursor-pointer">
              Save Profile
            </button>
          </form>
        `;

        document.getElementById('profile-form').addEventListener('submit', async (e) => {
          e.preventDefault();
          const name = document.getElementById('profile-name').value.trim();
          const gender = document.getElementById('profile-gender').value;
          const city = document.getElementById('profile-city').value.trim();

          try {
            await updateProfile(auth.currentUser, { displayName: name });
            await setDoc(doc(db, "users", auth.currentUser.uid), {
              name,
              gender,
              city
            });
            window.location.reload();
          } catch (error) {
            alert("प्रोफाइल सेव करने में समस्या आई: " + error.message);
          }
        });
      } else {
        // User is signed in and has profile
        const safePhotoUrl = sanitizeSafeUrl(user.photoURL);
        profileContent.innerHTML = `
          ${safePhotoUrl ? 
            `<img src="${escapeHtml(safePhotoUrl)}" class="profile-img w-20 h-20 rounded-full mx-auto mb-4 object-cover" alt="Profile" />` : 
            `<div class="default-avatar">${escapeHtml(getInitials(user.displayName))}</div>`
          }
          <h2 class="text-xl font-bold text-[#1A1A1A] text-center">${escapeHtml(user.displayName)}</h2>
          <p class="text-sm text-gray-500 font-medium mb-6 text-center">${escapeHtml(user.email || '')}</p>
          
          <div class="w-full space-y-3">
            <button id="logout-btn" class="w-full py-3 bg-[#D92C2C] rounded-xl text-white font-bold text-sm hover:bg-red-700 transition-colors cursor-pointer flex items-center justify-center gap-2">
              Logout
            </button>
          </div>
        `;

        document.getElementById('logout-btn').addEventListener('click', async () => {
          try {
            await signOut(auth);
          } catch (error) {
            console.error("Error signing out", error);
          }
        });
      }
    } else {
      // User is signed out
      const renderLoggedOut = () => {
        profileContent.innerHTML = `
          <div class="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center mb-4 overflow-hidden border border-red-100">
            <svg class="w-8 h-8 text-[#D92C2C]" fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z"></path></svg>
          </div>
          <h2 class="text-xl font-bold text-[#1A1A1A] mb-1.5 text-center">प्रखर राष्ट्रलोक</h2>
          <p class="text-sm text-gray-500 font-medium mb-6 text-center">अपनी पसंद और सेव की गई ख़बरें सिंक करने के लिए Google से लॉगिन करें।</p>
          
          <div class="w-full space-y-3">
            <button id="login-btn" class="w-full py-3 px-4 bg-white border border-gray-300 shadow-sm rounded-xl text-[#1A1A1A] font-bold text-sm hover:bg-gray-50 transition-colors cursor-pointer flex items-center justify-center gap-3">
              <svg class="w-5 h-5 shrink-0" viewBox="0 0 24 24">
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
              </svg>
              Continue with Google
            </button>
            <p id="login-error" class="hidden text-xs text-red-600 text-center font-medium bg-red-50 border border-red-200 rounded-lg px-3 py-2"></p>
          </div>
        `;

        const loginBtn = document.getElementById('login-btn');
        const loginError = document.getElementById('login-error');

        loginBtn.addEventListener('click', async () => {
          loginError.classList.add('hidden');
          loginBtn.disabled = true;
          try {
            await signInWithPopup(auth, provider);
          } catch (error) {
            console.error("Error signing in with Google:", error);
            let msg = "Google लॉगिन में समस्या आई। कृपया पुनः प्रयास करें।";
            if (error && error.code === 'auth/unauthorized-domain') {
              msg = "यह डोमेन अभी Firebase Authorized Domains में जुड़ा नहीं है।";
            } else if (error && error.code === 'auth/popup-blocked') {
              msg = "ब्राउज़र ने लॉगिन पॉपअप ब्लॉक कर दिया है, कृपया पॉपअप की अनुमति दें।";
            } else if (error && error.code === 'auth/popup-closed-by-user') {
              msg = "लॉगिन पॉपअप बंद कर दिया गया।";
            }
            loginError.textContent = msg;
            loginError.classList.remove('hidden');
          } finally {
            loginBtn.disabled = false;
          }
        });
      };
      
      renderLoggedOut();
    }
  });
}

