const DEFAULT_SITE_TITLE = 'प्रखर राष्ट्रलोक - बाराबंकी न्यूज़ स्पेशल | Prakhar Rashtralok';
const DEFAULT_SITE_NAME = 'प्रखर राष्ट्रलोक हिन्दी दैनिक अखबार';
const DEFAULT_DESCRIPTION = 'प्रखर राष्ट्रलोक हिन्दी दैनिक अखबार (RNI: UPBIL/26/A9096) - बाराबंकी, उत्तर प्रदेश व देश-विदेश की ताज़ा ख़बरें पढ़ें।';
const DEFAULT_LOGO_PATH = '/assets/aistudio/1798543043046_0d120cca.jpg';

export function escapeAttr(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

export function stripHtmlAndCustomTags(input) {
  if (!input) return '';
  let text = String(input)
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&#039;/g, "'")
    .replace(/&amp;/gi, '&')
    .replace(/&nbsp;/gi, ' ');

  text = text
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, ' ')
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, ' ')
    .replace(/<label\b[^>]*>[\s\S]*?<\/label>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\[POLL:[^\]]*\]/gi, ' ')
    .replace(/(?:\(|\[)caption:[^)\]]*(?:\)|\])/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  return text;
}

export function upgradeSocialImageUrl(rawUrl, origin) {
  if (!rawUrl) return '';
  let url = String(rawUrl).trim();
  if (url.startsWith('//')) {
    url = 'https:' + url;
  } else if (url.startsWith('/')) {
    url = `${origin}${url}`;
  } else if (url.startsWith('http://')) {
    url = url.replace(/^http:\/\//i, 'https://');
  }

  // Upgrade Blogger / Googleusercontent thumbnails to large 1200px image for large social cards
  if (/blogger\.googleusercontent\.com|bp\.blogspot\.com|lh[0-9]+\.googleusercontent\.com/i.test(url)) {
    url = url.replace(/\/(s[0-9]{2,5}|w[0-9]+-h[0-9]+(?:-[a-zA-Z0-9]+)*)\//gi, '/s1200/');
    url = url.replace(/=(s|w)[0-9]{2,5}(?:-h[0-9]+)*(?:-[a-zA-Z0-9]+)*$/i, '=s1200');
  }

  return url;
}

export function buildHomepageMeta(origin) {
  const cleanOrigin = String(origin || '').replace(/\/$/, '');
  return {
    title: DEFAULT_SITE_TITLE,
    description: DEFAULT_DESCRIPTION,
    image: `${cleanOrigin}${DEFAULT_LOGO_PATH}`,
    url: `${cleanOrigin}/`,
    type: 'website',
    siteName: DEFAULT_SITE_NAME,
  };
}

export function extractArticleMeta(post, origin) {
  const cleanOrigin = String(origin || '').replace(/\/$/, '');
  const fallback = buildHomepageMeta(cleanOrigin);
  if (!post || !post.id) return fallback;

  const cleanTitle = stripHtmlAndCustomTags(post.title) || DEFAULT_SITE_TITLE;
  const plainBody = stripHtmlAndCustomTags(post.content);
  const description = plainBody
    ? (plainBody.length > 160 ? `${plainBody.slice(0, 157).trim()}...` : plainBody)
    : DEFAULT_DESCRIPTION;

  let imageUrl = '';
  if (Array.isArray(post.images) && post.images.length > 0 && post.images[0]?.url) {
    imageUrl = upgradeSocialImageUrl(post.images[0].url, cleanOrigin);
  }

  if (!imageUrl && post.content) {
    const imgMatch = post.content.match(/<img[^>]+src=["']([^"'>]+)["']/i);
    if (imgMatch && imgMatch[1]) {
      imageUrl = upgradeSocialImageUrl(imgMatch[1], cleanOrigin);
    }
  }

  if (!imageUrl && post.content) {
    const ytMatch = post.content.match(
      /(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|shorts\/)|youtube-nocookie\.com\/(?:embed\/|v\/|watch\?v=|shorts\/))([\w-]{11})/i
    );
    if (ytMatch && ytMatch[1]) {
      imageUrl = `https://i.ytimg.com/vi/${ytMatch[1]}/maxresdefault.jpg`;
    }
  }

  if (!imageUrl) {
    imageUrl = fallback.image;
  }

  return {
    title: cleanTitle,
    description,
    image: imageUrl,
    url: `${cleanOrigin}/?postId=${encodeURIComponent(post.id)}`,
    type: 'article',
    siteName: DEFAULT_SITE_NAME,
  };
}

export function injectArticleMetaTags(html, meta) {
  if (!html || !meta) return html;

  const safeTitle = escapeAttr(meta.title);
  const safeDesc = escapeAttr(meta.description);
  const safeImg = escapeAttr(meta.image);
  const safeUrl = escapeAttr(meta.url);
  const safeType = escapeAttr(meta.type || 'article');
  const safeSiteName = escapeAttr(meta.siteName || DEFAULT_SITE_NAME);

  let updated = html;

  // Replace title
  updated = updated.replace(/<title>[\s\S]*?<\/title>/i, `<title>${safeTitle}</title>`);

  // Strip existing dynamic OG/Twitter/Canonical/Description tags so we don't emit duplicates
  const stripPatterns = [
    /<meta\b[^>]*\bname=["']description["'][^>]*>\s*/gi,
    /<meta\b[^>]*\bproperty=["']og:(?:title|description|type|url|site_name|image|image:secure_url|image:width|image:height|image:alt)["'][^>]*>\s*/gi,
    /<meta\b[^>]*\bname=["']twitter:(?:card|title|description|image|image:alt)["'][^>]*>\s*/gi,
    /<link\b[^>]*\brel=["']canonical["'][^>]*>\s*/gi,
  ];
  for (const pattern of stripPatterns) {
    updated = updated.replace(pattern, '');
  }

  const metaBlock = `    <meta name="description" content="${safeDesc}" />
    <link rel="canonical" href="${safeUrl}" />
    <!-- Open Graph / WhatsApp / Facebook -->
    <meta property="og:type" content="${safeType}" />
    <meta property="og:site_name" content="${safeSiteName}" />
    <meta property="og:title" content="${safeTitle}" />
    <meta property="og:description" content="${safeDesc}" />
    <meta property="og:url" content="${safeUrl}" />
    <meta property="og:image" content="${safeImg}" />
    <meta property="og:image:secure_url" content="${safeImg}" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta property="og:image:alt" content="${safeTitle}" />
    <!-- Twitter / X Large Card -->
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${safeTitle}" />
    <meta name="twitter:description" content="${safeDesc}" />
    <meta name="twitter:image" content="${safeImg}" />
    <meta name="twitter:image:alt" content="${safeTitle}" />
`;

  if (/<\/head>/i.test(updated)) {
    updated = updated.replace(/<\/head>/i, `${metaBlock}  </head>`);
  }

  return updated;
}
