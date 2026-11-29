import rateLimit from '@fastify/rate-limit';
import { createImzoHandlers, createImzoServer, type RequestContext } from '@imzokit/server';
import { forward } from '@imzokit/server/proxy';
import Fastify, { type FastifyRequest } from 'fastify';

const IMZO_SERVER_URL = process.env.IMZO_SERVER_URL ?? 'http://127.0.0.1:8080';
const IMZO_HOST = process.env.IMZO_HOST ?? 'localhost';
const PORT = Number(process.env.PORT ?? 3000);
const RATE_LIMIT = Number(process.env.RATE_LIMIT_PER_MINUTE ?? 30);

const eimzo = createImzoServer({ baseUrl: IMZO_SERVER_URL, host: IMZO_HOST });
const api = createImzoHandlers(eimzo);

// Behind nginx/Caddy, request.ip comes from X-Forwarded-For. Trust only your own proxy.
const app = Fastify({ trustProxy: '127.0.0.1', bodyLimit: 15 * 1024 * 1024 });

// e-imzo-server speaks raw Base64 and form-urlencoded bodies: keep them as plain strings.
app.addContentTypeParser(
  ['text/plain', 'application/x-www-form-urlencoded'],
  { parseAs: 'string' },
  (_req, body, done) => done(null, body),
);

// Login and verification call e-imzo-server: limit them per client IP. The /frontend
// routes opt out below, because a phone session polls /frontend/mobile/status every 1-3 s.
await app.register(rateLimit, { max: RATE_LIMIT, timeWindow: '1 minute' });

const ctx = (req: FastifyRequest): RequestContext => ({ userIp: req.ip });

// 1. Browser-facing e-imzo-server routes; anything outside the allowlist is a 404.
app.all('/frontend/*', { config: { rateLimit: false } }, async (req, reply) => {
  const out = await forward(
    {
      method: req.method,
      path: req.url.split('?')[0] ?? '',
      body: typeof req.body === 'string' ? req.body : undefined,
      clientIp: req.ip,
      host: IMZO_HOST,
    },
    { upstream: IMZO_SERVER_URL, host: IMZO_HOST },
  );
  return reply.code(out.status).headers(out.headers).send(out.body);
});

// 2. Login with a key from E-IMZO desktop: the body is the PKCS#7 of the challenge.
app.post('/api/auth/login', async (req, reply) => {
  const { status, body } = await api.login(req.body, ctx(req));
  return reply.code(status).send(body);
});

// 3. Login with the E-IMZO mobile app (ID card): the body is { documentId }.
app.post('/api/auth/mobile', async (req, reply) => {
  const { status, body } = await api.mobileLogin(req.body, ctx(req));
  return reply.code(status).send(body);
});

// 4. Verify a signed document: timestamp, verify, compare the signed bytes.
app.post('/api/documents/verify', async (req, reply) => {
  const { status, body } = await api.verifyDocument(req.body, ctx(req));
  return reply.code(status).send(body);
});

app.get('/api/health', async (_req, reply) => {
  const { status, body } = await api.health();
  return reply.code(status).send(body);
});

await app.listen({ port: PORT, host: '127.0.0.1' });
console.log(`Fastify example on http://localhost:${PORT} → e-imzo-server ${IMZO_SERVER_URL}`);
