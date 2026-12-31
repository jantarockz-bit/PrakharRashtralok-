import { BLOGGER_BLOG_ID } from '../config/blogger.js';

export const YOUTUBE_CHANNEL_ID = 'UCv2QDxZySS9reFy2ys2dBrw';
export const YOUTUBE_UPLOADS_PLAYLIST_ID = 'UUv2QDxZySS9reFy2ys2dBrw';

const POST_ID_REGEX = /^[a-zA-Z0-9_-]{1,64}$/;

export function isValidPostId(postId) {
  return typeof postId === 'string' && POST_ID_REGEX.test(postId.trim());
}

function decodeXmlEntities(str) {
  return String(str || '')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");
}

function extractPostIdFromFeedEntry(entry) {
  const rawId = entry?.id?.$t || '';
  const postMatch = rawId.match(/\.post-([a-zA-Z0-9_-]+)/);
  if (postMatch && postMatch[1]) return postMatch[1];

  const altLink = Array.isArray(entry?.link)
    ? entry.link.find((l) => l?.rel === 'alternate')?.href
    : '';
  if (altLink) return altLink;
  return rawId;
}

function extractFirstImageFromHtml(html) {
  const match = String(html || '').match(/<img[^>]+src=["']([^"']+)["']/i);
  return match && match[1] ? match[1] : null;
}

export function normalizeBloggerFeedEntry(entry) {
  if (!entry || typeof entry !== 'object') return null;

  const id = extractPostIdFromFeedEntry(entry);
  if (!id) return null;

  const content = entry.content?.$t || entry.summary?.$t || '';
  const labels = Array.isArray(entry.category)
    ? entry.category.map((c) => c?.term).filter(Boolean)
    : [];

  const images = [];
  const firstHtmlImg = extractFirstImageFromHtml(content);
  if (firstHtmlImg) {
    images.push({ url: firstHtmlImg });
  } else if (entry.media$thumbnail?.url) {
    images.push({ url: entry.media$thumbnail.url.replace(/\/s72[^/]*\//, '/s1200/') });
  }

  return {
    id,
    title: entry.title?.$t || '',
    content,
    published: entry.published?.$t || entry.updated?.$t || '',
    updated: entry.updated?.$t || entry.published?.$t || '',
    labels,
    images,
  };
}

export function normalizeBloggerFeedResponse(feedJson, startIndex = 1, maxResults = 15) {
  const feed = feedJson?.feed;
  const rawEntries = Array.isArray(feed?.entry) ? feed.entry : [];
  const items = rawEntries.map(normalizeBloggerFeedEntry).filter(Boolean);
  const totalResults = Number(feed?.openSearch$totalResults?.$t || 0);
  const nextStart = startIndex + items.length;
  const nextPageToken = items.length > 0 && nextStart <= totalResults ? String(nextStart) : null;

  return { items, nextPageToken };
}

export function parseYouTubeAtomXml(xmlText, maxResults = 20) {
  const entries = String(xmlText || '').match(/<entry>[\s\S]*?<\/entry>/gi) || [];
  const items = [];

  for (const entry of entries.slice(0, maxResults)) {
    const videoIdMatch = entry.match(/<yt:videoId>([^<]+)<\/yt:videoId>/i);
    const titleMatch = entry.match(/<title>([^<]*)<\/title>/i);
    const thumbMatch = entry.match(/<media:thumbnail[^>]+url=["']([^"']+)["']/i);
    const videoId = videoIdMatch ? videoIdMatch[1].trim() : '';
    if (!videoId) continue;

    const title = decodeXmlEntities(titleMatch ? titleMatch[1].trim() : 'YouTube Video');
    const thumbUrl = thumbMatch
      ? thumbMatch[1].trim()
      : `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`;

    items.push({
      snippet: {
        title,
        resourceId: { videoId },
        thumbnails: {
          high: { url: thumbUrl },
        },
      },
    });
  }

  return { items };
}

export async function fetchBloggerPostsFromServer({
  labels = '',
  q = '',
  maxResults = 15,
  pageToken = '',
} = {}) {
  const blogId = process.env.BLOGGER_BLOG_ID || BLOGGER_BLOG_ID;
  const apiKey = (process.env.BLOGGER_API_KEY || '').trim();
  const safeMax = Math.max(1, Math.min(50, Number(maxResults) || 15));

  if (apiKey) {
    let url = q
      ? `https://www.googleapis.com/blogger/v3/blogs/${blogId}/posts/search?q=${encodeURIComponent(q)}&key=${encodeURIComponent(apiKey)}&fetchImages=true&maxResults=${safeMax}`
      : `https://www.googleapis.com/blogger/v3/blogs/${blogId}/posts?key=${encodeURIComponent(apiKey)}&fetchImages=true&maxResults=${safeMax}`;

    if (labels && !q) {
      const encodedLabels = String(labels)
        .split(',')
        .map((s) => encodeURIComponent(s.trim()))
        .filter(Boolean)
        .join(',');
      if (encodedLabels) {
        url += `&labels=${encodedLabels}`;
      }
    }

    if (pageToken && !/^\d+$/.test(String(pageToken))) {
      url += `&pageToken=${encodeURIComponent(pageToken)}`;
    }

    const res = await fetch(url);
    if (res.ok) {
      const data = await res.json();
      return {
        items: Array.isArray(data.items) ? data.items : [],
        nextPageToken: data.nextPageToken || null,
      };
    }
  }

  // Zero-key fallback using Blogger's official public JSON feed
  const startIndex = /^\d+$/.test(String(pageToken)) ? Math.max(1, Number(pageToken)) : 1;
  let feedPath = `https://www.blogger.com/feeds/${blogId}/posts/default`;

  if (labels && !q) {
    const labelSegments = String(labels)
      .split(',')
      .map((s) => encodeURIComponent(s.trim()))
      .filter(Boolean);
    if (labelSegments.length > 0) {
      feedPath += `/-/${labelSegments.join('/')}`;
    }
  }

  const params = new URLSearchParams({
    alt: 'json',
    'max-results': String(safeMax),
    'start-index': String(startIndex),
  });
  if (q) {
    params.set('q', q);
  }

  const feedRes = await fetch(`${feedPath}?${params.toString()}`);
  if (!feedRes.ok) {
    throw new Error(`Blogger feed request failed with status ${feedRes.status}`);
  }
  const feedJson = await feedRes.json();
  return normalizeBloggerFeedResponse(feedJson, startIndex, safeMax);
}

export async function fetchBloggerPostByIdFromServer(postId) {
  if (!isValidPostId(postId)) {
    throw new Error('Invalid postId');
  }

  const cleanId = postId.trim();
  const blogId = process.env.BLOGGER_BLOG_ID || BLOGGER_BLOG_ID;
  const apiKey = (process.env.BLOGGER_API_KEY || '').trim();

  if (apiKey) {
    const url = `https://www.googleapis.com/blogger/v3/blogs/${blogId}/posts/${encodeURIComponent(cleanId)}?key=${encodeURIComponent(apiKey)}&fetchImages=true`;
    const res = await fetch(url);
    if (res.ok) {
      return await res.json();
    }
  }

  const feedUrl = `https://www.blogger.com/feeds/${blogId}/posts/default/${encodeURIComponent(cleanId)}?alt=json`;
  const feedRes = await fetch(feedUrl);
  if (!feedRes.ok) {
    return null;
  }
  const feedJson = await feedRes.json();
  return normalizeBloggerFeedEntry(feedJson?.entry);
}

export async function fetchYouTubeVideosFromServer(maxResults = 20) {
  const safeMax = Math.max(1, Math.min(50, Number(maxResults) || 20));
  const apiKey = (process.env.YOUTUBE_API_KEY || '').trim();
  const playlistId = process.env.YOUTUBE_UPLOADS_PLAYLIST_ID || YOUTUBE_UPLOADS_PLAYLIST_ID;
  const channelId = process.env.YOUTUBE_CHANNEL_ID || YOUTUBE_CHANNEL_ID;

  if (apiKey) {
    const ytUrl = `https://www.googleapis.com/youtube/v3/playlistItems?part=snippet&playlistId=${encodeURIComponent(playlistId)}&maxResults=${safeMax}&key=${encodeURIComponent(apiKey)}`;
    const res = await fetch(ytUrl);
    if (res.ok) {
      return await res.json();
    }
  }

  // Zero-key fallback using YouTube's official channel Atom RSS feed
  const rssUrl = `https://www.youtube.com/feeds/videos.xml?channel_id=${encodeURIComponent(channelId)}`;
  const rssRes = await fetch(rssUrl);
  if (!rssRes.ok) {
    throw new Error(`YouTube RSS request failed with status ${rssRes.status}`);
  }
  const xmlText = await rssRes.text();
  return parseYouTubeAtomXml(xmlText, safeMax);
}
