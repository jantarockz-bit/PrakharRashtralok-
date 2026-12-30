const env = typeof import.meta !== 'undefined' && import.meta.env ? import.meta.env : {};

export const BLOGGER_BLOG_ID = env.VITE_BLOG_ID || '2498698681109074950';
export const BLOGGER_API_KEY = env.VITE_BLOGGER_API_KEY || 'AIzaSyCuG33p-RmV2-oITdK18eoVixZI9MDMqz0';
export const BLOGGER_CACHE_PREFIX = `cache_v11_${BLOGGER_BLOG_ID}`;
