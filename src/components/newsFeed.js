import { parseCustomTags, renderColoredTitle, stripCustomTags, formatOrganicViews, handleNativeShare, extractCustomBadge, extractBadgeFromLabels, formatHindiDate } from '../utils/textParser.js';
import { BARABANKI_SUBCATEGORIES, getCategoryLabelVariants, PIN_LABEL_VARIANTS, isBarabankiSubcategory, isPostPinned, postMatchesCategory, mergeAndSortBloggerPosts } from '../utils/categoryLabels.js';
import { BLOGGER_BLOG_ID, BLOGGER_API_KEY, BLOGGER_CACHE_PREFIX } from '../config/blogger.js';
import { openArticle } from './articleView.js';
import { renderNewsSkeleton } from './newsSkeleton.js';
import DOMPurify from 'dompurify';

function optimizeImageUrl(url) {
  if (!url) return url;
  return url.replace(/\/(s1600|s16000|s[0-9]{3,4})\//g, '/w800/');
}

function optimizeContent(html) {
  if (!html) return html;
  
  let preCleaned = html;

  // Parse custom pseudo tags before sanitizing so they become standard tags or iframes
  preCleaned = parseCustomTags(preCleaned);

  // 0. Remove non-YouTube iframes before sanitization (security)
  preCleaned = preCleaned.replace(/<iframe\b[^>]*>[\s\S]*?<\/iframe>/gi, (match) => {
    if (/(?:youtube\.com|youtu\.be|youtube-nocookie\.com)/i.test(match)) return match;
    return '';
  });

  // 1. YouTube Facade pattern (replace iframes) BEFORE sanitization
  preCleaned = preCleaned.replace(/<iframe[^>]*src="([^"]+)"[^>]*>[\s\S]*?<\/iframe>/gi, (match, src) => {
    const ytRegex = /(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|shorts\/)|youtube-nocookie\.com\/(?:embed\/|v\/|watch\?v=|shorts\/))([\w-]{11})/i;
    const ytMatch = src.match(ytRegex);
    
    if (ytMatch && ytMatch[1]) {
      const videoId = ytMatch[1];
      return `
      <div class="youtube-facade relative w-full aspect-video bg-black cursor-pointer group rounded-lg overflow-hidden my-4 shadow-sm" data-videoid="${videoId}">
        <img src="https://i.ytimg.com/vi/${videoId}/maxresdefault.jpg" onload="this.classList.add('loaded')" onerror="this.onerror=null; this.src='https://i.ytimg.com/vi/${videoId}/hqdefault.jpg'; this.classList.add('loaded');" alt="YouTube Video Thumbnail" class="w-full h-full object-cover" loading="lazy" decoding="async" referrerpolicy="no-referrer" />
        <div class="absolute inset-0 flex items-center justify-center">
          <div class="w-16 h-12 bg-red-600 rounded-xl flex items-center justify-center shadow-lg group-hover:bg-red-700 transition-colors">
            <svg class="w-8 h-8 text-white" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>
          </div>
        </div>
      </div>
      `;
    }
    return match;
  });

  // 2. Sanitize HTML
  let sanitized = DOMPurify.sanitize(preCleaned, {
    ALLOWED_TAGS: [
      'b', 'i', 'em', 'strong', 'a', 'p', 'br', 'ul', 'ol', 'li', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 
      'img', 'div', 'span', 'blockquote', 'svg', 'path'
    ],
    ALLOWED_ATTR: [
      'href', 'src', 'alt', 'class', 'id', 'target', 'rel', 'loading', 'decoding', 
      'width', 'height', 'style', 'viewBox', 'fill', 'd', 'data-videoid'
    ]
  });

  // 3. Optimize Blogger image sizes in the content
  let optimized = sanitized.replace(/\/(s1600|s16000|s[0-9]{3,4})\//g, '/w800/');
  
  // 4. Add loading="lazy" and decoding="async" to img tags
  optimized = optimized.replace(/<img(?![^>]*loading=)[^>]*>/gi, (match) => {
    return match.replace('<img ', '<img loading="lazy" decoding="async" onload="this.classList.add(\'loaded\')" ');
  });
  
  return optimized;
}

// Dummy JSON Data
let globalNewsData = [];
let nextPageToken = null;
let multiLabelPageTokens = {};
let isFetching = false;
let activeCategoryFetchId = 0;
let currentCategory = 'all';
let currentSearchTerm = '';
let scrollObserver = null;

export function getRelatedArticles(category, currentArticleId) {
  if (!globalNewsData || globalNewsData.length === 0) return [];
  // Extract main category or use 'all' if not present
  const queryCat = category || 'all';
  
  // Filter articles that have matching labels, exclude current article
  const related = globalNewsData.filter(item => {
    if (item.id === currentArticleId) return false;
    if (queryCat === 'all') return true;
    
    // Check if any label contains the category string
    if (item.labels && item.labels.length > 0) {
       return item.labels.some(l => l.toLowerCase().includes(queryCat.toLowerCase()) || queryCat.toLowerCase().includes(l.toLowerCase()));
    }
    return false;
  });
  
  // Return top 3 related
  return related.slice(0, 3);
}

export async function fetchNews(category = 'all', loadMore = false) {
  if (loadMore && isFetching) return;
  isFetching = true;
  const myFetchId = loadMore ? activeCategoryFetchId : ++activeCategoryFetchId;

  const container = document.getElementById('news-feed');
  
  if (!loadMore) {
    globalNewsData = [];
    nextPageToken = null;
    multiLabelPageTokens = {};
    currentCategory = category;
    if (category !== 'search') currentSearchTerm = '';
    
    if (category !== 'search') {
      const cachedData = localStorage.getItem(`${BLOGGER_CACHE_PREFIX}_${category}`);
      if (cachedData) {
        try {
          const parsedCache = JSON.parse(cachedData);
          if (parsedCache.timestamp && parsedCache.data) {
            const isExpired = Date.now() - parsedCache.timestamp > 300000; // 5 minutes
            if (!isExpired && Array.isArray(parsedCache.data) && parsedCache.data.length > 0) {
              globalNewsData = parsedCache.data;
              renderNews(globalNewsData);
            }
          } else if (Array.isArray(parsedCache) && parsedCache.length > 0) {
            // Support old cache format temporarily
            globalNewsData = parsedCache;
            renderNews(globalNewsData);
          }
        } catch (e) {
          console.error("Error parsing cached news", e);
        }
      }
    }

    if (container && globalNewsData.length === 0) {
      container.innerHTML = renderNewsSkeleton(category === 'all' && currentSearchTerm === '' ? 'home' : 'category');
      applyFeedSlideAnimation(container);
    }
  } else if (container) {
    const loader = document.createElement('div');
    loader.id = 'infinite-scroll-loader';
    loader.className = 'w-full pb-12';
    loader.innerHTML = renderNewsSkeleton('list');
    container.appendChild(loader);
  }

  
  

  const blogId = BLOGGER_BLOG_ID;
  const apiKey = BLOGGER_API_KEY;

  const fetchPinnedPosts = async (cacheBuster) => {
    const results = await Promise.allSettled(
      PIN_LABEL_VARIANTS.map(async (pinLabel) => {
        const pinUrl = `https://www.googleapis.com/blogger/v3/blogs/${blogId}/posts?key=${apiKey}&fetchImages=true&maxResults=15&labels=${encodeURIComponent(pinLabel)}${cacheBuster}`;
        const res = await fetch(pinUrl);
        if (!res.ok) return [];
        const d = await res.json();
        return d.items || [];
      })
    );
    return results
      .filter((r) => r.status === 'fulfilled')
      .flatMap((r) => r.value);
  };

  try {
    const cacheBuster = `&_t=${new Date().getTime()}`;
    const labelVariants = !currentSearchTerm ? getCategoryLabelVariants(currentCategory) : [];
    const existingIds = loadMore ? new Set(globalNewsData.map(p => p.id)) : new Set();
    const pinnedPromise = !loadMore && !currentSearchTerm ? fetchPinnedPosts(cacheBuster) : Promise.resolve([]);
    let fetchedItems = [];

    const encodeBloggerLabels = (label) => String(label).split(',').map((s) => encodeURIComponent(s.trim())).join(',');
    const maxResultsCount = isBarabankiSubcategory(currentCategory) ? 25 : 15;

    if (!currentSearchTerm && labelVariants.length > 1) {
      const labelsToFetch = loadMore
        ? Object.entries(multiLabelPageTokens).filter(([, token]) => Boolean(token))
        : labelVariants.map(label => [label, null]);

      const results = await Promise.allSettled(
        labelsToFetch.map(async ([label, token]) => {
          let labelUrl = `https://www.googleapis.com/blogger/v3/blogs/${blogId}/posts?key=${apiKey}&fetchImages=true&maxResults=${maxResultsCount}&labels=${encodeBloggerLabels(label)}`;
          if (token) {
            labelUrl += `&pageToken=${encodeURIComponent(token)}`;
          }
          const response = await fetch(labelUrl + cacheBuster);
          if (!response.ok) throw new Error('Network error');
          const data = await response.json();
          return { label, data };
        })
      );

      let anySucceeded = false;
      const nextTokens = {};
      const itemLists = [];

      for (const result of results) {
        if (result.status === 'fulfilled') {
          anySucceeded = true;
          const { label, data } = result.value;
          const items = currentCategory === 'all'
            ? (data.items || [])
            : (data.items || []).filter((post) => postMatchesCategory(post, currentCategory));
          itemLists.push(items);
          if (data.nextPageToken) {
            nextTokens[label] = data.nextPageToken;
          }
        }
      }

      if (!anySucceeded && labelsToFetch.length > 0) {
        throw new Error('Network error');
      }

      multiLabelPageTokens = nextTokens;
      nextPageToken = Object.keys(multiLabelPageTokens).length > 0 ? 'multi' : null;
      const allPinnedItems = await pinnedPromise;
      const matchingPinned = allPinnedItems.filter((post) => postMatchesCategory(post, currentCategory));
      fetchedItems = mergeAndSortBloggerPosts([matchingPinned, ...itemLists], existingIds);
    } else {
      let url = '';
      if (currentSearchTerm) {
        url = `https://www.googleapis.com/blogger/v3/blogs/${blogId}/posts/search?q=${encodeURIComponent(currentSearchTerm)}&key=${apiKey}&fetchImages=true&maxResults=15`;
      } else {
        url = `https://www.googleapis.com/blogger/v3/blogs/${blogId}/posts?key=${apiKey}&fetchImages=true&maxResults=15`;
        if (nextPageToken) {
          url += `&pageToken=${nextPageToken}`;
        }
        if (labelVariants.length === 1) {
          url += `&labels=${encodeURIComponent(labelVariants[0])}`;
        }
      }

      const fetchUrl = url.includes("?") ? url + cacheBuster : url + "?" + cacheBuster;
      const [response, allPinnedItems] = await Promise.all([fetch(fetchUrl), pinnedPromise]);
      if (!response.ok) throw new Error('Network error');
      const data = await response.json();

      nextPageToken = data.nextPageToken || null;
      const matchingPinned = !currentSearchTerm
        ? allPinnedItems.filter((post) => postMatchesCategory(post, currentCategory))
        : [];
      fetchedItems = mergeAndSortBloggerPosts([matchingPinned, data.items || []], existingIds);
    }
    
    const newPosts = fetchedItems.map((post, index) => {
      let thumbnailUrl = 'https://images.unsplash.com/photo-1585829365295-ab7cd400c167?auto=format&fit=crop&w=800&q=80';
      
      if (post.images && post.images.length > 0) {
        thumbnailUrl = optimizeImageUrl(post.images[0].url);
      } else {
         const imgRegex = /<img[^>]+src="([^">]+)"/i;
         const match = post.content.match(imgRegex);
         if (match && match[1]) {
           thumbnailUrl = optimizeImageUrl(match[1]);
         } else {
           const ytRegex = /(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|shorts\/)|youtube-nocookie\.com\/(?:embed\/|v\/|watch\?v=|shorts\/))([\w-]{11})/i;
           const ytMatch = post.content.match(ytRegex);
           if (ytMatch && ytMatch[1]) {
             thumbnailUrl = `https://img.youtube.com/vi/${ytMatch[1]}/maxresdefault.jpg`;
           }
         }
      }

      const formattedDate = formatHindiDate(post.published);
      

      const isFeatured = !loadMore && index === 0 && currentCategory === 'all' && !currentSearchTerm;

      const { badgeText, isBlinking, isPinned, regularCategories } = extractBadgeFromLabels(post.labels);

      // Extract text content from post (fallback to content badge just to get cleanContent if needed, though they asked for labels)
      const contentBadge = extractCustomBadge(post.content);

      // v3_badge_update_right_side
      let statusTag = badgeText;
      if (!statusTag && regularCategories.length > 0) {
        const urgentTags = ['live', 'breaking', 'exclusive', 'investigational', 'लाइव', 'ब्रेकिंग', 'एक्सक्लूसिव'];
        for (const label of regularCategories) {
          if (urgentTags.includes(label.trim().toLowerCase())) {
            statusTag = label.trim().toUpperCase();
            break;
          }
        }
      }

      return {
        id: post.id,
        title: post.title,
        thumbnail: thumbnailUrl,
        location: regularCategories.length > 0 ? regularCategories[0] : 'न्यूज़',
        date: formattedDate,
        category: regularCategories.length > 0 ? regularCategories[0] : 'all',
        isFeatured: isFeatured, 
        tag: isFeatured ? "ब्रेकिंग" : null,
        statusTag: statusTag,
        isBlinking: isBlinking,
        isPinned: isPinned,
        labels: regularCategories,
        updated: post.updated || post.published,
        realViews: post.views ? Number(post.views) : 0,
        htmlContent: optimizeContent(contentBadge.cleanContent)
      };
    });
    
    // Fetch views from Firebase
    if (window.rtdb && newPosts.length > 0) {
      try {
        const promises = newPosts.map(post => 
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
        console.warn('Error fetching views for feed', e);
      }
    }

    if (!loadMore && myFetchId !== activeCategoryFetchId) {
      return globalNewsData;
    }

    if (loadMore) {
      const oldLength = globalNewsData.length;
      globalNewsData = [...globalNewsData, ...newPosts];
      renderNews(globalNewsData, true, newPosts, oldLength);
    } else {
      let isDifferent = true;
      if (globalNewsData.length === newPosts.length && newPosts.length > 0) {
        const prevSig = globalNewsData.map(p => `${p.id}:${p.isPinned ? 1 : 0}`).join('|');
        const nextSig = newPosts.map(p => `${p.id}:${p.isPinned ? 1 : 0}`).join('|');
        if (prevSig === nextSig) {
          isDifferent = false;
        }
      }
      
      if (isDifferent || globalNewsData.length === 0) {
        globalNewsData = newPosts;
        renderNews(globalNewsData);
        if (currentCategory !== 'search') {
          try {
            localStorage.setItem(`${BLOGGER_CACHE_PREFIX}_${currentCategory}`, JSON.stringify({
              timestamp: Date.now(),
              data: globalNewsData
            }));
          } catch (e) {
            console.warn('Could not save to localStorage (maybe full):', e);
          }
        }
      }
    }
    
    return globalNewsData;
  } catch (error) {
    if (!loadMore && myFetchId !== activeCategoryFetchId) {
      return globalNewsData;
    }
    console.log('Error fetching from Blogger API:', error);
    if (container && !loadMore && globalNewsData.length === 0) {
       container.innerHTML = `<div class="p-8 text-center text-red-500 font-medium">Failed to load news. Ensure Blogger API credentials are set.</div>`;
    }
    return globalNewsData.length > 0 ? globalNewsData : [];
  } finally {
    // React state equivalent: setIsLoading(false) / setIsRefreshing(false)
    if (loadMore || myFetchId === activeCategoryFetchId) {
      isFetching = false;
    }
    
    if (container) {
       const loader = document.getElementById('infinite-scroll-loader');
       if (loader) loader.remove();
    }
  }
}

export async function fetchSpecificArticle(postId) {
  
  
  try {
    const blogId = BLOGGER_BLOG_ID;
    const apiKey = BLOGGER_API_KEY;

    let url = `https://www.googleapis.com/blogger/v3/blogs/${blogId}/posts/${postId}?key=${apiKey}&fetchImages=true`;
    const response = await fetch(url + (url.includes("?") ? "&" : "?") + "_t=" + new Date().getTime());
    if (!response.ok) throw new Error('Network error');
    
    const post = await response.json();
    
    let thumbnailUrl = 'https://images.unsplash.com/photo-1585829365295-ab7cd400c167?auto=format&fit=crop&w=800&q=80';
    if (post.images && post.images.length > 0) {
        thumbnailUrl = optimizeImageUrl(post.images[0].url);
      } else {
         const imgRegex = /<img[^>]+src="([^">]+)"/i;
         const match = post.content.match(imgRegex);
         if (match && match[1]) {
           thumbnailUrl = optimizeImageUrl(match[1]);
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
      category: post.labels ? post.labels[0] : 'all',
      labels: post.labels || [],
      updated: post.updated || post.published,
      realViews: post.views ? Number(post.views) : 0,
      htmlContent: optimizeContent(post.content)
    };
  } catch (error) {
    console.error('Error fetching specific article:', error);
    return null;
  }
}

export function searchNews(keyword) {
  const searchTerm = keyword.trim();
  
  if (!searchTerm) {
    const activeTab = document.querySelector('.category-tab.text-\\[\\#D92C2C\\]');
    let category = 'all';
    if (activeTab) {
      category = activeTab.getAttribute('data-category');
    }
    currentSearchTerm = '';
    fetchNews(category, false);
    return;
  }
  
  currentSearchTerm = searchTerm;
  fetchNews('search', false);
}


async function fetchAndRenderHomepageCategories() {
  const categories = [
    { id: 'top-news', labels: ['Top News'], title: 'Top News' },
    { id: 'barabanki', labels: getCategoryLabelVariants('barabanki'), title: 'बाराबंकी' },
    { id: 'up', labels: ['उत्तर प्रदेश'], title: 'उत्तर प्रदेश' },
    { id: 'politics', labels: ['राजनीति'], title: 'राजनीति' },
    { id: 'national', labels: ['देश'], title: 'देश' },
    { id: 'international', labels: ['विदेश'], title: 'विदेश' },
    { id: 'crime', labels: ['क्राइम'], title: 'क्राइम' },
    { id: 'sports', labels: ['खेल'], title: 'खेल' },
    { id: 'entertainment', labels: ['मनोरंजन'], title: 'मनोरंजन' }
  ];

  const blogId = BLOGGER_BLOG_ID;
  const apiKey = BLOGGER_API_KEY;

  let allPinnedItems = [];
  try {
    const pinResults = await Promise.allSettled(
      PIN_LABEL_VARIANTS.map(async (pinLabel) => {
        const pinUrl = `https://www.googleapis.com/blogger/v3/blogs/${blogId}/posts?labels=${encodeURIComponent(pinLabel)}&key=${apiKey}&fetchImages=true&maxResults=15&_t=${new Date().getTime()}`;
        const res = await fetch(pinUrl);
        if (!res.ok) return [];
        const d = await res.json();
        return d.items || [];
      })
    );
    allPinnedItems = pinResults
      .filter(r => r.status === 'fulfilled')
      .flatMap(r => r.value);
  } catch (e) {
    console.warn('Error fetching pinned items for homepage categories', e);
  }

  for (const cat of categories) {
    const container = document.getElementById('home-category-' + cat.id);
    if (!container) continue;

    try {
      const results = await Promise.allSettled(
        cat.labels.map(async (label) => {
          const url = `https://www.googleapis.com/blogger/v3/blogs/${blogId}/posts?labels=${encodeURIComponent(label)}&key=${apiKey}&fetchImages=true&maxResults=5&_t=${new Date().getTime()}`;
          const response = await fetch(url);
          if (!response.ok) throw new Error('Network error');
          const data = await response.json();
          return data.items || [];
        })
      );

      const itemLists = results
        .filter(r => r.status === 'fulfilled')
        .map(r => r.value);
      const matchingPinned = allPinnedItems.filter(post => postMatchesCategory(post, cat.id));
      const mergedItems = mergeAndSortBloggerPosts([matchingPinned, ...itemLists]).slice(0, 5);

      if (mergedItems.length > 0) {
        const posts = mergedItems.map(post => {
           let thumbnailUrl = 'https://images.unsplash.com/photo-1585829365295-ab7cd400c167?auto=format&fit=crop&w=800&q=80';
           if (post.images && post.images.length > 0) {
              thumbnailUrl = optimizeImageUrl(post.images[0].url);
           } else {
              const imgRegex = /<img[^>]+src="([^">]+)"/i;
              const match = post.content.match(imgRegex);
              if (match && match[1]) thumbnailUrl = optimizeImageUrl(match[1]);
           }
           const { badgeText, isBlinking, isPinned, regularCategories } = extractBadgeFromLabels(post.labels);
           
           return {
              id: post.id,
              title: post.title,
              thumbnail: thumbnailUrl,
              statusTag: badgeText,
              isBlinking: isBlinking,
              isPinned: isPinned || isPostPinned(post),
              labels: regularCategories,
              updated: post.updated || post.published,
              realViews: post.views ? Number(post.views) : 0,
              htmlContent: optimizeContent(post.content)
           };
        });

        // Add to window.categoryArticlesCache so they can be opened
        if (!window.categoryArticlesCache) window.categoryArticlesCache = [];
        posts.forEach(p => {
          if (!window.categoryArticlesCache.find(g => g.id === p.id)) {
            window.categoryArticlesCache.push(p);
          }
        });
        
        // Fetch views from Firebase
        if (window.rtdb) {
          const promises = posts.map(p => 
            new Promise(resolve => {
              window.rtdb.ref('articleViews/' + p.id + '/realViews').once('value')
                .then(snap => { p.realViews = snap.val() || 0; resolve(); })
                .catch(() => { p.realViews = 0; resolve(); });
            })
          );
          await Promise.all(promises);
        }

        const barabankiSubChipsHtml = cat.id === 'barabanki'
          ? `<div class="flex overflow-x-auto no-scrollbar items-center gap-2 mx-3 mb-3 pb-1">
              ${BARABANKI_SUBCATEGORIES.filter(s => s.id !== 'all').map(sub => `
                <button onclick="window.selectBarabankiSubcategory('${sub.id}')" class="bg-gray-100 text-[#1A1A1A] border border-gray-200 font-medium text-xs px-3 py-1.5 rounded-lg whitespace-nowrap flex items-center gap-1.5 hover:bg-[#D92C2C] hover:text-white hover:border-[#D92C2C] transition-colors cursor-pointer">
                  <i class="${sub.icon} text-[11px]"></i> ${sub.name}
                </button>
              `).join('')}
            </div>`
          : '';

        // Render HTML
        let html = `<div class="mb-6">`;
        html += `<h2 class="text-xl font-black text-[#1A1A1A] mb-3 border-l-4 border-[var(--primary-color)] pl-2 mx-3">${cat.title}</h2>`;
        html += barabankiSubChipsHtml;
        html += `<div class="flex flex-col">`;
        if (posts[0]) html += window.renderFullPhotoCardRef(posts[0]);
        if (posts.length > 1) {
          html += `<div class="grid grid-cols-1 md:grid-cols-2 gap-4 mt-2">`;
          for(let i=1; i<posts.length; i++) {
            html += window.renderSmallThumbnailCardRef(posts[i]);
          }
          html += `</div>`;
        }
        html += `</div></div>`;
        container.innerHTML = html;
      } else {
        const barabankiEmptyChipsHtml = cat.id === 'barabanki'
          ? `<div class="flex overflow-x-auto no-scrollbar items-center gap-2 mx-3 mb-3 pb-1">
              ${BARABANKI_SUBCATEGORIES.filter(s => s.id !== 'all').map(sub => `
                <button onclick="window.selectBarabankiSubcategory('${sub.id}')" class="bg-gray-100 text-[#1A1A1A] border border-gray-200 font-medium text-xs px-3 py-1.5 rounded-lg whitespace-nowrap flex items-center gap-1.5 hover:bg-[#D92C2C] hover:text-white hover:border-[#D92C2C] transition-colors cursor-pointer">
                  <i class="${sub.icon} text-[11px]"></i> ${sub.name}
                </button>
              `).join('')}
            </div>`
          : '';
        container.innerHTML = `<div class="mb-6"><h2 class="text-xl font-black text-[#1A1A1A] mb-3 border-l-4 border-[var(--primary-color)] pl-2 mx-3">${cat.title}</h2>${barabankiEmptyChipsHtml}<div class="p-4 text-center text-gray-500 bg-white rounded-xl border border-gray-200">इस केटेगरी में अभी कोई ताज़ा खबर नहीं है।</div></div>`;
      }
    } catch (e) {
      console.warn("Error fetching category", cat.label, e);
      container.innerHTML = '';
    }
  }
}

function applyFeedSlideAnimation(container) {
  container.style.animation = 'none';
  container.offsetHeight; // trigger reflow
  const slideDir = window.__categorySlideDirection;
  if (slideDir === 'right') {
    container.style.animation = 'slideInRight 0.34s cubic-bezier(0.22, 1, 0.36, 1) both';
  } else if (slideDir === 'left') {
    container.style.animation = 'slideInLeft 0.34s cubic-bezier(0.22, 1, 0.36, 1) both';
  } else {
    container.style.animation = 'fadeIn 0.35s ease-out both';
  }
  window.__categorySlideDirection = null;
}

export function renderNews(data, isAppend = false, newPosts = [], oldLength = 0) {

  const container = document.getElementById('news-feed');
  if (!container) return;
  
  if (data.length === 0) {
    container.innerHTML = `<div class="p-8 text-center text-gray-500 font-medium">कोई खबर नहीं मिली।</div>`;
    applyFeedSlideAnimation(container);
    return;
  }

  const renderFullPhotoCard = (item) => `
    <article class="bg-white mb-2 overflow-hidden cursor-pointer shadow-sm hover:bg-gray-50 transition-colors news-card" onclick="window.openArticle('${item.id}')">
      <div class="relative h-56 md:h-[400px] bg-gray-300 overflow-hidden">
        ${item.statusTag ? `<span class="absolute top-0 left-0 bg-red-600 text-white text-xs font-bold px-2 py-1 z-10 shadow-sm ${item.isBlinking ? 'animate-custom-blink' : ''}">${item.statusTag}</span>` : ''}
        ${item.isPinned ? `<span class="absolute top-2 right-2 inline-flex items-center gap-1 bg-amber-500 text-white text-[11px] font-bold px-2.5 py-0.5 rounded shadow-sm z-10"><i class="fa-solid fa-thumbtack text-[10px]"></i> PINNED</span>` : ''}
        <img src="${item.thumbnail}" alt="News Image" class="w-full h-full object-cover" loading="lazy" decoding="async" onload="this.classList.add('loaded')" onerror="this.onerror=null; if(this.src.includes('maxresdefault.jpg')){ this.src=this.src.replace('maxresdefault.jpg', 'hqdefault.jpg'); } else { this.src='/assets/aistudio/1798543043046_0d120cca.jpg'; } this.classList.add('loaded');" />
      </div>
      <div class="px-4 py-3">
        <h3 class="text-[#1A1A1A] font-bold text-lg leading-tight mb-2 line-clamp-3">
          ${renderColoredTitle(item.title)}
        </h3>
        <div class="flex justify-between items-center text-xs mt-2">
          <div class="flex items-center gap-2">
            <div class="flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-gray-50 border border-gray-100 shadow-sm relative z-10">
               <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#D92C2C" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" class="inline-block"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg> <span style="color:black; font-weight:bold;">${item.realViews || 0}</span>
            </div>
          </div>
          <button aria-label="Share article" onclick="window.handleNativeShare(event, '${encodeURIComponent(stripCustomTags(item.title))}', '${item.id}')" class="inline-flex items-center text-gray-700 hover:text-black text-xs font-bold px-2 py-1 rounded-full hover:bg-gray-100 transition-colors cursor-pointer relative z-10 ml-auto">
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
    </article>
  `;

  const renderSmallThumbnailCard = (item) => `
    <article class="bg-white p-3 mb-2 flex gap-3 cursor-pointer shadow-sm hover:bg-gray-50 transition-colors news-card" onclick="window.openArticle('${item.id}')">
      <div class="flex-1 min-w-0 flex flex-col justify-between">
        <h4 class="text-[#1A1A1A] font-bold text-base leading-snug mb-1 line-clamp-3">
          ${renderColoredTitle(item.title)}
        </h4>
        <div class="flex justify-between items-center text-xs mt-1">
          <div class="flex items-center gap-2">
            <div class="flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-gray-50 border border-gray-100 shadow-sm relative z-10">
               <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#D92C2C" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" class="inline-block"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg> <span style="color:black; font-weight:bold;">${item.realViews || 0}</span>
            </div>
            ${item.isPinned ? `<span class="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-amber-50 border border-amber-200 text-amber-800 text-[10px] font-bold"><i class="fa-solid fa-thumbtack text-[#D92C2C] text-[9px]"></i> Pinned</span>` : ''}
          </div>
          <button aria-label="Share article" onclick="window.handleNativeShare(event, '${encodeURIComponent(stripCustomTags(item.title))}', '${item.id}')" class="inline-flex items-center text-gray-700 hover:text-black text-xs font-bold px-2 py-1 rounded-full hover:bg-gray-100 transition-colors cursor-pointer relative z-10 ml-auto">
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
      <div class="w-24 h-24 bg-gray-200 flex-shrink-0 relative overflow-hidden" style="border-radius: calc(var(--card-radius, 16px) - 4px);">
        ${item.statusTag ? `<span class="absolute top-0 left-0 bg-red-600 text-white text-[9px] leading-tight font-bold px-2 py-1 z-10 shadow-sm ${item.isBlinking ? 'animate-custom-blink' : ''}">${item.statusTag}</span>` : ''}
        <img src="${item.thumbnail}" alt="News thumbnail" class="w-full h-full object-cover" loading="lazy" decoding="async" onload="this.classList.add('loaded')" onerror="this.onerror=null; if(this.src.includes('maxresdefault.jpg')){ this.src=this.src.replace('maxresdefault.jpg', 'hqdefault.jpg'); } else { this.src='/assets/aistudio/1798543043046_0d120cca.jpg'; } this.classList.add('loaded');" />
      </div>
    </article>
  `;

  const categoryMap = {
    'Top News': ['top news', 'टॉप न्यूज़'],
    'देश': ['desh', 'देश', 'national', 'india', 'राष्ट्रीय'],
    'बाराबंकी': ['barabanki', 'बाराबंकी'],
    'उत्तर प्रदेश': ['uttar pradesh', 'up', 'उत्तर प्रदेश', 'यूपी'],
    'राजनीति': ['politic', 'politics', 'राजनीति', 'पॉलिटिक्स'],
    'विदेश': ['international', 'विदेश', 'अंतर्राष्ट्रीय'],
    'क्राइम': ['crime', 'क्राइम', 'अपराध'],
    'खेल': ['sports', 'खेल', 'sport'],
    'मनोरंजन': ['entertainment', 'मनोरंजन']
  };

  const normalize = (str) => str.trim().toLowerCase();

  const hasCategoryMatch = (itemLabels, categoryName) => {
    if (!itemLabels) return false;
    const synonyms = categoryMap[categoryName];
    if (synonyms) {
      return itemLabels.some(label => synonyms.includes(normalize(label)));
    }
    const normCategoryName = normalize(categoryName);
    return itemLabels.some(label => normalize(label) === normCategoryName);
  };

  let html = '';
  let catBlockCount = 0;
  
  // Check if we are on the 'all' category tab or search
  const activeTab = document.querySelector('.category-tab.text-\\[\\#D92C2C\\]');
  const isAllCategory = !activeTab || activeTab.getAttribute('data-category') === 'all';
  const isSearch = currentSearchTerm !== '';

    // Expose render functions globally for the async category fetcher
  window.renderFullPhotoCardRef = renderFullPhotoCard;
  window.renderSmallThumbnailCardRef = renderSmallThumbnailCard;

  const getGridHtml = (items, startIndex = 0) => {
    return items.map((item, i) => {
      const index = startIndex + i;
      if (index % 5 === 0) {
        return `<div class="md:col-span-2">${renderFullPhotoCard(item)}</div>`;
      }
      return renderSmallThumbnailCard(item);
    }).join('');
  };

  if (isAppend) {
    // Append to existing grid
    let gridContainer = document.querySelector(isAllCategory && !isSearch ? '#all-news-grid' : '#category-news-grid');
    if (gridContainer) {
      gridContainer.insertAdjacentHTML('beforeend', getGridHtml(newPosts, oldLength));
    }
  } else {
    // Initial Render
    if (isAllCategory && !isSearch) {
      const pinnedTopPosts = data.filter(p => p.isPinned);
      if (pinnedTopPosts.length > 0) {
        html += `<div id="home-pinned-section" class="mb-6">`;
        html += `<h2 class="text-xl font-black text-[#1A1A1A] mb-4 border-l-4 border-[var(--primary-color)] pl-2 mx-3 flex items-center gap-2"><i class="fa-solid fa-thumbtack text-[#D92C2C] text-base"></i> प्रमुख ख़बर (Pinned)</h2>`;
        html += `<div class="flex flex-col">`;
        html += renderFullPhotoCard(pinnedTopPosts[0]);
        if (pinnedTopPosts.length > 1) {
          html += `<div class="grid grid-cols-1 md:grid-cols-2 gap-4 mt-2">`;
          for (let i = 1; i < pinnedTopPosts.length; i++) {
            html += renderSmallThumbnailCard(pinnedTopPosts[i]);
          }
          html += `</div>`;
        }
        html += `</div></div>`;
      }

      html += `<div id="home-categories-container">`;
      const categories = [
        { id: 'top-news' }, { id: 'barabanki' }, { id: 'up' }, 
        { id: 'politics' }, { id: 'national' }, { id: 'international' }, 
        { id: 'crime' }, { id: 'sports' }, { id: 'entertainment' }
      ];
      categories.forEach(cat => {
        html += `<div id="home-category-${cat.id}" class="mb-6">`;
        html += `<div class="h-6 w-32 bg-gray-200 rounded animate-pulse mb-4"></div>`;
        html += `<div class="h-48 w-full bg-gray-200 rounded-lg animate-pulse mb-3"></div>`;
        html += `</div>`;
      });
      html += `</div>`;
      
      setTimeout(fetchAndRenderHomepageCategories, 100);

      // All News (Latest News) Feed at the bottom
      html += `<div class="mt-4">`;
      html += `<h2 class="text-xl font-black text-[#1A1A1A] mb-4 border-l-4 border-[var(--primary-color)] pl-2">ताज़ा ख़बरें (All News)</h2>`;
      html += `</div>`;
      
      html += `<div id="all-news-grid" class="py-1 grid grid-cols-1 md:grid-cols-2 gap-2 md:gap-4 md:px-3">`;
      html += getGridHtml(data);
      html += `</div>`;
    } else {
      // Category / Search layout
      html += `<div id="category-news-grid" class="py-1 grid grid-cols-1 md:grid-cols-2 gap-2 md:gap-4 md:px-3">`;
      html += getGridHtml(data);
      html += `</div>`;
    }

    container.innerHTML = html;
    applyFeedSlideAnimation(container);
  }
  
  if (scrollObserver) {
    scrollObserver.disconnect();
  }
  
  // Remove existing sentinel or buttons if any (just in case)
  const existingTrigger = document.getElementById('scroll-trigger');
  if (existingTrigger) {
    existingTrigger.remove();
  }
  const existingBtn = document.getElementById('load-more-btn-container');
  if (existingBtn) {
    existingBtn.remove();
  }
  
  if (nextPageToken && !currentSearchTerm) {
    const btnContainer = document.createElement('div');
    btnContainer.id = 'load-more-btn-container';
    btnContainer.className = 'flex justify-center p-4 pb-4';
    
    const loadMoreBtn = document.createElement('button');
    loadMoreBtn.id = 'load-more-btn';
    loadMoreBtn.className = 'bg-[var(--primary-color)] text-white px-6 py-2 font-bold shadow-md hover:opacity-90 transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed';
    loadMoreBtn.style.borderRadius = 'var(--btn-radius, 24px)';
    loadMoreBtn.innerText = 'और पढ़ें (Load More)';
    loadMoreBtn.onclick = () => {
      if (!isFetching) {
        loadMoreBtn.innerText = 'Loading...';
        loadMoreBtn.disabled = true;
        fetchNews(currentCategory, true);
      }
    };
    
    btnContainer.appendChild(loadMoreBtn);
    container.appendChild(btnContainer);

    const trigger = document.createElement('div');
    trigger.id = 'scroll-trigger';
    trigger.className = 'h-4 w-full';
    container.appendChild(trigger);
    
    scrollObserver = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting && !isFetching) {
        const btn = document.getElementById('load-more-btn');
        if (btn) {
           btn.innerText = 'Loading...';
           btn.disabled = true;
        }
        fetchNews(currentCategory, true);
      }
    }, { rootMargin: '100px' });
    
    scrollObserver.observe(trigger);
  }
}

// Backward compatibility alias for native share
window.shareOnWhatsApp = function(event, titleEncoded, postId) {
  window.handleNativeShare(event, titleEncoded, postId);
};

// Global article click handler
window.openArticle = function(id) {
  let article = globalNewsData.find(item => item.id === id);
  if (!article && window.categoryArticlesCache) {
    article = window.categoryArticlesCache.find(item => item.id === id);
  }
  if (article) {
    openArticle(article);
  }
};
