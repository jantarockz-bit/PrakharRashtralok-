import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { BLOGGER_BLOG_ID, BLOGGER_API_KEY } from './src/config/blogger.js';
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
    const url = `https://www.googleapis.com/blogger/v3/blogs/${BLOGGER_BLOG_ID}/posts/${encodeURIComponent(postId)}?key=${BLOGGER_API_KEY}&fetchImages=true`;
    const res = await fetch(url, { signal: controller.signal });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);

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
