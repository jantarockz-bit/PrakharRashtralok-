const fs = require('fs');

const content = `export function openAboutUs() {
  const container = document.getElementById('about-view');
  if (!container) return;
  container.innerHTML = \`
    <div class="sticky top-0 z-10 bg-white/80 backdrop-blur-md shadow-sm flex items-center justify-between px-4 h-14" style="background-color: var(--surface-color); backdrop-filter: blur(20px); -webkit-backdrop-filter: blur(20px);">
      <button onclick="window.closeAboutUs()" class="text-gray-800 p-1 cursor-pointer">
        <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
        </svg>
      </button>
      <h2 class="text-lg font-bold text-[#1A1A1A] truncate max-w-[200px]">About Us</h2>
      <div class="w-8"></div>
    </div>
    
    <div class="px-5 py-8 prose prose-lg prose-gray max-w-none pb-24">
      <h1 class="text-2xl font-bold text-[#D92C2C] mb-6">About Us (हमारे बारे में)</h1>
      
      <h3 class="text-lg font-bold mt-6 mb-2">About Janta Rockz News Network</h3>
      <p class="text-gray-800 mb-4 leading-relaxed font-medium">
        Welcome to Janta Rockz News Network, a trusted and dynamic digital news publication dedicated to bringing you fearless, unbiased, and ground-level journalism. Officially recognized by the Government of India, Janta Rockz operates under the RNI Registration Number: UPMUL/25/A4910.
      </p>
      <p class="text-gray-800 mb-4 leading-relaxed font-medium">
        Headquartered in the historic city of Varanasi, Uttar Pradesh, our mission is to echo the true voice of the public. From local ground reporting to national political coverage, we ensure that every story that matters reaches our readers with total accuracy and transparency.
      </p>

      <h3 class="text-lg font-bold mt-6 mb-2">Our Leadership</h3>
      <p class="text-gray-800 mb-4 leading-relaxed font-medium">
        Janta Rockz was founded with a vision for honest journalism. The organization is officially registered under the name of Archana Rai, who leads our foundational vision. Our newsroom and daily editorial operations are spearheaded by Anurag Singh, our Founder and Deputy Editor-in-Chief, who ensures that our reporting standards remain top-notch and community-focused.
      </p>
    </div>
  \`;
  container.classList.remove('hidden');
  document.body.classList.add('overflow-hidden');
  
  // Update URL for routing
  const url = new URL(window.location);
  url.searchParams.set('page', 'about');
  window.history.pushState({ page: 'about' }, '', url);
  
  // Close the side drawer if it's open
  const drawer = document.getElementById('side-drawer');
  const overlay = document.getElementById('side-drawer-overlay');
  if (drawer && !drawer.classList.contains('-translate-x-full')) {
    drawer.classList.add('-translate-x-full');
    if (overlay) overlay.classList.add('hidden');
    document.body.classList.remove('overflow-hidden');
  }
}

export function closeAboutUs() {
  const container = document.getElementById('about-view');
  if (!container) return;
  container.innerHTML = '';
  container.classList.add('hidden');
  
  // Check if article view is open to avoid re-enabling scrolling
  const articleView = document.getElementById('article-view');
  if (!articleView || articleView.classList.contains('hidden')) {
    document.body.classList.remove('overflow-hidden');
  }
  
  // Update URL for routing
  const url = new URL(window.location);
  url.searchParams.delete('page');
  window.history.pushState({}, '', url);
}

window.openAboutUs = openAboutUs;
window.closeAboutUs = closeAboutUs;

export function openPrivacyPolicy() {
  const container = document.getElementById('about-view');
  if (!container) return;
  container.innerHTML = \`
    <div class="sticky top-0 z-10 bg-white/80 backdrop-blur-md shadow-sm flex items-center justify-between px-4 h-14" style="background-color: var(--surface-color); backdrop-filter: blur(20px); -webkit-backdrop-filter: blur(20px);">
      <button onclick="window.closeAboutUs()" class="text-gray-800 p-1 cursor-pointer" style="-webkit-tap-highlight-color: transparent;">
        <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
        </svg>
      </button>
      <h2 class="text-lg font-bold text-[#1A1A1A] truncate max-w-[200px]">Privacy Policy</h2>
      <div class="w-8"></div>
    </div>
    
    <div class="px-5 py-8 prose prose-lg prose-gray max-w-none pb-24">
      <h1 class="text-2xl font-bold text-[#D92C2C] mb-6">Privacy Policy & Disclaimer</h1>
      
      <p class="text-gray-800 mb-4 leading-relaxed font-medium">
        At Janta Rockz News Network (jantarockz.in), the privacy of our visitors is of extreme importance to us. This privacy policy document outlines the types of personal information received and collected by our site and how it is used.
      </p>
      
      <ul class="list-disc pl-5 mb-4 text-gray-800 leading-relaxed font-medium">
        <li class="mb-2"><strong>Log Files & Analytics:</strong> Like many other web sites, we make use of log files and Google Analytics (GA4) to understand our website traffic and improve user experience. This includes internet protocol (IP) addresses, browser type, and time spent on pages.</li>
        <li class="mb-2"><strong>Cookies and Web Beacons:</strong> We use cookies to store information about visitors' preferences and record user-specific information to customize webpage content.</li>
        <li class="mb-2"><strong>Advertising Partners:</strong> Third-party vendors, including Google (AdSense), use cookies to serve ads based on a user's prior visits to our website. You can opt out of personalized advertising by visiting Google's Ads Settings.</li>
        <li class="mb-2"><strong>Public View Counter:</strong> We use a database to publicly display article view counts. This is anonymous and does not track personal user identities.</li>
      </ul>

      <h3 class="text-lg font-bold mt-6 mb-2">Disclaimer</h3>
      <p class="text-gray-800 mb-4 leading-relaxed font-medium">
        All content provided on this blog is for informational purposes only. Janta Rockz makes no representations as to the accuracy or completeness of any information on this site.
      </p>
    </div>
  \`;
  container.classList.remove('hidden');
  document.body.classList.add('overflow-hidden');
  
  const url = new URL(window.location);
  url.searchParams.set('page', 'privacy');
  window.history.pushState({ page: 'privacy' }, '', url);
  
  const drawer = document.getElementById('side-drawer');
  const overlay = document.getElementById('side-drawer-overlay');
  if (drawer && !drawer.classList.contains('-translate-x-full')) {
    drawer.classList.add('-translate-x-full');
    if (overlay) overlay.classList.add('hidden');
    document.body.classList.remove('overflow-hidden');
  }
}

export function openContactUs() {
  const container = document.getElementById('about-view');
  if (!container) return;
  container.innerHTML = \`
    <div class="sticky top-0 z-10 bg-white/80 backdrop-blur-md shadow-sm flex items-center justify-between px-4 h-14" style="background-color: var(--surface-color); backdrop-filter: blur(20px); -webkit-backdrop-filter: blur(20px);">
      <button onclick="window.closeAboutUs()" class="text-gray-800 p-1 cursor-pointer" style="-webkit-tap-highlight-color: transparent;">
        <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
        </svg>
      </button>
      <h2 class="text-lg font-bold text-[#1A1A1A] truncate max-w-[200px]">Contact Us</h2>
      <div class="w-8"></div>
    </div>
    
    <div class="px-5 py-8 prose prose-lg prose-gray max-w-none pb-24">
      <h1 class="text-2xl font-bold text-[#D92C2C] mb-6">Contact Us (संपर्क करें)</h1>
      
      <h3 class="text-lg font-bold mt-6 mb-2">Get in Touch with Janta Rockz</h3>
      <p class="text-gray-800 mb-6 leading-relaxed font-medium">
        We value our readers and welcome your feedback, news tips, and inquiries.
      </p>
      
      <div class="space-y-4">
        
        <a href="mailto:info@jantarockz.in" class="flex items-center gap-4 p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors" style="border-radius: var(--card-radius, 16px); box-shadow: var(--shadow); -webkit-tap-highlight-color: transparent;">
          <div class="bg-red-100 p-3 rounded-full text-[#D92C2C]">
            <i class="fa-solid fa-envelope text-xl"></i>
          </div>
          <div>
            <div class="text-sm text-gray-500">Email</div>
            <div class="font-bold text-gray-800">info@jantarockz.in</div>
          </div>
        </a>

        <div class="flex items-center gap-4 p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors" style="border-radius: var(--card-radius, 16px); box-shadow: var(--shadow); -webkit-tap-highlight-color: transparent;">
          <div class="bg-red-100 p-3 rounded-full text-[#D92C2C]">
            <i class="fa-solid fa-location-dot text-xl px-1"></i>
          </div>
          <div>
            <div class="text-sm text-gray-500">Headquarters</div>
            <div class="font-bold text-gray-800">Varanasi, Uttar Pradesh, India</div>
          </div>
        </div>

      </div>

      <p class="text-gray-800 mt-6 leading-relaxed font-medium text-sm">
        For official press releases, government media coverage updates, or advertisement inquiries, please reach out to our team via email. We aim to respond to all legitimate queries within 24-48 hours.
      </p>
    </div>
  \`;
  container.classList.remove('hidden');
  document.body.classList.add('overflow-hidden');
  
  const url = new URL(window.location);
  url.searchParams.set('page', 'contact');
  window.history.pushState({ page: 'contact' }, '', url);
  
  const drawer = document.getElementById('side-drawer');
  const overlay = document.getElementById('side-drawer-overlay');
  if (drawer && !drawer.classList.contains('-translate-x-full')) {
    drawer.classList.add('-translate-x-full');
    if (overlay) overlay.classList.add('hidden');
    document.body.classList.remove('overflow-hidden');
  }
}

window.openPrivacyPolicy = openPrivacyPolicy;
window.openContactUs = openContactUs;
`;

fs.writeFileSync('src/components/aboutView.js', content);
