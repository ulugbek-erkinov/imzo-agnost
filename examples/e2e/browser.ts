/**
 * Click through every frontend example in a real browser, in demo mode (?mock):
 * desktop-key login, signing + server verification, and the mobile (QR) login.
 * Each frontend is built, served from its dist folder, and wired to the Express backend
 * running against the mock e-imzo-server.
 *
 *   node browser.ts vanilla react vue svelte angular
 *   CHROME=/path/to/chrome node browser.ts --all
 */
import { type ChildProcess, spawn, spawnSync } from 'node:child_process';
import { readFile } from 'node:fs/promises';
import { createServer, request } from 'node:http';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium, type Page } from 'playwright-core';

interface Frontend {
  dir: string;
  /** Static build output to serve (single-page apps). */
  dist?: string;
  /** Or a command that serves the built app itself (full-stack frameworks); gets PORT. */
  server?: string[];
  /** No demo key: only the mobile (QR) login is exercised. */
  mobileOnly?: boolean;
}

const FRONTENDS: Record<string, Frontend> = {
  vanilla: { dir: 'frontend/vanilla', dist: 'dist' },
  react: { dir: 'frontend/react', dist: 'dist' },
  vue: { dir: 'frontend/vue', dist: 'dist' },
  svelte: { dir: 'frontend/svelte', dist: 'dist' },
  angular: { dir: 'frontend/angular', dist: 'dist/browser' },
  'web-components': { dir: 'frontend/web-components', dist: 'dist', mobileOnly: true },
  nuxt: { dir: 'frontend/nuxt', server: ['node', '.output/server/index.mjs'] },
  nextjs: { dir: 'frontend/nextjs', server: ['pnpm', 'exec', 'next', 'start', '-H', '127.0.0.1'] },
};

const examples = fileURLToPath(new URL('..', import.meta.url));
const TYPES: Record<string, string> = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.svg': 'image/svg+xml',
  '.json': 'application/json',
};

const listen = (server: ReturnType<typeof createServer>): Promise<number> =>
  new Promise((resolve) =>
    server.listen(0, '127.0.0.1', () => {
      const address = server.address();
      resolve(typeof address === 'object' && address ? address.port : 0);
    }),
  );

/** Serve `root` as a single-page app and proxy /frontend and /api to the backend. */
async function serve(root: string, backend: number): Promise<{ url: string; close(): void }> {
  const server = createServer((req, res) => {
    const path = (req.url ?? '/').split('?')[0] ?? '/';
    if (path.startsWith('/frontend/') || path.startsWith('/api/')) {
      const upstream = request(
        {
          host: '127.0.0.1',
          port: backend,
          path: req.url,
          method: req.method,
          headers: req.headers,
        },
        (r) => {
          res.writeHead(r.statusCode ?? 502, r.headers);
          r.pipe(res);
        },
      );
      req.pipe(upstream);
      return;
    }
    const file = join(root, normalize(path).replace(/^(\.\.[/\\])+/, ''));
    void readFile(extname(file) ? file : join(root, 'index.html'))
      .catch(() => readFile(join(root, 'index.html')))
      .then((data) =>
        res.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'text/html' }).end(data),
      );
  });
  const port = await listen(server);
  return { url: `http://127.0.0.1:${port}`, close: () => server.close() };
}

const step = (label: string): void => {
  process.stdout.write(`  · ${label}\n`);
};

/** A port that is free right now (the probe server is closed again). */
const free = async (): Promise<number> => {
  const probe = createServer();
  const port = await listen(probe);
  await new Promise((r) => probe.close(r));
  return port;
};

const start = (cmd: string, args: string[], cwd: string, env: NodeJS.ProcessEnv): ChildProcess =>
  spawn(cmd, args, { cwd, env: { ...process.env, ...env }, stdio: 'inherit', detached: true });

const stop = (child: ChildProcess): void => {
  try {
    if (child.pid) process.kill(-child.pid, 'SIGTERM');
  } catch {
    child.kill();
  }
};

const waitHttp = async (url: string): Promise<void> => {
  for (let i = 0; i < 100; i++) {
    try {
      if ((await fetch(url, { signal: AbortSignal.timeout(2000) })).ok) return;
    } catch {
      // not up yet
    }
    await new Promise((r) => setTimeout(r, 200));
  }
  throw new Error(`${url} did not start`);
};

/** Demo key: login, then sign a document and have the backend verify it. */
async function desktopSteps(page: Page): Promise<void> {
  await page.getByText(/ulandi/).waitFor({ timeout: 15_000 });
  step('login with key');
  await page.getByRole('button', { name: 'Kalit bilan kirish' }).click();
  await page.getByText('Kirdingiz').first().waitFor({ timeout: 15_000 });
  await page.getByText('IVANOV IVAN', { exact: true }).first().waitFor();
  step('sign');
  await page.getByRole('button', { name: 'Imzolash va tekshirish' }).click();
  await page.getByText(/imzoladi/).waitFor({ timeout: 15_000 });
}

/** Start a full-stack app (it is its own backend) against the mock e-imzo-server. */
async function startApp(
  command: string[],
  cwd: string,
  mockPort: number,
): Promise<{ url: string; close(): void }> {
  const port = await free();
  const [cmd, ...args] = command;
  const child = start(cmd as string, args, cwd, {
    PORT: String(port),
    IMZO_SERVER_URL: `http://127.0.0.1:${mockPort}`,
    NEXT_TELEMETRY_DISABLED: '1',
  });
  const url = `http://127.0.0.1:${port}`;
  await waitHttp(`${url}/api/health`);
  return { url, close: () => stop(child) };
}

async function main(names: string[]): Promise<number> {
  if (names.includes('--all')) names = Object.keys(FRONTENDS);
  const mockPort = await free();
  const backendPort = await free();
  const mock = start(
    process.execPath,
    [
      join(examples, 'e2e/node_modules/imzokit/dist/cli.js'),
      'mock-server',
      '--port',
      String(mockPort),
    ],
    examples,
    {},
  );
  const backend = start(process.execPath, ['src/server.ts'], join(examples, 'backend/express'), {
    PORT: String(backendPort),
    IMZO_SERVER_URL: `http://127.0.0.1:${mockPort}`,
  });
  const browser = await chromium.launch({
    executablePath: process.env.CHROME ?? '/usr/bin/google-chrome',
    args: ['--no-sandbox'],
  });
  const results: [string, string | undefined][] = [];
  try {
    await waitHttp(`http://127.0.0.1:${backendPort}/api/health`);
    for (const name of names) {
      const fe = FRONTENDS[name];
      if (!fe) throw new Error(`unknown frontend ${name}`);
      process.stdout.write(`\n━━ ${name} ━━\n`);
      const cwd = join(examples, fe.dir);
      if (spawnSync('pnpm', ['run', 'build'], { cwd, stdio: 'inherit' }).status !== 0) {
        results.push([name, 'build failed']);
        continue;
      }
      const site = fe.server
        ? await startApp(fe.server, cwd, mockPort)
        : await serve(join(cwd, fe.dist ?? 'dist'), backendPort);
      const page = await browser.newPage();
      const errors: string[] = [];
      page.on('pageerror', (e) => errors.push(e.message));
      page.on('console', (m) => process.stdout.write(`  [browser] ${m.text()}\n`));
      page.setDefaultTimeout(15_000);
      try {
        await page.goto(`${site.url}/?mock`);
        if (!fe.mobileOnly) await desktopSteps(page);
        step('mobile login');
        await page.getByRole('button', { name: /ID-karta/ }).click();
        await page.locator('.qr svg').waitFor({ timeout: 15_000 });
        await page.locator('.qr svg').waitFor({ state: 'detached', timeout: 30_000 });
        await page.getByText('Kirdingiz').first().waitFor();
        await page.screenshot({
          path: join(examples, `e2e/screenshots/${name}.png`),
          fullPage: true,
        });
        results.push([name, errors[0]]);
      } catch (error) {
        await page.screenshot({
          path: join(examples, `e2e/screenshots/${name}-failed.png`),
          fullPage: true,
        });
        results.push([name, error instanceof Error ? error.message.split('\n')[0] : String(error)]);
      } finally {
        await page.close();
        site.close();
      }
    }
  } finally {
    await browser.close();
    stop(backend);
    stop(mock);
  }
  process.stdout.write('\n');
  for (const [name, error] of results)
    process.stdout.write(`${error ? '✖' : '✔'} ${name}${error ? `: ${error}` : ''}\n`);
  return results.every(([, e]) => !e) ? 0 : 1;
}

process.exitCode = await main(process.argv.slice(2));
