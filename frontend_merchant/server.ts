import express, { Request, Response } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load root .env first, then allow local frontend_merchant/.env to override
dotenv.config({ path: path.resolve(__dirname, '../.env') });
dotenv.config({ override: true });

const app = express();
const PORT = process.env.FRONTEND_MERCHANT_PORT || process.env.PORT || 3336;
const BACKEND_URL = (process.env.BACKEND_URL || `http://127.0.0.1:${process.env.BACKEND_PORT || 3334}`).replace(/\/+$/, '');
const isProduction = process.env.NODE_ENV === 'production';

app.get('/.well-known/appspecific/com.chrome.devtools.json', (_req, res) => {
  res.status(200).json({});
});

app.get('/health', (_req, res) => {
  res.json({
    status: 'HEALTHY',
    service: 'luvio-frontend-merchant',
    port: Number(PORT),
    backendUrl: BACKEND_URL,
  });
});

// Proxy /api/* requests to the decoupled Backend server
app.use('/api', express.raw({ type: '*/*', limit: '25mb' }), async (req: Request, res: Response) => {
  try {
    const targetUrl = `${BACKEND_URL}${req.originalUrl}`;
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
      backendUrl: BACKEND_URL,
      details: err?.message || 'Bad Gateway',
    });
  }
});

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
  console.log(`[Luvio Frontend Merchant] Running at http://0.0.0.0:${PORT}`);
  console.log(`[API Proxy] /api/* -> ${BACKEND_URL}`);
  console.log(`========================================================================`);
});

