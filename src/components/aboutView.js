function renderSubpageHeader(title) {
  return `
    <div class="sticky top-0 z-10 bg-white/80 backdrop-blur-md shadow-sm flex items-center justify-between px-4 h-14 border-b border-gray-100" style="background-color: var(--surface-color); backdrop-filter: blur(20px); -webkit-backdrop-filter: blur(20px);">
      <button onclick="window.closeAboutUs()" aria-label="Back" class="text-gray-800 p-1 cursor-pointer" style="-webkit-tap-highlight-color: transparent;">
        <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
        </svg>
      </button>
      <h2 class="text-lg font-bold text-[#1A1A1A] truncate max-w-[240px]">${title}</h2>
      <div class="w-8"></div>
    </div>
  `;
}

function closeDrawerIfOpen() {
  const drawer = document.getElementById('side-drawer');
  const overlay = document.getElementById('side-drawer-overlay');
  if (drawer && !drawer.classList.contains('-translate-x-full')) {
    drawer.classList.add('-translate-x-full');
    if (overlay) overlay.classList.add('hidden');
  }
}

export function openAboutUs() {
  const container = document.getElementById('about-view');
  if (!container) return;
  container.innerHTML = `
    ${renderSubpageHeader('About Us')}
    
    <div class="px-5 py-8 prose prose-lg prose-gray max-w-3xl mx-auto pb-24">
      <div class="mb-6">
        <span class="inline-block px-3 py-1 rounded-full text-xs font-bold bg-red-100 text-[#D92C2C] mb-2">
          RNI No: UPBIL/26/A9096
        </span>
        <h1 class="text-2xl font-bold text-[#D92C2C] mb-2">हमारे बारे में (About Us)</h1>
        <h2 class="text-xl font-bold text-[#1A1A1A]">प्रखर राष्ट्रलोक हिन्दी दैनिक अखबार</h2>
      </div>
      
      <p class="text-gray-800 mb-4 leading-relaxed font-medium">
        <strong>प्रखर राष्ट्रलोक हिन्दी दैनिक अखबार</strong> एक विश्वसनीय, निष्पक्ष और जन-सरोकार से जुड़ा समाचार प्रकाशन एवं डिजिटल न्यूज़ पोर्टल है। भारत सरकार के समाचार पत्रों के पंजीयक (RNI) द्वारा पंजीकृत (RNI संख्या: <strong>UPBIL/26/A9096</strong>) यह संस्थान समाज की सच्ची आवाज़ और जमीनी हकीकत को पाठकों तक पहुँचाने के लिए समर्पित है।
      </p>
      <p class="text-gray-800 mb-6 leading-relaxed font-medium">
        <strong>बाराबंकी, उत्तर प्रदेश</strong> से संचालित हमारे न्यूज़ नेटवर्क का उद्देश्य स्थानीय, प्रादेशिक और राष्ट्रीय खबरों को पूरी सत्यता, पारदर्शिता और तेज़ी के साथ आप तक पहुँचाना है।
      </p>

      <h3 class="text-lg font-bold text-[#1A1A1A] mt-6 mb-3">संपादकीय नेतृत्व एवं विवरण</h3>
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
        <div class="p-4 bg-white border border-gray-200 rounded-xl shadow-sm">
          <div class="text-xs text-gray-500 font-medium">संपादक (Editor)</div>
          <div class="text-base font-bold text-[#1A1A1A] mt-0.5">मो आसिफ</div>
        </div>
        <div class="p-4 bg-white border border-gray-200 rounded-xl shadow-sm">
          <div class="text-xs text-gray-500 font-medium">सह संपादक (Co-Editor)</div>
          <div class="text-base font-bold text-[#1A1A1A] mt-0.5">ऋषभ सैनी</div>
        </div>
        <div class="p-4 bg-white border border-gray-200 rounded-xl shadow-sm">
          <div class="text-xs text-gray-500 font-medium">RNI पंजीकरण संख्या</div>
          <div class="text-base font-bold text-[#1A1A1A] mt-0.5">UPBIL/26/A9096</div>
        </div>
        <div class="p-4 bg-white border border-gray-200 rounded-xl shadow-sm">
          <div class="text-xs text-gray-500 font-medium">संपर्क सूत्र</div>
          <a href="tel:8381937371" class="text-base font-bold text-[#D92C2C] mt-0.5 inline-block">8381937371</a>
        </div>
      </div>

      <div class="p-4 bg-white border border-gray-200 rounded-xl shadow-sm">
        <div class="text-xs text-gray-500 font-medium">कार्यालय का पता</div>
        <div class="text-base font-bold text-[#1A1A1A] mt-0.5">बाराबंकी, उत्तर प्रदेश, भारत</div>
      </div>
    </div>
  `;
  container.classList.remove('hidden');
  document.body.classList.add('overflow-hidden');
  
  const url = new URL(window.location);
  url.searchParams.set('page', 'about');
  window.history.pushState({ page: 'about' }, '', url);
  
  closeDrawerIfOpen();
}

export function closeAboutUs() {
  const container = document.getElementById('about-view');
  if (!container) return;
  container.innerHTML = '';
  container.classList.add('hidden');
  
  const articleView = document.getElementById('article-view');
  if (!articleView || articleView.classList.contains('hidden')) {
    document.body.classList.remove('overflow-hidden');
  }
  
  const url = new URL(window.location);
  url.searchParams.delete('page');
  window.history.pushState({}, '', url);
}

window.openAboutUs = openAboutUs;
window.closeAboutUs = closeAboutUs;

export function openPrivacyPolicy() {
  const container = document.getElementById('about-view');
  if (!container) return;
  container.innerHTML = `
    ${renderSubpageHeader('Privacy Policy')}
    
    <div class="px-5 py-8 prose prose-lg prose-gray max-w-3xl mx-auto pb-24">
      <h1 class="text-2xl font-bold text-[#D92C2C] mb-2">Privacy Policy & Disclaimer</h1>
      <p class="text-sm font-semibold text-gray-600 mb-6">प्रखर राष्ट्रलोक हिन्दी दैनिक अखबार (RNI: UPBIL/26/A9096) • बाराबंकी, उत्तर प्रदेश</p>
      
      <p class="text-gray-800 mb-4 leading-relaxed font-medium">
        <strong>प्रखर राष्ट्रलोक हिन्दी दैनिक अखबार</strong> में हमारे पाठकों की गोपनीयता (Privacy) हमारे लिए अत्यंत महत्वपूर्ण है। यह गोपनीयता नीति बताती है कि हमारी वेबसाइट/ऐप पर कौन-सी जानकारी एकत्र की जाती है और उसका उपयोग कैसे किया जाता है।
      </p>
      
      <ul class="list-disc pl-5 mb-6 text-gray-800 leading-relaxed font-medium space-y-2">
        <li><strong>Log Files & Analytics:</strong> वेबसाइट ट्रैफ़िक और पाठक अनुभव बेहतर बनाने के लिए हम सामान्य लॉग फ़ाइलों और Google Analytics का उपयोग करते हैं (जैसे ब्राउज़र प्रकार और पेज पर बिताया गया समय)।</li>
        <li><strong>Cookies:</strong> पाठकों की प्राथमिकताएँ (जैसे डार्क मोड और सेव किए गए आर्टिकल) सुरक्षित रखने के लिए ब्राउज़र स्टोरेज/कुकीज़ का उपयोग किया जाता है।</li>
        <li><strong>Advertising Partners:</strong> विज्ञापन दिखाने के लिए थर्ड-पार्टी पार्टनर्स (जैसे Google AdSense) कुकीज़ का उपयोग कर सकते हैं। आप Google Ads Settings से इसे नियंत्रित कर सकते हैं।</li>
        <li><strong>Public View Counter:</strong> समाचारों के व्यूज़ दिखाने के लिए गुमनाम (anonymous) व्यू काउंटर का उपयोग होता है, जिससे किसी भी व्यक्ति की निजी पहचान ट्रैक नहीं होती।</li>
      </ul>

      <h3 class="text-lg font-bold text-[#1A1A1A] mt-6 mb-2">अस्वीकरण (Disclaimer)</h3>
      <p class="text-gray-800 mb-4 leading-relaxed font-medium">
        इस पोर्टल पर प्रकाशित सभी समाचार और सामग्री केवल सूचना एवं जन-जागरूकता के उद्देश्य से प्रस्तुत की जाती है। किसी भी समाचार, शिकायत या गोपनीयता संबंधी प्रश्न के लिए आप हमारे संपादकीय कार्यालय (बाराबंकी, उत्तर प्रदेश) से संपर्क सूत्र <strong>8381937371</strong> पर संपर्क कर सकते हैं।
      </p>

      <div class="p-4 bg-white border border-gray-200 rounded-xl shadow-sm mt-6 text-sm text-gray-700">
        <div><strong>संपादक:</strong> मो आसिफ | <strong>सह संपादक:</strong> ऋषभ सैनी</div>
        <div class="mt-1"><strong>RNI:</strong> UPBIL/26/A9096 | <strong>संपर्क सूत्र:</strong> <a href="tel:8381937371" class="text-[#D92C2C] font-bold">8381937371</a></div>
      </div>
    </div>
  `;
  container.classList.remove('hidden');
  document.body.classList.add('overflow-hidden');
  
  const url = new URL(window.location);
  url.searchParams.set('page', 'privacy');
  window.history.pushState({ page: 'privacy' }, '', url);
  
  closeDrawerIfOpen();
}

export function openContactUs() {
  const container = document.getElementById('about-view');
  if (!container) return;
  container.innerHTML = `
    ${renderSubpageHeader('Contact Us')}
    
    <div class="px-5 py-8 prose prose-lg prose-gray max-w-3xl mx-auto pb-24">
      <h1 class="text-2xl font-bold text-[#D92C2C] mb-2">संपर्क करें (Contact Us)</h1>
      <h2 class="text-lg font-bold text-[#1A1A1A] mb-3">प्रखर राष्ट्रलोक हिन्दी दैनिक अखबार</h2>
      
      <p class="text-gray-800 mb-6 leading-relaxed font-medium">
        समाचार, प्रेस विज्ञप्ति, विज्ञापन या किसी भी सुझाव के लिए आप हमारे बाराबंकी संपादकीय कार्यालय से सीधे संपर्क कर सकते हैं।
      </p>
      
      <div class="space-y-4">
        <a href="tel:8381937371" class="flex items-center gap-4 p-4 bg-white border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors shadow-sm" style="border-radius: var(--card-radius, 16px); -webkit-tap-highlight-color: transparent;">
          <div class="bg-red-100 p-3 rounded-full text-[#D92C2C] shrink-0">
            <i class="fa-solid fa-phone text-xl"></i>
          </div>
          <div>
            <div class="text-sm text-gray-500">संपर्क सूत्र (Contact Number)</div>
            <div class="font-bold text-gray-800 text-lg">8381937371</div>
          </div>
        </a>

        <div class="flex items-center gap-4 p-4 bg-white border border-gray-200 rounded-xl shadow-sm" style="border-radius: var(--card-radius, 16px);">
          <div class="bg-red-100 p-3 rounded-full text-[#D92C2C] shrink-0">
            <i class="fa-solid fa-user-pen text-xl"></i>
          </div>
          <div>
            <div class="text-sm text-gray-500">संपादकीय टीम</div>
            <div class="font-bold text-gray-800">संपादक: मो आसिफ</div>
            <div class="font-semibold text-gray-700 text-sm mt-0.5">सह संपादक: ऋषभ सैनी</div>
          </div>
        </div>

        <div class="flex items-center gap-4 p-4 bg-white border border-gray-200 rounded-xl shadow-sm" style="border-radius: var(--card-radius, 16px);">
          <div class="bg-red-100 p-3 rounded-full text-[#D92C2C] shrink-0">
            <i class="fa-solid fa-newspaper text-xl"></i>
          </div>
          <div>
            <div class="text-sm text-gray-500">पंजीकरण विवरण (RNI)</div>
            <div class="font-bold text-gray-800">UPBIL/26/A9096</div>
          </div>
        </div>

        <div class="flex items-center gap-4 p-4 bg-white border border-gray-200 rounded-xl shadow-sm" style="border-radius: var(--card-radius, 16px);">
          <div class="bg-red-100 p-3 rounded-full text-[#D92C2C] shrink-0">
            <i class="fa-solid fa-location-dot text-xl px-1"></i>
          </div>
          <div>
            <div class="text-sm text-gray-500">पता (Address)</div>
            <div class="font-bold text-gray-800">बाराबंकी, उत्तर प्रदेश, भारत</div>
          </div>
        </div>
      </div>
    </div>
  `;
  container.classList.remove('hidden');
  document.body.classList.add('overflow-hidden');
  
  const url = new URL(window.location);
  url.searchParams.set('page', 'contact');
  window.history.pushState({ page: 'contact' }, '', url);
  
  closeDrawerIfOpen();
}

window.openPrivacyPolicy = openPrivacyPolicy;
window.openContactUs = openContactUs;
