/**
 * Every code sample in the docs, written once and shared by all languages.
 * Keep these in sync with the package APIs; CI builds the docs on every PR.
 */

export const install = {
  web: 'npm i @imzokit/core',
  react: 'npm i @imzokit/react',
  vue: 'npm i @imzokit/vue',
  angular: 'npm i @imzokit/angular',
  svelte: 'npm i @imzokit/svelte',
  elements: 'npm i @imzokit/elements',
  reactNative: 'npx expo install @imzokit/react-native',
  server: 'npm i @imzokit/server',
  compat: 'npm i @imzokit/compat',
  cli: 'npx imzokit doctor',
};

export const quickstartBrowser = `import { createImzo } from '@imzokit/core';

const imzo = createImzo({
  // Desktop E-IMZO on this computer (v6 loads the API-KEY for your domain by itself)
  desktop: {},
  // ID-card on a phone, through your proxy to e-imzo-server
  mobile: '/frontend/mobile',
});

const state = await imzo.connect();
// state.channel: 'desktop' | 'mobile' | undefined
// state.desktop: 'ready' | 'not-installed' | 'permission-denied' | 'outdated' | ...

if (state.channel === 'desktop') {
  const [key] = await imzo.refreshKeys();          // PFX, YTKS, ID card, BAIK, CKC
  const { challenge } = await fetch('/frontend/challenge').then((r) => r.json());
  const { pkcs7 } = await imzo.sign(key, challenge);
  await fetch('/api/login', { method: 'POST', body: pkcs7 });
}`;

export const quickstartServer = `import { createImzoServer } from '@imzokit/server';

const eimzo = createImzoServer({
  baseUrl: 'http://e-imzo-server:8080', // private network only
  host: 'example.uz',                   // your domain, sent as Host
});

// POST /api/login with the PKCS#7 in the body
export async function login(pkcs7: string, userIp: string) {
  const result = await eimzo.auth(pkcs7, { userIp });
  if (result.kind === 'ok') return result.subject;          // CN, PINFL, serial number...
  if (result.kind === 'rejected') throw new Error(result.message);  // bad signature, expired...
  throw new Error('E-IMZO check unavailable, try again');   // 'infrastructure': VPN down
}`;

export const desktopLoginFront = `import { connectDesktop } from '@imzokit/desktop';

const client = await connectDesktop();
const keys = await client.keys.all();                 // show these to the user
const key = keys[0];

const { challenge } = await fetch('/frontend/challenge').then((r) => r.json());
await using handle = await client.keys.load(key);     // unloaded automatically at the end of the block
const { pkcs7 } = await handle.sign(challenge);

await fetch('/api/login', { method: 'POST', body: pkcs7 });`;

export const signFront = `import { connectDesktop } from '@imzokit/desktop';

const client = await connectDesktop();
const [key] = await client.keys.all({ kinds: ['pfx', 'idcard'] });

// Keep the key in the page's KeyRing: E-IMZO remembers the password (6 h if the user ticks the box)
const handle = await client.ring.get(key);

const file = document.querySelector('input[type=file]').files[0];
const { pkcs7 } = await handle.sign(file);            // Blob, Uint8Array or string; Base64 is handled
const form = new FormData();
form.append('file', file);
form.append('pkcs7', pkcs7);
await fetch('/api/documents', { method: 'POST', body: form });`;

export const signBack = `// Backend: timestamp, then verify, then compare the bytes you expect
const stamped = await eimzo.timestamp(pkcs7, { userIp });
const result = await eimzo.verifyAttached(stamped.pkcs7, { userIp });

if (result.kind !== 'ok') return reply(result.kind === 'rejected' ? 400 : 503, result.message);
if (!sameBytes(result.document, uploadedFile)) return reply(400, 'Signed a different document');

const signer = result.info.signers[0];
await archive.save({ pkcs7: stamped.pkcs7, signer: signer.certificate[0]?.subjectName });`;

export const mobileFront = `import { mobileSign } from '@imzokit/mobile';

const done = await mobileSign(
  { endpoints: '/frontend/mobile', intent: { auth: true } },   // or { sign: documentBytes }
  (event) => {
    if (event.type === 'qr') qrBox.innerHTML = event.svg;      // desktop: scan with the phone
    if (event.type === 'deeplink') location.href = event.url;   // phone: opens E-IMZO ID-CARD
    if (event.type === 'waiting') timer.textContent = \`\${Math.ceil(event.remainingMs / 1000)} s\`;
  },
);

await fetch(\`/api/login/mobile/\${done.documentId}\`, { method: 'POST' });`;

export const mobileBack = `// Login
const result = await eimzo.mobile.authenticate(documentId, { userIp });

// Signing: send exactly the bytes the phone hashed
const signed = await eimzo.mobile.verify(documentId, documentBytes, { userIp });
if (signed.kind === 'ok') await archive.save(signed.pkcs7Attached);`;

export const multiSign = `// Three people signed the same bytes: verify each, join one at a time, verify every step
const result = await eimzo.joinAndVerify([p1, p2, p3], referenceDocument, { userIp });

if (result.kind === 'ok') {
  await archive.save(result.pkcs7);                         // one PKCS#7 with three signers
  console.log(result.info.signers.length);                  // 3
}
// DOCUMENT_MISMATCH is thrown if any signature covers different bytes
// (a space, a BOM or another line ending is enough).`;

export const dockerCompose = `services:
  e-imzo-server:
    image: amazoncorretto:8-alpine3.22-jre
    working_dir: /e-imzo-server
    # e-imzo-server.jar, config.properties and keys/ come from the official channel (not public)
    volumes: ['./e-imzo-server:/e-imzo-server:ro']
    command: java -Dfile.encoding=UTF-8 -Dproperties.filename=config.properties -jar e-imzo-server.jar
    restart: unless-stopped
  redis:   # needed for the mobile flow and for 2+ e-imzo-server instances
    image: redis:8-alpine
    command: redis-server --requirepass \${REDIS_PASSWORD}
  nginx:
    image: nginx:1.29-alpine
    ports: ['443:443']
    volumes: ['./nginx.conf:/etc/nginx/conf.d/default.conf:ro']`;

export const configProperties = `listen.ip=0.0.0.0
listen.port=8080

vpn.tls.enabled=yes
vpn.connect.host=vpn.e-imzo.uz        # testvpn.e-imzo.uz for tests
vpn.connect.port=3443                 # 2443 for tests
vpn.key.file.path=keys/example.uz.key
vpn.key.password=CHANGE_ME
vpn.truststore.file.path=keys/vpn.jks
tsp.jks.file.path=keys/truststore.jks

# Mobile ID-card flow
mobile.siteId=0000
mobile.storage.redis.host=redis
mobile.storage.redis.password=CHANGE_ME
mobile.storage.redis.db=1`;

export const nginx = `server {
  listen 443 ssl;
  server_name example.uz;

  # Browsers and the E-IMZO ID-CARD service may reach /frontend/* only
  location /frontend/ {
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    add_header Cache-Control no-store always;
    proxy_pass http://e-imzo-server:8080;
  }

  # /backend/* is never exposed: your app calls e-imzo-server directly
  location /backend/ { return 404; }

  location / { proxy_pass http://app:3000; }
}`;

export const health = `const health = await eimzo.health();       // /ping + /info
// { ok: true, version: '2.0.1', vpnKeyDaysLeft: 298, warnings: [] }

// or from a terminal
// npx imzokit server http://e-imzo-server:8080 --host example.uz`;

export const lna = `import { createImzo } from '@imzokit/core';
import { loopbackPermission } from '@imzokit/transport';

// Before connecting, explain why the browser is about to ask
if ((await loopbackPermission()) === 'prompt') showExplainer();

const state = await createImzo({ desktop: {} }).connect();
if (state.desktop === 'permission-denied') {
  showHelp(); // "Site settings -> Local network access -> Allow", then reload
}`;

export const lnaPolicy = `<!-- Signing inside an iframe: the parent page must delegate the permission -->
<iframe src="https://sign.example.uz" allow="loopback-network"></iframe>`;

export const testing = `import { fixtures, mockEimzo, mockEimzoServer, readMockPkcs7 } from '@imzokit/testing';
import { createImzo } from '@imzokit/core';
import { expect, it } from 'vitest';

it('signs with the first key', async () => {
  const imzo = createImzo({ desktop: { transport: mockEimzo({ pfx: [fixtures.pfx.valid] }) } });
  await imzo.connect();
  const [key] = await imzo.refreshKeys();
  const { pkcs7 } = await imzo.sign(key, 'hello');
  expect(new TextDecoder().decode(readMockPkcs7(pkcs7).data)).toBe('hello');
});

// e-imzo-server without a server: pass server.fetch to @imzokit/mobile, or wrap it for @imzokit/server
const server = mockEimzoServer({ statuses: { '/backend/auth': -1 } }); // simulate a VPN outage`;

export const react = `import { ImzoProvider, useImzo, useKeys, useSign, keyRefLabel } from '@imzokit/react';

export function App() {
  return (
    <ImzoProvider options={{ desktop: {}, mobile: '/frontend/mobile' }}>
      <Login />
    </ImzoProvider>
  );
}

function Login() {
  const { status, desktop } = useImzo();
  const { keys, loading } = useKeys();
  const sign = useSign();

  if (desktop === 'not-installed') return <a href="https://e-imzo.soliq.uz/download">Install E-IMZO</a>;
  if (status !== 'ready' || loading) return <p>Loading…</p>;

  async function login(key) {
    const { challenge } = await fetch('/frontend/challenge').then((r) => r.json());
    const { pkcs7 } = await sign.run(key, challenge);
    await fetch('/api/login', { method: 'POST', body: pkcs7 });
  }

  return keys.map((key) => (
    <button key={key.kind + keyRefLabel(key)} disabled={sign.pending} onClick={() => login(key)}>
      {keyRefLabel(key)}
    </button>
  ));
}`;

export const reactMobile = `import { useMobileSign } from '@imzokit/react';

function MobileLogin() {
  const { run, event, pending, error } = useMobileSign();
  return (
    <>
      <button disabled={pending} onClick={() => run({ auth: true })}>ID-karta bilan kirish</button>
      {event?.type === 'qr' && <img alt="E-IMZO QR" src={\`data:image/svg+xml,\${encodeURIComponent(event.svg)}\`} />}
      {event?.type === 'deeplink' && <a href={event.url}>Open E-IMZO</a>}
      {error && <p role="alert">{error.message}</p>}
    </>
  );
}`;

export const nextRoute = `// app/frontend/[...path]/route.ts — forwards /frontend/* to e-imzo-server
import { createFrontendProxy } from '@imzokit/server/proxy';

const proxy = createFrontendProxy({ upstream: process.env.EIMZO_SERVER_URL! });
const handler = (req: Request) => proxy(req, req.headers.get('x-forwarded-for')?.split(',')[0] ?? '');

export { handler as GET, handler as POST };`;

export const nextLogin = `// app/api/login/route.ts
import { createImzoServer } from '@imzokit/server';

const eimzo = createImzoServer({ baseUrl: process.env.EIMZO_SERVER_URL!, host: 'example.uz' });

export async function POST(req: Request) {
  const userIp = req.headers.get('x-forwarded-for')?.split(',')[0] ?? '';
  const result = await eimzo.auth(await req.text(), { userIp });
  if (result.kind !== 'ok') return Response.json(result, { status: result.kind === 'rejected' ? 401 : 503 });
  // create your session here
  return Response.json({ name: result.subject.subjectName.CN });
}`;

export const nextClient = `'use client';
// The provider uses browser APIs: render it in a client component.
import { ImzoProvider } from '@imzokit/react';

export function Providers({ children }: { children: React.ReactNode }) {
  return <ImzoProvider options={{ desktop: {}, mobile: '/frontend/mobile' }}>{children}</ImzoProvider>;
}`;

export const vue = `// main.ts
import { createApp } from 'vue';
import { createImzoPlugin } from '@imzokit/vue';
import App from './App.vue';

createApp(App).use(createImzoPlugin({ desktop: {}, mobile: '/frontend/mobile' })).mount('#app');`;

export const vueComponent = `<script setup lang="ts">
import { onMounted } from 'vue';
import { keyRefLabel, useImzo } from '@imzokit/vue';

const { state, store } = useImzo();
onMounted(() => store.connect().then(() => store.refreshKeys()));

async function login(key) {
  const { challenge } = await fetch('/frontend/challenge').then((r) => r.json());
  const { pkcs7 } = await store.sign(key, challenge);
  await fetch('/api/login', { method: 'POST', body: pkcs7 });
}
</script>

<template>
  <p v-if="state.desktop === 'not-installed'">Install E-IMZO</p>
  <button v-for="key in state.keys" :key="keyRefLabel(key)" @click="login(key)">{{ keyRefLabel(key) }}</button>
</template>`;

export const nuxtPlugin = `// plugins/imzokit.client.ts — client only: E-IMZO lives on the user's computer
import { createImzoPlugin } from '@imzokit/vue';

export default defineNuxtPlugin((nuxtApp) => {
  nuxtApp.vueApp.use(createImzoPlugin({ desktop: {}, mobile: '/frontend/mobile' }));
});`;

export const nuxtProxy = `// server/routes/frontend/[...path].ts — forwards /frontend/* to e-imzo-server
import { createFrontendProxy } from '@imzokit/server/proxy';

const proxy = createFrontendProxy({ upstream: process.env.EIMZO_SERVER_URL! });

export default defineEventHandler((event) =>
  proxy(toWebRequest(event), getRequestIP(event, { xForwardedFor: true }) ?? ''),
);`;

export const angular = `// app.config.ts
import { ApplicationConfig } from '@angular/core';
import { provideImzo } from '@imzokit/angular';

export const appConfig: ApplicationConfig = {
  providers: [provideImzo({ desktop: {}, mobile: '/frontend/mobile' })],
};`;

export const angularComponent = `import { Component } from '@angular/core';
import { injectImzo, keyRefLabel, type KeyRef } from '@imzokit/angular';

@Component({
  selector: 'app-login',
  template: \`
    @if (imzo.state().desktop === 'not-installed') { <a href="https://e-imzo.soliq.uz/download">Install E-IMZO</a> }
    @for (key of imzo.state().keys; track label(key)) {
      <button (click)="login(key)">{{ label(key) }}</button>
    }
  \`,
})
export class LoginComponent {
  readonly imzo = injectImzo();
  readonly label = keyRefLabel;

  constructor() {
    this.imzo.store.connect().then(() => this.imzo.store.refreshKeys());
  }

  async login(key: KeyRef) {
    const { challenge } = await fetch('/frontend/challenge').then((r) => r.json());
    const { pkcs7 } = await this.imzo.store.sign(key, challenge);
    await fetch('/api/login', { method: 'POST', body: pkcs7 });
  }
}`;

export const svelte = `<script lang="ts">
  import { onMount } from 'svelte';
  import { imzoStore, keyRefLabel } from '@imzokit/svelte';

  const imzo = imzoStore({ desktop: {}, mobile: '/frontend/mobile' });
  onMount(() => imzo.store.connect().then(() => imzo.store.refreshKeys()));

  async function login(key) {
    const { challenge } = await fetch('/frontend/challenge').then((r) => r.json());
    const { pkcs7 } = await imzo.store.sign(key, challenge);
    await fetch('/api/login', { method: 'POST', body: pkcs7 });
  }
</script>

{#if $imzo.desktop === 'not-installed'}
  <a href="https://e-imzo.soliq.uz/download">Install E-IMZO</a>
{/if}
{#each $imzo.keys as key}
  <button onclick={() => login(key)}>{keyRefLabel(key)}</button>
{/each}`;

export const sveltekitProxy = `// src/routes/frontend/[...path]/+server.ts
import { createFrontendProxy } from '@imzokit/server/proxy';
import { env } from '$env/dynamic/private';

const proxy = createFrontendProxy({ upstream: env.EIMZO_SERVER_URL });
export const GET = ({ request, getClientAddress }) => proxy(request, getClientAddress());
export const POST = GET;`;

export const webComponents = `<!-- Works in any HTML page: PHP, Laravel Blade, Django templates, WordPress -->
<script src="https://cdn.jsdelivr.net/npm/@imzokit/elements/dist/imzokit.iife.js"></script>
<script>
  ImzoKit.configureImzo({ desktop: {}, mobile: '/frontend/mobile' });
</script>

<imzo-status></imzo-status>
<imzo-key-picker id="keys" kinds="pfx idcard baikey ckc"></imzo-key-picker>
<imzo-sign-button for="keys" data="Text to sign"></imzo-sign-button>
<imzo-mobile-qr id="qr"></imzo-mobile-qr>

<script>
  document.addEventListener('imzo-signed', (e) => {
    fetch('/api/documents', { method: 'POST', body: e.detail.pkcs7 });
  });
  document.addEventListener('imzo-error', (e) => alert(e.detail.message));
</script>`;

export const webComponentsStyle = `imzo-key-picker, imzo-sign-button {
  --imzo-accent: #0b6bcb;     /* buttons, links */
  --imzo-radius: 12px;
  --imzo-border: #d0d5dd;
}
imzo-sign-button::part(button) { width: 100%; }`;

export const vanilla = `<script type="module">
  import { createImzo } from 'https://esm.sh/@imzokit/core';

  const imzo = createImzo({ desktop: {} });
  const state = await imzo.connect();
  if (state.channel === 'desktop') {
    const [key] = await imzo.refreshKeys();
    const { pkcs7 } = await imzo.sign(key, 'Salom!');
    console.log(pkcs7);
  }
</script>`;

export const reactNative = `import { useMobileSign } from '@imzokit/react-native';

export function LoginScreen() {
  const { run, pending, error } = useMobileSign({ endpoints: 'https://example.uz/frontend/mobile' });

  async function login() {
    const { documentId } = await run({ auth: true });   // opens the E-IMZO ID-CARD app
    await fetch(\`https://example.uz/api/login/mobile/\${documentId}\`, { method: 'POST' });
  }

  return <Button title="ID-karta bilan kirish" disabled={pending} onPress={login} />;
}`;

export const expoConfig = `{
  "expo": {
    "plugins": ["@imzokit/react-native"]
  }
}`;

export const flutter = `// Until the ImzoKit Dart package ships, the protocol is:
// 1. POST https://example.uz/frontend/mobile/auth  -> { siteId, documentId, challange }
// 2. hash = OzDSt 1106 (GOST R 34.11-94, CryptoPro S-box) of the challenge bytes, lowercase hex
// 3. code = siteId + documentId + hash; code += CRC32 of code read as hex bytes (8 lowercase hex chars)
// 4. launchUrl(Uri.parse('eimzo://sign?qc=$code'))
// 5. poll POST /frontend/mobile/status (documentId=...) until status == 1, then call your backend
final url = Uri.parse('eimzo://sign?qc=$code');
await launchUrl(url, mode: LaunchMode.externalApplication);`;

export const express = `import express from 'express';
import { createImzoServer } from '@imzokit/server';
import { imzoFrontendProxy } from '@imzokit/server/express';

const app = express();
app.set('trust proxy', true);
const eimzo = createImzoServer({ baseUrl: process.env.EIMZO_SERVER_URL, host: 'example.uz' });

app.use(imzoFrontendProxy({ upstream: process.env.EIMZO_SERVER_URL }));   // /frontend/* only

app.post('/api/login', express.text({ type: '*/*' }), async (req, res) => {
  const result = await eimzo.auth(req.body, { userIp: req.ip });
  if (result.kind === 'ok') return res.json({ name: result.subject.subjectName.CN });
  res.status(result.kind === 'rejected' ? 401 : 503).json(result);
});`;

export const hono = `import { Hono } from 'hono';
import { createImzoServer } from '@imzokit/server';
import { createFrontendProxy } from '@imzokit/server/proxy';

const upstream = process.env.EIMZO_SERVER_URL!;
const eimzo = createImzoServer({ baseUrl: upstream, host: 'example.uz' });
const proxy = createFrontendProxy({ upstream });
const app = new Hono();

app.all('/frontend/*', (c) => proxy(c.req.raw, c.req.header('x-real-ip') ?? ''));

app.post('/api/login', async (c) => {
  const result = await eimzo.auth(await c.req.text(), { userIp: c.req.header('x-real-ip') ?? '' });
  return result.kind === 'ok' ? c.json(result.subject) : c.json(result, result.kind === 'rejected' ? 401 : 503);
});

export default app;`;

export const fastify = `import Fastify from 'fastify';
import { createImzoServer } from '@imzokit/server';
import { createFrontendProxy } from '@imzokit/server/proxy';

const upstream = process.env.EIMZO_SERVER_URL!;
const eimzo = createImzoServer({ baseUrl: upstream, host: 'example.uz' });
const proxy = createFrontendProxy({ upstream });
const app = Fastify({ trustProxy: true });

app.addContentTypeParser('*', { parseAs: 'string' }, (_req, body, done) => done(null, body));

app.all('/frontend/*', async (req, reply) => {
  const res = await proxy(
    new Request(\`https://\${req.hostname}\${req.url}\`, { method: req.method, body: req.method === 'POST' ? String(req.body ?? '') : undefined }),
    req.ip,
  );
  reply.code(res.status).headers(Object.fromEntries(res.headers)).send(await res.text());
});

app.post('/api/login', async (req, reply) => {
  const result = await eimzo.auth(String(req.body), { userIp: req.ip });
  return result.kind === 'ok' ? result.subject : reply.code(result.kind === 'rejected' ? 401 : 503).send(result);
});`;

export const nest = `// imzo.module.ts
import { Module } from '@nestjs/common';
import { createImzoServer, ImzoServer } from '@imzokit/server';

@Module({
  providers: [{ provide: ImzoServer, useFactory: () => createImzoServer({ baseUrl: process.env.EIMZO_SERVER_URL!, host: 'example.uz' }) }],
  exports: [ImzoServer],
})
export class ImzoModule {}

// auth.controller.ts
@Controller('api')
export class AuthController {
  constructor(private readonly eimzo: ImzoServer) {}

  @Post('login')
  async login(@Body() pkcs7: string, @Ip() userIp: string) {
    const result = await this.eimzo.auth(pkcs7, { userIp });
    if (result.kind === 'ok') return result.subject;
    throw result.kind === 'rejected' ? new UnauthorizedException(result.message) : new ServiceUnavailableException();
  }
}

// main.ts — /frontend/* proxy as Express middleware
app.use(imzoFrontendProxy({ upstream: process.env.EIMZO_SERVER_URL! }));`;

export const laravel = `// routes/api.php — the browser side uses @imzokit/elements or any ImzoKit package
use Illuminate\\Http\\Request;
use Illuminate\\Support\\Facades\\Http;

Route::post('/login', function (Request $request) {
    $response = Http::withHeaders([
        'Host' => 'example.uz',              // your domain
        'X-Real-IP' => $request->ip(),       // the user's IP
    ])->withBody($request->getContent(), 'application/x-www-form-urlencoded')
      ->post(config('services.eimzo.url') . '/backend/auth');

    $result = $response->json();
    return match ($result['status']) {
        1 => ['name' => $result['subjectCertificateInfo']['subjectName']['CN']],
        -1 => response()->json(['message' => 'E-IMZO check unavailable, try again'], 503), // VPN down
        default => response()->json(['message' => $result['message']], 401),
    };
});`;

export const django = `# views.py — the browser side uses @imzokit/elements or any ImzoKit package
import requests
from django.http import JsonResponse

EIMZO = "http://e-imzo-server:8080"

def login(request):
    r = requests.post(
        f"{EIMZO}/backend/auth",
        data=request.body,
        headers={"Host": "example.uz", "X-Real-IP": request.META["REMOTE_ADDR"]},
        timeout=15,
    )
    result = r.json()
    if result["status"] == 1:
        return JsonResponse({"name": result["subjectCertificateInfo"]["subjectName"]["CN"]})
    if result["status"] == -1:  # infrastructure: VPN down, not a bad signature
        return JsonResponse({"message": "E-IMZO check unavailable"}, status=503)
    return JsonResponse({"message": result.get("message")}, status=401)`;

export const spring = `<!-- pom.xml: the official Java client -->
<dependency>
  <groupId>io.github.qo0p</groupId>
  <artifactId>e-imzo-server-client</artifactId>
  <version>1.7.8</version>
</dependency>`;

export const springController = `@RestController
class AuthController {
  private final Client eimzo = new HttpClient(new URL("http://e-imzo-server:8080"));

  @PostMapping("/api/login")
  ResponseEntity<?> login(@RequestBody String pkcs7, HttpServletRequest request) throws Exception {
    AuthJsonResponse result = eimzo.auth(request.getRemoteAddr(), "example.uz", pkcs7);
    return switch (result.getStatus()) {
      case 1 -> ResponseEntity.ok(result);             // subjectCertificateInfo: CN, PINFL, serial...
      case -1 -> ResponseEntity.status(503).build();   // VPN down: not a bad signature
      default -> ResponseEntity.status(401).body(result);
    };
  }
}`;

export const migrateCompat = `- import { EIMZOClient, CAPIWS } from 'imzo-agnost';
+ import { EIMZOClient, CAPIWS } from '@imzokit/compat';`;

export const migrateModern = `// Before (imzo-agnost 1.x)
EIMZOClient.listAllUserKeys(idGen, uiGen, (items) => {
  EIMZOClient.loadKey(items[0], (id) => {
    EIMZOClient.createPkcs7(id, data, null, (pkcs7) => send(pkcs7), onError);
  }, onError);
}, onError);

// After (ImzoKit)
const client = await connectDesktop();
const [key] = await client.keys.all();
const { pkcs7 } = await (await client.ring.get(key)).sign(data);
send(pkcs7);`;

export const migrateCli = `npx imzokit migrate ./src          # report what to change
npx imzokit migrate ./src --write  # rewrite imports to @imzokit/compat`;
