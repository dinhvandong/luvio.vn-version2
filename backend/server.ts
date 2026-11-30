import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import apiRouter from './src/routes/index.ts';
import { seedDatabase } from './src/db.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load root .env first, then allow local backend/.env to override
dotenv.config({ path: path.resolve(__dirname, '../.env') });
dotenv.config({ override: true });

const app = express();
const PORT = process.env.BACKEND_PORT || process.env.PORT || 3334;

// CORS for decoupled frontends (frontend_client, frontend_admin, frontend_merchant)
const buildAllowedOrigins = (): Set<string> => {
  const origins = new Set<string>();
  const domainVars = [
    process.env.DOMAIN,
    process.env.FRONTEND_CLIENT_DOMAIN,
    process.env.FRONTEND_ADMIN_DOMAIN,
    process.env.FRONTEND_MERCHANT_DOMAIN,
    ...(process.env.EXTRA_DOMAINS ? process.env.EXTRA_DOMAINS.split(/[,\s]+/) : []),
  ];

  for (const raw of domainVars) {
    const clean = (raw || '').replace(/^https?:\/\//, '').replace(/\/.*$/, '').trim();
    if (!clean) continue;
    origins.add(`https://${clean}`);
    origins.add(`http://${clean}`);
  }

  if (process.env.CORS_ORIGINS) {
    for (const item of process.env.CORS_ORIGINS.split(',')) {
      const trimmed = item.trim().replace(/\/+$/, '');
      if (trimmed) origins.add(trimmed);
    }
  }

  return origins;
};

const allowedOrigins = buildAllowedOrigins();
const allowAllCors = process.env.CORS_ALLOW_ALL === 'true';

const isOriginAllowed = (origin: string): boolean => {
  if (allowAllCors) return true;
  if (allowedOrigins.has(origin)) return true;
  if (/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(origin)) return true;
  return false;
};

app.use((req, res, next) => {
  const origin = req.headers.origin;
  if (origin && isOriginAllowed(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
    res.setHeader('Access-Control-Allow-Credentials', 'true');
  } else if (!origin && !req.headers.authorization) {
    res.setHeader('Access-Control-Allow-Origin', '*');
  }

  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PUT,PATCH,DELETE,OPTIONS');
  const reqHeaders = req.headers['access-control-request-headers'];
  res.setHeader(
    'Access-Control-Allow-Headers',
    typeof reqHeaders === 'string' && reqHeaders.length > 0
      ? reqHeaders
      : 'Content-Type,Authorization,X-Requested-With,X-Request-ID,X-Correlation-ID,traceparent,Accept,Origin'
  );
  res.setHeader('Access-Control-Expose-Headers', 'X-Request-ID,X-Correlation-ID,x-trace-id,x-span-id,Retry-After');
  res.setHeader('Access-Control-Max-Age', '86400');

  if (req.method === 'OPTIONS') {
    return res.sendStatus(204);
  }
  next();
});

app.use(express.json({ limit: '25mb' }));

// Initialize document store with default seeded documents
await seedDatabase();

// Backend health endpoint
app.get('/health', (_req, res) => {
  res.json({
    status: 'HEALTHY',
    service: 'luvio-backend',
    port: Number(PORT),
    timestamp: new Date().toISOString(),
  });
});

// Mount Layered REST API Routes & Microservices Gateway
app.use('/api/v1', apiRouter);

// Return JSON 404 for any unmatched endpoints
app.all('*', (req, res) => {
  res.status(404).json({ error: 'Endpoint API không tồn tại', path: req.path });
});

app.listen(Number(PORT), '0.0.0.0', () => {
  console.log(`========================================================================`);
  console.log(`[Luvio Backend] API & Services running at http://0.0.0.0:${PORT}`);
  console.log(`[Architecture] Decoupled Backend | REST API /api/v1 | Health /health`);
  console.log(`========================================================================`);
});

