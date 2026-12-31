import DOMPurify from 'dompurify';

const HTML_ESCAPE_MAP = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};

export function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, (ch) => HTML_ESCAPE_MAP[ch]);
}

export function sanitizeSafeUrl(url, fallback = '') {
  const raw = String(url ?? '').trim();
  if (!raw) return fallback;
  if (raw.startsWith('/') && !raw.startsWith('//')) return raw;
  try {
    const parsed = new URL(raw);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
  } catch {
    return fallback;
  }
  return fallback;
}

export function sanitizeRichHtml(html) {
  if (!html) return '';
  if (typeof window === 'undefined') {
    return String(html);
  }
  return DOMPurify.sanitize(String(html), {
    ADD_TAGS: ['iframe', 'blockquote'],
    ADD_ATTR: [
      'allow',
      'allowfullscreen',
      'frameborder',
      'scrolling',
      'data-instgrm-permalink',
      'data-instgrm-version',
      'data-question',
      'data-options',
      'referrerpolicy',
      'target',
    ],
    FORBID_TAGS: ['script', 'style', 'object', 'embed', 'form'],
  });
}
