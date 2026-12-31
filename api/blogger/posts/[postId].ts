import { fetchBloggerPostByIdFromServer, isValidPostId } from '../../../src/utils/feedProxy.js';

export default async function handler(req: any, res: any) {
  if (req.method && req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }
  try {
    const rawId = req.query?.postId;
    const postId = Array.isArray(rawId) ? rawId[0] : String(rawId || '');
    if (!isValidPostId(postId)) {
      return res.status(400).json({ error: 'Invalid postId' });
    }
    const post = await fetchBloggerPostByIdFromServer(postId);
    if (!post) {
      return res.status(404).json({ error: 'Article not found' });
    }
    return res.status(200).json(post);
  } catch (err) {
    console.error('Vercel /api/blogger/posts/[postId] error:', err);
    return res.status(502).json({ error: 'Failed to load article' });
  }
}
