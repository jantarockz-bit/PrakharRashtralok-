import { fetchBloggerPostsFromServer } from '../../src/utils/feedProxy.js';

export default async function handler(req: any, res: any) {
  if (req.method && req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }
  try {
    const query = req.query || {};
    const labels = typeof query.labels === 'string' ? query.labels : '';
    const q = typeof query.q === 'string' ? query.q : '';
    const pageToken = typeof query.pageToken === 'string' ? query.pageToken : '';
    const maxResults = Number(query.maxResults) || 15;

    const data = await fetchBloggerPostsFromServer({ labels, q, maxResults, pageToken });
    return res.status(200).json(data);
  } catch (err) {
    console.error('Vercel /api/blogger/posts error:', err);
    return res.status(502).json({ items: [], error: 'Failed to load news feed' });
  }
}
