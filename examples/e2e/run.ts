/**
 * Start the mock e-imzo-server, start one backend example, run contract.test.ts against it.
 *
 *   node run.ts express fastify     # chosen backends
 *   node run.ts --all               # every backend (needs Python, PHP, Go, Java)
 *   node run.ts --js                # only the JavaScript/TypeScript backends
 */
import { type ChildProcess, spawn, spawnSync } from 'node:child_process';
import { createServer } from 'node:net';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

interface Backend {
  dir: string;
  /** Command that starts the server; `PORT`, `IMZO_SERVER_URL` and `IMZO_HOST` come from the environment. */
  start: string[];
  /** Optional one-off build step. */
  build?: string[];
  js?: boolean;
  /** Seconds to wait for /api/health. */
  boot?: number;
}

const BACKENDS: Record<string, Backend> = {
  express: { dir: 'backend/express', start: ['node', 'src/server.ts'], js: true },
  fastify: { dir: 'backend/fastify', start: ['node', 'src/server.ts'], js: true },
  hono: { dir: 'backend/hono', start: ['node', 'src/server.ts'], js: true },
  nestjs: {
    dir: 'backend/nestjs',
    build: ['pnpm', 'run', 'build'],
    start: ['node', 'dist/main.js'],
    js: true,
  },
  nextjs: {
    dir: 'frontend/nextjs',
    build: ['pnpm', 'run', 'build'],
    start: ['pnpm', 'exec', 'next', 'start', '-H', '127.0.0.1'],
    js: true,
    boot: 90,
  },
  nuxt: {
    dir: 'frontend/nuxt',
    build: ['pnpm', 'run', 'build'],
    start: ['node', '.output/server/index.mjs'],
    js: true,
    boot: 60,
  },
  fastapi: {
    dir: 'backend/fastapi',
    start: ['uv', 'run', '--with-requirements', 'requirements.txt', 'python', 'main.py'],
    boot: 120,
  },
  django: {
    dir: 'backend/django',
    start: [
      'uv',
      'run',
      '--with-requirements',
      'requirements.txt',
      'python',
      'manage.py',
      'runserver',
      '127.0.0.1:${PORT}',
      '--noreload',
    ],
    boot: 120,
  },
  php: { dir: 'backend/php', start: ['php', '-S', '127.0.0.1:${PORT}', 'public/index.php'] },
  laravel: {
    dir: 'backend/php/laravel',
    build: ['bash', 'install.sh'],
    // Laravel's own router script, run from public/ as it expects. php -S keeps IMZO_* from the
    // environment (artisan serve filters it).
    start: [
      'bash',
      '-c',
      'cd .app/public && exec php -S 127.0.0.1:${PORT} ../vendor/laravel/framework/src/Illuminate/Foundation/resources/server.php',
    ],
    boot: 60,
  },
  go: { dir: 'backend/go', start: ['go', 'run', '.'], boot: 120 },
  'spring-boot': {
    dir: 'backend/spring-boot',
    start: ['mvn', '-q', '-B', 'spring-boot:run'],
    boot: 300,
  },
};

const here = dirname(fileURLToPath(import.meta.url));
const examples = join(here, '..');

const freePort = (): Promise<number> =>
  new Promise((resolve, reject) => {
    const server = createServer();
    server.unref();
    server.on('error', reject);
    server.listen(0, '127.0.0.1', () => {
      const address = server.address();
      server.close(() => resolve(typeof address === 'object' && address ? address.port : 0));
    });
  });

const waitFor = async (url: string, seconds: number, child: ChildProcess): Promise<void> => {
  const until = Date.now() + seconds * 1000;
  while (Date.now() < until) {
    if (child.exitCode !== null) throw new Error(`exited with code ${child.exitCode}`);
    try {
      if ((await fetch(url)).ok) return;
    } catch {
      // not listening yet
    }
    await new Promise((r) => setTimeout(r, 300));
  }
  throw new Error(`${url} did not answer within ${seconds} s`);
};

const stop = (child: ChildProcess): void => {
  if (child.pid === undefined || child.exitCode !== null) return;
  try {
    process.kill(-child.pid, 'SIGTERM'); // the whole process group (pnpm, mvn, go run spawn children)
  } catch {
    child.kill('SIGTERM');
  }
};

async function runOne(name: string, backend: Backend, mockUrl: string): Promise<boolean> {
  const cwd = join(examples, backend.dir);
  const port = await freePort();
  const env = {
    ...process.env,
    PORT: String(port),
    IMZO_SERVER_URL: mockUrl,
    IMZO_HOST: 'localhost',
  };
  if (backend.build) {
    const built = spawnSync(backend.build[0] as string, backend.build.slice(1), {
      cwd,
      env,
      stdio: 'inherit',
    });
    if (built.status !== 0) return false;
  }
  const [cmd, ...args] = backend.start.map((part) => part.replace('${PORT}', String(port)));
  const child = spawn(cmd as string, args, { cwd, env, stdio: 'inherit', detached: true });
  try {
    await waitFor(`http://127.0.0.1:${port}/api/health`, backend.boot ?? 30, child);
    const test = spawnSync(process.execPath, ['--test', join(here, 'contract.test.ts')], {
      env: { ...env, BACKEND_URL: `http://127.0.0.1:${port}` },
      stdio: 'inherit',
    });
    return test.status === 0;
  } catch (error) {
    process.stderr.write(`${name}: ${error instanceof Error ? error.message : String(error)}\n`);
    return false;
  } finally {
    stop(child);
  }
}

async function main(argv: string[]): Promise<number> {
  const names = argv.includes('--all')
    ? Object.keys(BACKENDS)
    : argv.includes('--js')
      ? Object.keys(BACKENDS).filter((n) => BACKENDS[n]?.js)
      : argv;
  const unknown = names.filter((n) => !(n in BACKENDS));
  if (names.length === 0 || unknown.length > 0) {
    process.stderr.write(
      `usage: node run.ts <${Object.keys(BACKENDS).join('|')}>... | --js | --all\n`,
    );
    return 2;
  }

  const mockPort = await freePort();
  const mock = spawn(
    process.execPath,
    [
      join(examples, 'e2e/node_modules/imzokit/dist/cli.js'),
      'mock-server',
      '--port',
      String(mockPort),
    ],
    { stdio: 'inherit', detached: true },
  );
  const mockUrl = `http://127.0.0.1:${mockPort}`;
  const results: [string, boolean][] = [];
  try {
    await waitFor(`${mockUrl}/ping`, 15, mock);
    for (const name of names) {
      process.stdout.write(`\n━━ ${name} ━━\n`);
      results.push([name, await runOne(name, BACKENDS[name] as Backend, mockUrl)]);
    }
  } finally {
    stop(mock);
  }
  process.stdout.write('\n');
  for (const [name, passed] of results) process.stdout.write(`${passed ? '✔' : '✖'} ${name}\n`);
  return results.every(([, passed]) => passed) ? 0 : 1;
}

process.exitCode = await main(process.argv.slice(2));
