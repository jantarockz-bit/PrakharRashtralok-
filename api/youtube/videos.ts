import { fetchYouTubeVideosFromServer } from '../../src/utils/feedProxy.js';

export default async function handler(req: any, res: any) {
  if (req.method && req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }
  try {
    const maxResults = Number(req.query?.maxResults) || 20;
    const data = await fetchYouTubeVideosFromServer(maxResults);
    return res.status(200).json(data);
  } catch (err) {
    console.error('Vercel /api/youtube/videos error:', err);
    return res.status(502).json({ items: [], error: 'Failed to load videos' });
  }
}
