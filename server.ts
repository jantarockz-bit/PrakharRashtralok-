import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  fetchBloggerPostsFromServer,
  fetchBloggerPostByIdFromServer,
  fetchYouTubeVideosFromServer,
  isValidPostId,
} from './src/utils/feedProxy.js';
import { buildHomepageMeta, extractArticleMeta, injectArticleMetaTags } from './src/utils/seoMeta.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = Number(process.env.PORT) || 3000;
const isProd = process.env.NODE_ENV === 'production' || process.env.npm_lifecycle_event === 'start';

function resolveOrigin(req: express.Request): string {
  if (process.env.APP_URL) {
    return process.env.APP_URL.replace(/\/$/, '');
  }
  const forwardedProto = req.get('x-forwarded-proto');
  const proto = forwardedProto ? forwardedProto.split(',')[0].trim() : req.protocol || 'http';
  const host = req.get('x-forwarded-host') || req.get('host') || `localhost:${PORT}`;
  return `${proto}://${host}`;
}

async function fetchBloggerPostForMeta(postId: string) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 3000);
  try {
    return await Promise.race([
      fetchBloggerPostByIdFromServer(postId),
      new Promise<null>((resolve) => {
        controller.signal.addEventListener('abort', () => resolve(null), { once: true });
      }),
    ]);
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);

  app.get('/api/blogger/posts', async (req, res) => {
    try {
      const labels = typeof req.query.labels === 'string' ? req.query.labels : '';
      const q = typeof req.query.q === 'string' ? req.query.q : '';
      const pageToken = typeof req.query.pageToken === 'string' ? req.query.pageToken : '';
      const maxResults = Number(req.query.maxResults) || 15;
      const data = await fetchBloggerPostsFromServer({ labels, q, maxResults, pageToken });
      res.status(200).json(data);
    } catch (err) {
      console.error('Error in /api/blogger/posts:', err);
      res.status(502).json({ items: [], error: 'Failed to load news feed' });
    }
  });

  app.get('/api/blogger/posts/:postId', async (req, res) => {
    try {
      const postId = req.params.postId;
      if (!isValidPostId(postId)) {
        return res.status(400).json({ error: 'Invalid postId' });
      }
      const post = await fetchBloggerPostByIdFromServer(postId);
      if (!post) {
        return res.status(404).json({ error: 'Article not found' });
      }
      return res.status(200).json(post);
    } catch (err) {
      console.error('Error in /api/blogger/posts/:postId:', err);
      return res.status(502).json({ error: 'Failed to load article' });
    }
  });

  app.get('/api/youtube/videos', async (req, res) => {
    try {
      const maxResults = Number(req.query.maxResults) || 20;
      const data = await fetchYouTubeVideosFromServer(maxResults);
      res.status(200).json(data);
    } catch (err) {
      console.error('Error in /api/youtube/videos:', err);
      res.status(502).json({ items: [], error: 'Failed to load videos' });
    }
  });

  const distDir = path.resolve(__dirname, 'dist');
  const distIndexPath = path.join(distDir, 'index.html');
  const useProdStatic = isProd && fs.existsSync(distIndexPath);

  let vite: Awaited<ReturnType<typeof import('vite')['createServer']>> | null = null;

  if (!useProdStatic) {
    const { createServer: createViteServer } = await import('vite');
    vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'custom',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(distDir, { index: false }));
  }

  app.get('/join.html', async (req, res, next) => {
    try {
      const joinPath = useProdStatic
        ? path.join(distDir, 'join.html')
        : path.resolve(__dirname, 'join.html');
      if (!fs.existsSync(joinPath)) return next();
      let html = fs.readFileSync(joinPath, 'utf-8');
      if (vite) {
        html = await vite.transformIndexHtml(req.originalUrl, html);
      }
      res.status(200).set({ 'Content-Type': 'text/html' }).end(html);
    } catch (err) {
      next(err);
    }
  });

  app.get('*', async (req, res, next) => {
    if (req.path !== '/' && req.path !== '/index.html' && path.extname(req.path)) {
      return next();
    }

    try {
      const templatePath = useProdStatic
        ? distIndexPath
        : path.resolve(__dirname, 'index.html');
      let html = fs.readFileSync(templatePath, 'utf-8');

      if (vite) {
        html = await vite.transformIndexHtml(req.originalUrl, html);
      }

      const origin = resolveOrigin(req);
      const rawPostId = typeof req.query.postId === 'string' ? req.query.postId.trim() : '';

      let meta = buildHomepageMeta(origin);
      if (rawPostId && /^[a-zA-Z0-9_-]{1,64}$/.test(rawPostId)) {
        const post = await fetchBloggerPostForMeta(rawPostId);
        if (post) {
          meta = extractArticleMeta(post, origin);
        }
      }

      const finalHtml = injectArticleMetaTags(html, meta);
      res.status(200).set({ 'Content-Type': 'text/html' }).end(finalHtml);
    } catch (err) {
      if (vite && err instanceof Error) {
        vite.ssrFixStacktrace(err);
      }
      next(err);
    }
  });

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
