import express from 'express';
import cors from 'cors';
import compression from 'compression';
import rateLimit from 'express-rate-limit';
import path from 'path';
import { initSchema } from './db/schema';
import { seedDatabase } from './db/seed';
import progressRoutes from './routes/progress';
import actionsRoutes  from './routes/actions';
import risksRoutes    from './routes/risks';
import qualityRoutes  from './routes/quality';
import meetingsRoutes from './routes/meetings';
import documentsRoutes from './routes/documents';
import templatesRoutes from './routes/templates';
import statsRoutes    from './routes/stats';
import exportRoutes   from './routes/exportRoutes';
import { errorHandler, notFound } from './middleware/error';

const PORT = process.env.PORT ? parseInt(process.env.PORT) : 3456;
const FRONTEND_DIST = path.join(__dirname, '../../dist');

// ─── Bootstrap ────────────────────────────────────────────────────────────────
initSchema();
seedDatabase().then(() => {
  console.log('[startup] DB ready');
}).catch((err) => {
  console.error('[startup] Seed error:', err);
});

// ─── App ──────────────────────────────────────────────────────────────────────
const app = express();

app.use(cors({ origin: ['http://localhost:5173', 'http://localhost:4173', 'http://localhost:5174'] }));
app.use(compression() as express.RequestHandler);
app.use(express.json({ limit: '2mb' }));

// Request timing header (set before response is written)
app.use((_req, res, next) => {
  const start = Date.now();
  const orig = res.writeHead.bind(res);
  // @ts-expect-error – override to inject timing header before first write
  res.writeHead = (...args: Parameters<typeof res.writeHead>) => {
    if (!res.headersSent) res.setHeader('X-Response-Time', `${Date.now() - start}ms`);
    return orig(...args);
  };
  next();
});

// Rate limiting — 300 req / 1 min per IP (relaxed for a site dashboard)
app.use('/api', rateLimit({
  windowMs: 60_000,
  max: 300,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many requests, please try again shortly.' },
}));

// ─── API routes ───────────────────────────────────────────────────────────────
app.use('/api/progress',  progressRoutes);
app.use('/api/actions',   actionsRoutes);
app.use('/api/risks',     risksRoutes);
app.use('/api/quality',   qualityRoutes);
app.use('/api/meetings',  meetingsRoutes);
app.use('/api/documents', documentsRoutes);
app.use('/api/templates', templatesRoutes);
app.use('/api/stats',     statsRoutes);
app.use('/api/export',    exportRoutes);

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', ts: new Date().toISOString(), uptime: process.uptime() });
});

// ─── Serve built frontend in production ───────────────────────────────────────
app.use(express.static(FRONTEND_DIST));
app.get('*', (_req, res) => {
  res.sendFile(path.join(FRONTEND_DIST, 'index.html'));
});

// ─── Error handlers ───────────────────────────────────────────────────────────
app.use(notFound);
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`[server] Listening on http://localhost:${PORT}`);
  console.log(`[server] API: http://localhost:${PORT}/api/health`);
});
