import { parseCustomTags, renderColoredTitle, stripCustomTags, formatOrganicViews, parseSocialLinks, parseImageCaptions, formatHindiDate, parsePolls } from '../utils/textParser.js';
import { initPollWidgets } from './pollWidget.js';
import { fetchSpecificArticle } from './newsFeed.js';
import { incrementArticleView, useLiveViewCount } from '../utils/viewTracker.js';
import { BLOGGER_BLOG_ID, BLOGGER_API_KEY } from '../config/blogger.js';

export function openArticle(articleData) {
  const container = document.getElementById('article-view');
  if (!container) return;

  // 1. Remove All Delays: Trigger instant unrestricted increment API
  incrementArticleView(articleData.id);

  const contentHtml = articleData.htmlContent || '';

  let isLiveBlog = false;
  let liveBadgeHtml = '';
  if (articleData.labels) {
    const lowerLabels = articleData.labels.map(l => l.toLowerCase());
    if (lowerLabels.includes('live') || lowerLabels.includes('breaking')) {
      isLiveBlog = true;
      liveBadgeHtml = `<span class="live-badge">🔴 LIVE</span>`;
    }
  }

  let formattedUpdated = '';
  if (articleData.updated) {
     formattedUpdated = formatHindiDate(articleData.updated);
     
  }

  container.innerHTML = `
    <div class="sticky top-0 z-10 bg-white shadow-sm flex items-center justify-between px-4 h-14">
      <button onclick="window.closeArticleView()" class="text-gray-800 p-1 cursor-pointer">
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6"/></svg>
      </button>
      <div class="flex items-center gap-2">
        <button id="bookmark-btn-${articleData.id}" onclick="window.toggleBookmark(event, '${articleData.id}', '${encodeURIComponent(stripCustomTags(articleData.title))}', '${articleData.thumbnail || ''}')" aria-label="Bookmark article" class="text-gray-800 hover:text-black px-2 py-1.5 rounded-full hover:bg-gray-100 transition-colors cursor-pointer flex items-center justify-center">
          <svg class="w-5 h-5 \${window.isBookmarked('${articleData.id}') ? 'fill-[#D92C2C] text-[#D92C2C]' : 'fill-none text-gray-800'}" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" stroke-linecap="round" stroke-linejoin="round">
            <path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z"></path>
          </svg>
        </button>
        <button onclick="window.handleNativeShare(event, '${encodeURIComponent(stripCustomTags(articleData.title))}', '${articleData.id}')" aria-label="Share article" class="text-gray-800 hover:text-black px-3 py-1.5 rounded-full hover:bg-gray-100 transition-colors cursor-pointer flex items-center gap-1.5 text-xs font-bold bg-gray-100">
        <svg class="w-4 h-4 text-gray-800 stroke-[2.5]" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24" stroke-linecap="round" stroke-linejoin="round">
          <circle cx="18" cy="5" r="3"></circle>
          <circle cx="6" cy="12" r="3"></circle>
          <circle cx="18" cy="19" r="3"></circle>
          <line x1="8.59" y1="13.51" x2="15.42" y2="17.49"></line>
          <line x1="15.41" y1="6.51" x2="8.59" y2="10.49"></line>
        </svg>
        Share</button></div></div><div class="px-4 py-5">
      <div class="article-header mb-2">
        <h1 class="article-title text-2xl font-bold text-[#1A1A1A] leading-tight mb-1">
          ${liveBadgeHtml} ${renderColoredTitle(articleData.title)}
        </h1>
        <div class="flex flex-wrap items-center gap-3 mt-2">
          ${formattedUpdated ? `<p class="article-date text-gray-600 font-medium text-sm underline">${formattedUpdated}</p>` : ''}
          <span id="view-count-${articleData.id}" class="flex items-center gap-1 text-[#D92C2C] font-bold text-sm bg-red-50 px-2 py-0.5 rounded-full border border-red-100"><svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" class="inline-block"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg> <span>Views: ...</span></span>
          
          <button id="tts-btn" onclick="window.toggleTTS()" class="flex items-center gap-1.5 px-3 py-1 rounded-full border border-gray-200 bg-gray-50 text-gray-700 font-bold text-xs transition-colors shadow-sm ml-auto cursor-pointer">
            <svg id="tts-icon" xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
              <path d="M11 5L6 9H2v6h4l5 4V5z"></path>
              <path d="M15.54 8.46a5 5 0 0 1 0 7.07"></path>
              <path d="M19.07 4.93a10 10 0 0 1 0 14.14"></path>
            </svg>
            <span id="tts-text">ख़बर सुनें</span>
          </button>
        </div>
      </div>
      
      <div class="article-content text-base text-gray-800 leading-relaxed overflow-x-hidden break-words ${isLiveBlog ? 'live-timeline-container' : ''}">
        ${parseImageCaptions(parsePolls(parseSocialLinks(parseCustomTags(contentHtml))))}
      </div>
      
      <div class="mt-6 flex items-center justify-end border-t border-gray-100 pt-4">
        <button onclick="window.handleNativeShare(event, '${encodeURIComponent(stripCustomTags(articleData.title))}', '${articleData.id}')" class="inline-flex items-center text-gray-800 hover:text-black font-bold text-xs bg-gray-100 hover:bg-gray-200 px-3 py-1 rounded-full transition-colors cursor-pointer">
          <svg class="w-3.5 h-3.5 text-gray-800 mr-1" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="18" cy="5" r="3"></circle>
            <circle cx="6" cy="12" r="3"></circle>
            <circle cx="18" cy="19" r="3"></circle>
            <line x1="8.59" y1="13.51" x2="15.42" y2="17.49"></line>
            <line x1="15.41" y1="6.51" x2="8.59" y2="10.49"></line>
          </svg>
          Share
        </button>
      </div>
      
      <div id="latest-news-container" class="mt-8 border-t border-gray-200 pt-6 hidden">
        <h2 class="text-xl font-bold text-[#D92C2C] mb-4">संबंधित खबरें</h2>
        <div id="latest-news-grid" class="grid grid-cols-1 gap-4 pb-20">
          <div class="p-4 text-center text-gray-500">Loading...</div>
        </div>
      </div>
    </div>
  `;

  container.scrollTo({ top: 0, behavior: 'smooth' });
  window.scrollTo({ top: 0, behavior: 'smooth' });
  container.classList.remove('hidden');
  document.body.classList.add('overflow-hidden');
  
  // Clean up any stray iframes or very large images that might break layout from Blogger HTML
  const contentImages = container.querySelectorAll('.article-content img');
  contentImages.forEach(img => {
    // Skip lightbox for youtube facade thumbnail
    if (img.closest('.youtube-facade')) return;
    
    img.classList.add('w-full', 'h-auto', 'rounded', 'mt-2', 'mb-4', 'shadow-sm', 'cursor-pointer');
    img.addEventListener('click', (e) => {
      e.preventDefault();
      window.openLightbox(img.src);
    });
  });
  
  const contentIframes = container.querySelectorAll('.article-content iframe');
  contentIframes.forEach(iframe => {
    iframe.classList.add('w-full', 'max-w-full', 'aspect-video', 'rounded-lg', 'my-4');
    if (!iframe.style.aspectRatio && !iframe.getAttribute('aspect-ratio')) {
      iframe.style.aspectRatio = '16 / 9';
      iframe.style.height = 'auto';
    }
  });

  // Dynamically execute <script> tags injected from Blogger HTML (Twitter, Instagram, Facebook, etc.)
  const contentScripts = container.querySelectorAll('.article-content script');
  contentScripts.forEach(oldScript => {
    const newScript = document.createElement('script');
    Array.from(oldScript.attributes).forEach(attr => newScript.setAttribute(attr.name, attr.value));
    if (oldScript.innerHTML) {
      newScript.innerHTML = oldScript.innerHTML;
    }
    oldScript.parentNode.replaceChild(newScript, oldScript);
  });

  // Re-trigger social media parser widgets if SDKs are already loaded
  if (window.twttr && window.twttr.widgets) {
    window.twttr.widgets.load(container.querySelector('.article-content'));
  } else if (contentHtml.includes('twitter.com') || contentHtml.includes('x.com')) {
    const s = document.createElement('script');
    s.src = 'https://platform.twitter.com/widgets.js';
    s.async = true;
    s.onload = () => {
      if (window.twttr && window.twttr.widgets) {
        window.twttr.widgets.load(container.querySelector('.article-content'));
      }
    };
    document.body.appendChild(s);
  }

  if (window.instgrm && window.instgrm.Embeds) {
    window.instgrm.Embeds.process();
  } else if (contentHtml.includes('instagram.com')) {
    const s = document.createElement('script');
    s.src = 'https://www.instagram.com/embed.js';
    s.async = true;
    s.onload = () => {
      if (window.instgrm && window.instgrm.Embeds) {
        window.instgrm.Embeds.process();
      }
    };
    document.body.appendChild(s);
  }

  if (window.FB && window.FB.XFBML) {
    window.FB.XFBML.parse(container.querySelector('.article-content'));
  } else if (contentHtml.includes('facebook.com')) {
    const s = document.createElement('script');
    s.src = 'https://connect.facebook.net/en_US/sdk.js#xfbml=1&version=v18.0';
    s.async = true;
    s.crossOrigin = 'anonymous';
    s.onload = () => {
      if (window.FB && window.FB.XFBML) {
        window.FB.XFBML.parse(container.querySelector('.article-content'));
      }
    };
    document.body.appendChild(s);
  }
  
  // Bind live view count
  useLiveViewCount(articleData.id, `view-count-${articleData.id}`);

  // Init interactive widgets
  initPollWidgets(articleData.id);

  // Update URL for routing
  if (articleData.id) {
    const url = new URL(window.location);
    url.searchParams.set('postId', articleData.id);
    window.history.pushState({ postId: articleData.id }, '', url);
  }
  
  // Fetch latest news
  fetchLatestNewsForArticle(articleData.id, articleData.category || articleData.labels?.[0]);

}

async function fetchLatestNewsForArticle(currentPostId, category) {
  const blogId = BLOGGER_BLOG_ID;
  const apiKey = BLOGGER_API_KEY;
  
  const container = document.getElementById('latest-news-container');
  const grid = document.getElementById('latest-news-grid');
  if (!container || !grid) return;
  
  container.classList.remove('hidden');
  
  try {
    const url = `https://www.googleapis.com/blogger/v3/blogs/${blogId}/posts?fetchImages=true&maxResults=10&key=${apiKey}`;
    const response = await fetch(url);
    if (!response.ok) throw new Error('Network error');
    
    const data = await response.json();
    const filteredRelatedPosts = (data.items || []).filter(post => !post.labels?.some(label => label.toLowerCase() === 'epaper'));
    
    const relatedPosts = filteredRelatedPosts
      .filter(post => post.id !== currentPostId)
      .map(post => {
        let thumbnailUrl = 'https://images.unsplash.com/photo-1585829365295-ab7cd400c167?auto=format&fit=crop&w=800&q=80';
        if (post.images && post.images.length > 0) {
          thumbnailUrl = post.images[0].url;
        } else {
           const imgRegex = /<img[^>]+src="([^">]+)"/i;
           const match = post.content.match(imgRegex);
           if (match && match[1]) {
             thumbnailUrl = match[1];
           } else {
             const ytRegex = /(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|shorts\/)|youtube-nocookie\.com\/(?:embed\/|v\/|watch\?v=|shorts\/))([\w-]{11})/i;
           const ytMatch = post.content.match(ytRegex);
           if (ytMatch && ytMatch[1]) {
             thumbnailUrl = `https://img.youtube.com/vi/${ytMatch[1]}/maxresdefault.jpg`;
           }
           }
        }
        const formattedDate = formatHindiDate(post.published);
        
        return {
          id: post.id,
          title: post.title,
          thumbnail: thumbnailUrl,
          location: post.labels && post.labels.length > 0 ? post.labels[0] : 'न्यूज़',
          date: formattedDate,
          realViews: post.views ? Number(post.views) : 0,
        };
      });

    // Fetch views from Firebase for related posts
    if (window.rtdb && relatedPosts.length > 0) {
      try {
        const promises = relatedPosts.map(post => 
          new Promise((resolve) => {
            window.rtdb.ref('articleViews/' + post.id + '/realViews').once('value')
              .then(snapshot => {
                post.realViews = snapshot.val() || 0;
                resolve();
              })
              .catch(() => {
                post.realViews = 0;
                resolve();
              });
          })
        );
        await Promise.all(promises);
      } catch (e) {
        console.warn('Error fetching views for related posts', e);
      }
    }

    if (relatedPosts.length > 0) {
      grid.innerHTML = relatedPosts.map(item => `
        <article class="bg-white p-4 flex gap-4 border border-gray-200 rounded-lg cursor-pointer hover:bg-gray-50 transition-colors shadow-sm" onclick="window.openRelatedArticle('${item.id}')">
          <div class="w-[70%]">
            <h4 class="text-[#1A1A1A] font-bold text-sm leading-snug mb-2 line-clamp-3">
              ${renderColoredTitle(item.title)}
            </h4>
            <div class="flex justify-between items-center text-[11px] font-medium mt-1">
              <div class="flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-gray-50 border border-gray-100 shadow-sm relative z-10">
                 <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#D92C2C" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" class="inline-block"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg> <span style="color:black; font-weight:bold;">${item.realViews || 0}</span>
              </div>
              <button aria-label="Share article" onclick="window.handleNativeShare(event, '${encodeURIComponent(stripCustomTags(item.title))}', '${item.id}')" class="inline-flex items-center text-gray-700 hover:text-black text-xs font-bold px-1.5 py-0.5 rounded-full hover:bg-gray-100 transition-colors cursor-pointer relative z-10 ml-auto">
                <svg class="w-3.5 h-3.5 text-gray-700 mr-1" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24" stroke-linecap="round" stroke-linejoin="round">
                  <circle cx="18" cy="5" r="3"></circle>
                  <circle cx="6" cy="12" r="3"></circle>
                  <circle cx="18" cy="19" r="3"></circle>
                  <line x1="8.59" y1="13.51" x2="15.42" y2="17.49"></line>
                  <line x1="15.41" y1="6.51" x2="8.59" y2="10.49"></line>
                </svg>
                Share
              </button>
            </div>
          </div>
          <div class="w-[30%] aspect-square bg-gray-200 rounded-lg flex items-center justify-center overflow-hidden">
            <img src="${item.thumbnail}" alt="News thumbnail" class="w-full h-full object-cover" onload="this.classList.add('loaded')" onerror="this.onerror=null; if(this.src.includes('maxresdefault.jpg')){ this.src=this.src.replace('maxresdefault.jpg', 'hqdefault.jpg'); } else { this.src='/assets/aistudio/1798543043046_0d120cca.jpg'; } this.classList.add('loaded');" />
          </div>
        </article>
      `).join('');
    } else {
      container.classList.add('hidden');
    }
  } catch (error) {
    grid.innerHTML = `<div class="p-4 text-center text-red-500 text-sm">Failed to load related news.</div>`;
    console.error(error);
  }
}

export function closeArticle() {
  const container = document.getElementById('article-view');
  if (!container) return;
  container.innerHTML = '';
  container.classList.add('hidden');
  document.body.classList.remove('overflow-hidden');
  
  // Update URL for routing
  const url = new URL(window.location);
  url.searchParams.delete('postId');
  window.history.pushState({}, '', url);
}

window.closeArticleView = closeArticle;

window.openRelatedArticle = async function(id) {
  const article = await fetchSpecificArticle(id);
  if (article) {
    openArticle(article);
  }
};

export function openLightbox(imgSrc) {
  const lightbox = document.getElementById('lightbox-view');
  if (!lightbox) return;
  
  lightbox.innerHTML = `
    <button onclick="window.closeLightbox()" class="absolute top-4 right-4 text-white p-2 z-50 cursor-pointer bg-black/50 rounded-full hover:bg-black/70">
      <svg xmlns="http://www.w3.org/2000/svg" class="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
      </svg>
    </button>
    <div class="w-full h-full p-4 flex items-center justify-center relative">
      <img src="${imgSrc}" class="max-w-full max-h-full object-contain shadow-2xl" alt="Fullscreen Image" onload="this.classList.add('loaded')" />
    </div>
  `;
  lightbox.classList.remove('hidden');
}

export function closeLightbox() {
  const lightbox = document.getElementById('lightbox-view');
  if (!lightbox) return;
  lightbox.innerHTML = '';
  lightbox.classList.add('hidden');
}

window.openLightbox = openLightbox;
window.closeLightbox = closeLightbox;


window.isBookmarked = function(id) {
  try {
    const saved = JSON.parse(localStorage.getItem('janta_bookmarks') || '[]');
    return saved.some(b => b.id === id);
  } catch(e) { return false; }
};

window.toggleBookmark = function(event, id, titleEncoded, thumbnail) {
  if (event) {
    event.stopPropagation();
    event.preventDefault();
  }
  
  try {
    const title = decodeURIComponent(titleEncoded);
    let saved = JSON.parse(localStorage.getItem('janta_bookmarks') || '[]');
    const existsIndex = saved.findIndex(b => b.id === id);
    
    if (existsIndex > -1) {
      saved.splice(existsIndex, 1);
      // Update UI to unbookmarked
      const btn = document.getElementById(`bookmark-btn-${id}`);
      if (btn) {
        btn.innerHTML = `<svg class="w-5 h-5 fill-none text-gray-800" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" stroke-linecap="round" stroke-linejoin="round"><path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z"></path></svg>`;
      }
    } else {
      saved.unshift({ id, title, thumbnail, savedAt: Date.now() });
      // Update UI to bookmarked
      const btn = document.getElementById(`bookmark-btn-${id}`);
      if (btn) {
        btn.innerHTML = `<svg class="w-5 h-5 fill-[#D92C2C] text-[#D92C2C]" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24" stroke-linecap="round" stroke-linejoin="round"><path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z"></path></svg>`;
      }
    }
    
    localStorage.setItem('janta_bookmarks', JSON.stringify(saved));
    
    // Attempt to update the side drawer if it's open
    if (window.renderSavedArticles) {
      window.renderSavedArticles();
    }
  } catch(e) {
    console.error('Error toggling bookmark', e);
  }
};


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
  const cleanText = (title + ". " + bodyText).replace(/https?:\/\/\S+/g, "").replace(/Share/gi, "");

  window.ttsState.utterance = new SpeechSynthesisUtterance(cleanText);
  window.ttsState.utterance.lang = 'hi-IN';
  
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
