const standardHtmlTags = [
  'div', 'span', 'p', 'a', 'img', 'b', 'i', 'u', 'strong', 'em', 'br', 'hr',
  'ul', 'ol', 'li', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'blockquote',
  'table', 'tr', 'td', 'th', 'tbody', 'thead', 'tfoot', 'nav', 'header',
  'footer', 'section', 'article', 'aside', 'main', 'figure', 'figcaption',
  'svg', 'path', 'form', 'input', 'button', 'label', 'select', 'option',
  'textarea', 'iframe', 'script', 'style', 'link', 'meta', 'head', 'body', 'html',
  'sup', 'sub', 'del', 'ins', 'mark', 'small', 'big', 'tt', 'code', 'pre'
];

const genericTagRegex = new RegExp(`<(?!(?:${standardHtmlTags.join('|')})\\b)([a-zA-Z]+)>([\\s\\S]*?)<\\/\\1>`, 'gi');

export function decodeHtmlEntities(text) {
  if (!text) return '';
  return text
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/g, "'")
    .replace(/&#039;/g, "'")
    .replace(/&amp;/gi, '&');
}

export function formatHindiDate(dateString) {
  if (!dateString) return '';
  const dateObj = new Date(dateString);
  if (isNaN(dateObj.getTime())) return '';
  
  const day = dateObj.getDate();
  const monthsHi = ['जनवरी', 'फरवरी', 'मार्च', 'अप्रैल', 'मई', 'जून', 'जुलाई', 'अगस्त', 'सितंबर', 'अक्टूबर', 'नवंबर', 'दिसंबर'];
  const month = monthsHi[dateObj.getMonth()];
  const year = dateObj.getFullYear();
  
  let hours = dateObj.getHours();
  const minutes = dateObj.getMinutes().toString().padStart(2, '0');
  const ampm = hours >= 12 ? 'PM' : 'AM';
  hours = hours % 12;
  hours = hours ? hours : 12; // the hour '0' should be '12'
  
  return `${day} ${month} ${year}, ${hours}:${minutes}${ampm}`;
}

export function extractCustomBadge(htmlContent) {
  if (!htmlContent) return { badgeText: null, isBlinking: false, cleanContent: htmlContent };

  let isBlinking = false;
  let badgeText = null;
  let cleanContent = decodeHtmlEntities(htmlContent);

  const labelRegex = /<label\b[^>]*>([\s\S]*?)<\/label>/i;
  const labelMatch = cleanContent.match(labelRegex);

  if (labelMatch) {
    let fullMatchStr = labelMatch[0];
    let innerHtml = labelMatch[1];

    const blinkInside = /<blink\b[^>]*>([\s\S]*?)<\/blink>/i;
    const innerBlinkMatch = innerHtml.match(blinkInside);

    if (innerBlinkMatch) {
      isBlinking = true;
      badgeText = innerBlinkMatch[1].replace(/<[^>]+>/g, '').trim();
    } else {
      badgeText = innerHtml.replace(/<[^>]+>/g, '').trim();
    }

    // Now check if the <label> is wrapped in a <blink> tag
    const escapedLabelStr = fullMatchStr.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&');
    const wrapperRegex = new RegExp(`<blink\\b[^>]*>\\s*${escapedLabelStr}\\s*<\\/blink>`, 'i');
    
    const wrapperMatch = cleanContent.match(wrapperRegex);
    if (wrapperMatch) {
      isBlinking = true;
      fullMatchStr = wrapperMatch[0];
    }

    cleanContent = cleanContent.replace(fullMatchStr, '');
  }

  return { badgeText, isBlinking, cleanContent };
}

export function extractBadgeFromLabels(labels) {
  let badgeText = null;
  let isBlinking = false;
  let isPinned = false;
  let regularCategories = [];

  if (!labels || !Array.isArray(labels)) {
    return { badgeText, isBlinking, isPinned, regularCategories };
  }

  for (const label of labels) {
    const trimmed = label.trim();
    const lower = trimmed.toLowerCase();
    if (/^badge:/i.test(trimmed)) {
      badgeText = trimmed.replace(/^badge:/i, '').trim();
      isBlinking = true;
    } else if (lower === 'pin' || trimmed === 'पिन') {
      isPinned = true;
    } else {
      regularCategories.push(label);
    }
  }

  return { badgeText, isBlinking, isPinned, regularCategories };
}

export function escapeHtml(unsafe) {
  if (!unsafe) return '';
  return unsafe
    .toString()
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

export function renderColoredTitle(title) {
  if (!title) return '';
  const match = title.match(/(.*?)\(([a-zA-Z]+)\)(.*)/i);
  if (match) {
    const [, before, color, after] = match;
    const safeBefore = escapeHtml(before.trim());
    const safeAfter = escapeHtml(after.trim());
    const styleColor = escapeHtml(color.toLowerCase());
    return `<span style="color: ${styleColor};">${safeBefore}</span> ${safeAfter}`.trim();
  }
  return escapeHtml(title);
}

export function parseCustomTags(text) {
  if (!text) return '';

  let parsed = decodeHtmlEntities(text);

  parsed = parsed
    .replace(/<b>(.*?)<\/b>/gi, '<strong>$1</strong>')
    .replace(/<i>(.*?)<\/i>/gi, '<em>$1</em>')
    .replace(/<u>(.*?)<\/u>/gi, '<u style="text-decoration: underline;">$1</u>');

  let prev = '';
  while (prev !== parsed) {
    prev = parsed;
    parsed = parsed.replace(genericTagRegex, (match, tag, content) => {
      return `<span style="color: ${tag.toLowerCase()}; font-weight: bold;">${content}</span>`;
    });
  }

  return parsed;
}

export function stripCustomTags(text) {
  if (!text) return '';
  
  let stripped = decodeHtmlEntities(text);

  stripped = stripped
    .replace(/<b>(.*?)<\/b>/gi, '$1')
    .replace(/<i>(.*?)<\/i>/gi, '$1')
    .replace(/<u>(.*?)<\/u>/gi, '$1');

  let prev = '';
  while (prev !== stripped) {
    prev = stripped;
    stripped = stripped.replace(genericTagRegex, '$2');
  }

  return stripped;
}

export function getDeterministicViews(postInput) {
  if (!postInput) return 0;
  if (typeof postInput === 'number' && !isNaN(postInput)) return postInput;
  if (typeof postInput === 'object' && postInput !== null) {
    if (postInput.realViews !== undefined && !isNaN(Number(postInput.realViews))) return Number(postInput.realViews);
    if (postInput.views !== undefined && !isNaN(Number(postInput.views))) return Number(postInput.views);
    if (postInput.viewCount !== undefined && !isNaN(Number(postInput.viewCount))) return Number(postInput.viewCount);
  }
  return 0;
}

export function formatOrganicViews(postOrViews) {
  const baseViews = getDeterministicViews(postOrViews);
  if (baseViews === 0) return '0 Views';
  return baseViews.toLocaleString('en-IN') + ' Views';
}

function showShareToast(message) {
  if (typeof document === 'undefined') return;
  const existing = document.getElementById('share-toast-msg');
  if (existing) existing.remove();
  const toast = document.createElement('div');
  toast.id = 'share-toast-msg';
  toast.className = 'fixed bottom-24 left-1/2 -translate-x-1/2 bg-[#1A1A1A] text-white text-xs font-bold px-4 py-2.5 rounded-xl shadow-lg z-[300]';
  toast.textContent = message;
  document.body.appendChild(toast);
  setTimeout(() => toast.remove(), 2500);
}

export function handleNativeShare(event, titleEncoded, postId) {
  if (event && event.stopPropagation) {
    event.stopPropagation();
  }
  
  const title = titleEncoded ? decodeURIComponent(titleEncoded) : document.title;
  const baseUrl = window.location.origin + window.location.pathname;
  const articleUrl = postId ? `${baseUrl}?postId=${postId}` : window.location.href;

  if (navigator.share) {
    navigator.share({
      title: title,
      text: `${title} - प्रखर राष्ट्रलोक`,
      url: articleUrl
    }).catch((err) => {
      if (err.name !== 'AbortError') {
        console.warn('Share error:', err);
      }
    });
  } else if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(articleUrl).then(() => {
      showShareToast('खबर का लिंक कॉपी हो गया!');
    }).catch(() => {
      showShareToast('लिंक: ' + articleUrl);
    });
  } else {
    showShareToast('लिंक: ' + articleUrl);
  }
}

export function parseSocialLinks(htmlString) {
  if (!htmlString) return '';

  let parsed = htmlString;

  // 1. YouTube Standard Video
  const ytRegex = /(?:<a[^>]*href=["']?)?(https?:\/\/(?:www\.)?(?:youtube\.com\/watch\?v=|youtu\.be\/)([\w-]+)(?:[&?][\w=.-]*)*)(?:["']?[^>]*>[\s\S]*?<\/a>)?/gi;
  parsed = parsed.replace(ytRegex, (match, url, videoId) => {
    return `<div style="width: 100%; aspect-ratio: 16/9;"><iframe src="https://www.youtube.com/embed/${videoId}" style="width: 100%; height: 100%;" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe></div>`;
  });

  // 2. YouTube Shorts
  const ytShortsRegex = /(?:<a[^>]*href=["']?)?(https?:\/\/(?:www\.)?youtube\.com\/shorts\/([\w-]+)(?:[&?][\w=.-]*)*)(?:["']?[^>]*>[\s\S]*?<\/a>)?/gi;
  parsed = parsed.replace(ytShortsRegex, (match, url, videoId) => {
    return `<div style="width: 100%; max-width: 400px; aspect-ratio: 9/16; margin: 0 auto;"><iframe src="https://www.youtube.com/embed/${videoId}" style="width: 100%; height: 100%;" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe></div>`;
  });

  // 3. Instagram Posts/Reels
  const igRegex = /(?:<a[^>]*href=["']?)?(https?:\/\/(?:www\.)?instagram\.com\/(?:p|reel)\/([\w-]+)\/?)(?:["']?[^>]*>[\s\S]*?<\/a>)?/gi;
  parsed = parsed.replace(igRegex, (match, url) => {
    // Strip query parameters for data-instgrm-permalink
    const cleanUrl = url.split('?')[0];
    return `<blockquote class="instagram-media" data-instgrm-permalink="${cleanUrl}" data-instgrm-version="14"></blockquote>`;
  });

  // 4. Twitter / X
  const twitterRegex = /(?:<a[^>]*href=["']?)?(https?:\/\/(?:www\.)?(?:twitter\.com|x\.com)\/[\w]+\/status\/([\d]+)(?:[?&][\w=.-]*)*)(?:["']?[^>]*>[\s\S]*?<\/a>)?/gi;
  parsed = parsed.replace(twitterRegex, (match, url) => {
    return `<blockquote class="twitter-tweet"><a href="${url}"></a></blockquote>`;
  });

  // 5. Facebook Video / Reels / Watch / Post / Share
  const fbRegex = /(?:<a[^>]*href=["']?)?(https?:\/\/(?:www\.)?facebook\.com\/(?:[^\/]+\/videos\/|video\.php\?v=|watch\/\?v=|reel\/|[\w.]+\/posts\/|share\/v\/)[\w&=-]+\/?)(?:["']?[^>]*>[\s\S]*?<\/a>)?/gi;
  parsed = parsed.replace(fbRegex, (match, url) => {
    const encodedUrl = encodeURIComponent(url);
    return `<div style="width: 100%; aspect-ratio: 16/9; margin: 15px 0; overflow: hidden; border-radius: 8px;">
<iframe src="https://www.facebook.com/plugins/video.php?href=${encodedUrl}&show_text=0&width=auto" width="100%" height="100%" style="border:none;overflow:hidden" scrolling="no" frameborder="0" allowfullscreen="true" allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share"></iframe>
</div>`;
  });

  return parsed;
}

if (typeof window !== 'undefined') {
  window.handleNativeShare = handleNativeShare;
}




// Parses (caption: text) or [caption: text] right after an image or standalone
export function parseImageCaptions(html) {
  if (!html) return '';
  
  // Create a temporary DOM to manipulate image + caption structures safely
  const parser = new DOMParser();
  const doc = parser.parseFromString(html, 'text/html');
  
  // Find all text nodes that contain "(caption:" or "[caption:"
  const walker = document.createTreeWalker(doc.body, NodeFilter.SHOW_TEXT, null, false);
  const nodesToReplace = [];
  
  let node;
  while ((node = walker.nextNode())) {
    if (/(?:\(|\[)caption:\s*(.*?)(?:\)|\])/i.test(node.nodeValue)) {
      nodesToReplace.push(node);
    }
  }
  
  nodesToReplace.forEach(textNode => {
    // Replace the text node with HTML containing the caption box
    const newHtml = textNode.nodeValue.replace(/(?:\(|\[)caption:\s*(.*?)(?:\)|\])/gi, (match, captionText) => {
      return `<div class="text-center text-gray-500 text-sm mt-1 mb-6 font-medium px-4">${captionText}</div>`;
    });
    
    const wrapper = document.createElement('div');
    wrapper.innerHTML = newHtml;
    
    // Insert all children of wrapper before the text node, then remove the text node
    while(wrapper.firstChild) {
      textNode.parentNode.insertBefore(wrapper.firstChild, textNode);
    }
    textNode.parentNode.removeChild(textNode);
  });
  
  return doc.body.innerHTML;
}

export function parsePolls(htmlString) {
  if (!htmlString) return '';
  let parsed = htmlString;
  
  // Regex to match [POLL: Question | Option1 | Option2]
  // Note: Since Blogger might inject formatting, we strip HTML from inside the bracket if needed, 
  // but standard regex assuming plain text brackets.
  // [POLL: क्या भारत वर्ल्ड कप जीतेगा? | हाँ | नहीं]
  const pollRegex = /\[POLL:\s*([^\]]+)\]/gi;
  
  parsed = parsed.replace(pollRegex, (match, content) => {
    // Clean up any stray HTML tags that might have been applied inside the shortcode
    const cleanContent = content.replace(/<[^>]+>/g, '');
    const parts = cleanContent.split('|').map(p => p.trim());
    if (parts.length >= 2) {
      const question = parts[0];
      const options = parts.slice(1).join(',');
      return `<div class="poll-widget my-6" data-question="${question}" data-options="${options}"></div>`;
    }
    return match; // return original if it doesn't match format
  });
  
  return parsed;
}
