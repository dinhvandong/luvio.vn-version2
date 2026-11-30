import express, { Request, Response } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load root .env first, then allow local frontend_admin/.env to override
dotenv.config({ path: path.resolve(__dirname, '../.env') });
dotenv.config({ override: true });

const app = express();
const PORT = process.env.PORT || process.env.FRONTEND_ADMIN_PORT || 3000;
const EXTERNAL_BACKEND_URL = process.env.BACKEND_URL ? process.env.BACKEND_URL.replace(/\/+$/, '') : '';
const isProduction = process.env.NODE_ENV === 'production';

app.get('/.well-known/appspecific/com.chrome.devtools.json', (_req, res) => {
  res.status(200).json({});
});

app.get('/health', (_req, res) => {
  res.json({
    status: 'HEALTHY',
    service: 'luvio-frontend-admin',
    port: Number(PORT),
    backendMode: EXTERNAL_BACKEND_URL ? 'proxy' : 'embedded',
    backendUrl: EXTERNAL_BACKEND_URL || 'embedded',
  });
});

if (EXTERNAL_BACKEND_URL) {
  // Proxy /api/* requests to the decoupled Backend server
  app.use('/api', express.raw({ type: '*/*', limit: '25mb' }), async (req: Request, res: Response) => {
    try {
      const targetUrl = `${EXTERNAL_BACKEND_URL}${req.originalUrl}`;
      const headers: Record<string, string> = {};

      for (const [key, value] of Object.entries(req.headers)) {
        if (!value || key.toLowerCase() === 'host' || key.toLowerCase() === 'content-length') continue;
        headers[key] = Array.isArray(value) ? value.join(', ') : value;
      }

      const hasBody = !['GET', 'HEAD'].includes(req.method.toUpperCase()) && Buffer.isBuffer(req.body) && req.body.length > 0;
      const upstreamRes = await fetch(targetUrl, {
        method: req.method,
        headers,
        body: hasBody ? new Uint8Array(req.body) : undefined,
      });

      res.status(upstreamRes.status);
      upstreamRes.headers.forEach((value, key) => {
        if (key.toLowerCase() === 'transfer-encoding' || key.toLowerCase() === 'content-encoding') return;
        res.setHeader(key, value);
      });

      const buffer = Buffer.from(await upstreamRes.arrayBuffer());
      res.send(buffer);
    } catch (err: any) {
      res.status(502).json({
        error: 'Không thể kết nối tới Backend API',
        backendUrl: EXTERNAL_BACKEND_URL,
        details: err?.message || 'Bad Gateway',
      });
    }
  });
} else {
  const dbPath = '../backend/src/db.ts';
  const routesPath = '../backend/src/routes/index.ts';
  const { seedDatabase } = await import(dbPath);
  const { default: apiRouter } = await import(routesPath);
  await seedDatabase();
  app.use('/api', express.json({ limit: '25mb' }));
  app.use('/api/v1', apiRouter);
}

const distPath = path.resolve(__dirname, 'dist');
const distIndexPath = path.join(distPath, 'index.html');

if (!isProduction || !fs.existsSync(distIndexPath)) {
  const { createServer: createViteServer } = await import('vite');
  const vite = await createViteServer({
    server: { middlewareMode: true },
    appType: 'spa',
  });
  app.use(vite.middlewares);
} else {
  app.use(express.static(distPath));
  app.get('*', (_req, res) => {
    res.sendFile(distIndexPath);
  });
}

app.listen(Number(PORT), '0.0.0.0', () => {
  console.log(`========================================================================`);
  console.log(`[Luvio Frontend Admin] Running at http://0.0.0.0:${PORT}`);
  console.log(`[API Mode] ${EXTERNAL_BACKEND_URL ? `Proxy -> ${EXTERNAL_BACKEND_URL}` : 'Embedded Backend (/api/v1)'}`);
  console.log(`========================================================================`);
});

