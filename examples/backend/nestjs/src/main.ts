import 'reflect-metadata'; // oxlint-disable-line import/no-unassigned-import
import { imzoFrontendProxy } from '@imzokit/server/express';
import { NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { IMZO_HOST, IMZO_SERVER_URL } from './imzo.config.ts';
import { ImzoModule } from './imzo.module.ts';

const PORT = Number(process.env.PORT ?? 3000);

const app = await NestFactory.create<NestExpressApplication>(ImzoModule, {
  logger: ['error', 'warn'],
});
// Behind nginx/Caddy, req.ip comes from X-Forwarded-For. Trust only your own proxy.
app.set('trust proxy', 'loopback');
// The login body is raw Base64 PKCS#7; documents can be large.
app.useBodyParser('text', { type: 'text/plain', limit: '64kb' });
app.useBodyParser('json', { limit: '15mb' });
// Browser-facing e-imzo-server routes (/frontend/*); /backend/* is never exposed.
app.use(imzoFrontendProxy({ upstream: IMZO_SERVER_URL, host: IMZO_HOST }));

await app.listen(PORT, '127.0.0.1');
console.log(`NestJS example on http://localhost:${PORT} → e-imzo-server ${IMZO_SERVER_URL}`);
