import { createImzoHandlers, createImzoServer, type RequestContext } from '@imzokit/server';
import { imzoFrontendProxy } from '@imzokit/server/express';
import express, { type Request } from 'express';
import { rateLimit } from 'express-rate-limit';

const IMZO_SERVER_URL = process.env.IMZO_SERVER_URL ?? 'http://127.0.0.1:8080';
const IMZO_HOST = process.env.IMZO_HOST ?? 'localhost';
const PORT = Number(process.env.PORT ?? 3000);
const RATE_LIMIT = Number(process.env.RATE_LIMIT_PER_MINUTE ?? 30);

const eimzo = createImzoServer({ baseUrl: IMZO_SERVER_URL, host: IMZO_HOST });
const api = createImzoHandlers(eimzo);

const app = express();
// Behind nginx/Caddy, req.ip comes from X-Forwarded-For. Trust only your own proxy:
// 'loopback' on one machine, 'uniquelocal' when the proxy is another container.
app.set('trust proxy', process.env.TRUST_PROXY ?? 'loopback');

const ctx = (req: Request): RequestContext => ({ userIp: req.ip ?? '' });

// 1. Browser-facing e-imzo-server routes (/frontend/challenge, /frontend/mobile/*, ...).
//    Only the allowlisted routes are forwarded; /backend/* is never exposed.
app.use(imzoFrontendProxy({ upstream: IMZO_SERVER_URL, host: IMZO_HOST }));

// Login and verification call e-imzo-server: limit them per client IP. The mobile status
// polling under /frontend is left out on purpose (a phone session polls every 1-3 s).
app.use(
  '/api',
  rateLimit({
    windowMs: 60_000,
    limit: RATE_LIMIT,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
  }),
);

// 2. Login with a key from E-IMZO desktop: the body is the PKCS#7 of the challenge.
app.post('/api/auth/login', express.text({ type: '*/*', limit: '64kb' }), async (req, res) => {
  const { status, body } = await api.login(req.body, ctx(req));
  // if (status === 200) req.session.user = body.user;   ← create your session here
  res.status(status).json(body);
});

// 3. Login with the E-IMZO mobile app (ID card): the body is { documentId }.
app.post('/api/auth/mobile', express.json(), async (req, res) => {
  const { status, body } = await api.mobileLogin(req.body, ctx(req));
  res.status(status).json(body);
});

// 4. Verify a signed document: timestamp it, verify it, check it signs these exact bytes.
app.post('/api/documents/verify', express.json({ limit: '15mb' }), async (req, res) => {
  const { status, body } = await api.verifyDocument(req.body, ctx(req));
  res.status(status).json(body);
});

app.get('/api/health', async (_req, res) => {
  const { status, body } = await api.health();
  res.status(status).json(body);
});

app.listen(PORT, () => {
  console.log(`Express example on http://localhost:${PORT} → e-imzo-server ${IMZO_SERVER_URL}`);
});
