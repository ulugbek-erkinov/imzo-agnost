import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { parseArgs } from 'node:util';
import { probeDesktop } from '@imzokit/desktop';
import { createImzoServer } from '@imzokit/server';
import { webSocketTransport } from '@imzokit/transport';
import { migrate } from './migrate.ts';
import { startMockServer } from './mock-server.ts';

const HELP = `imzokit <command>

  doctor                 Check E-IMZO on this computer: version, plugins, keys
  apidoc [--out dir]     Save E-IMZO's apidoc as spec/apidoc/v<version>.json
  server <url> --host d  Check e-imzo-server (/ping, /info, VPN key expiry)
  migrate [dir] [--write]  Move imports from imzo-agnost to @imzokit/compat and list 1.x calls
  mock-server [--port n] [--listen addr]  Fake e-imzo-server (127.0.0.1:8080) for development and tests

Options: --url ws://127.0.0.1:64646/service/cryptapi (E-IMZO socket), --help`;

const out = (line = ''): void => void process.stdout.write(`${line}\n`);
const ok = (m: string): void => out(`  ✔ ${m}`);
const bad = (m: string): void => out(`  ✖ ${m}`);

async function doctor(url: string | undefined): Promise<number> {
  const major = Number(process.versions.node.split('.')[0]);
  (major >= 22 ? ok : bad)(
    `Node.js ${process.versions.node}${major >= 26 ? '' : ' (26 LTS recommended)'}`,
  );
  const state = await probeDesktop({ transport: webSocketTransport(url ? { url } : {}) });
  if (state.status !== 'ready') {
    bad(
      `E-IMZO: ${state.status}${state.status === 'not-installed' ? ' (download: https://e-imzo.soliq.uz/download)' : ''}`,
    );
    return 1;
  }
  const { client } = state;
  ok(`E-IMZO ${client.version.text}${client.version.edition ? ` ${client.version.edition}` : ''}`);
  const plugins = [...new Set([...client.caller.methods].map((m) => m.split('.')[0]))];
  ok(`${plugins.length} plugins, ${client.caller.methods.size} methods: ${plugins.join(', ')}`);
  const failed: string[] = [];
  const keys = await client.keys.all({ onSourceError: (kind) => failed.push(kind) });
  const byKind = Object.entries(Object.groupBy(keys, (k) => k.kind)).map(
    ([k, v]) => `${k} ${v?.length ?? 0}`,
  );
  ok(`keys: ${byKind.length > 0 ? byKind.join(', ') : 'none found'}`);
  if (failed.length > 0) bad(`could not read: ${failed.join(', ')}`);
  return 0;
}

async function apidoc(url: string | undefined, dir: string): Promise<number> {
  const transport = webSocketTransport(url ? { url } : {});
  const version = (await transport.send({ name: 'version' })) as unknown as Record<string, string>;
  const plugins = await transport.send({ name: 'apidoc' });
  const text = `${version.major}.${version.minor}.${version.patch ?? '0'}`;
  const snapshot = {
    source: `${url ?? 'ws://127.0.0.1:64646/service/cryptapi'} {"name":"apidoc"}`,
    capturedAt: new Date().toISOString().slice(0, 10),
    version: {
      major: version.major,
      minor: version.minor,
      patch: version.patch ?? '0',
      edition: version.edition ?? '',
    },
    plugins: Array.isArray(plugins) ? plugins : (plugins as { plugins?: unknown }).plugins,
  };
  await mkdir(dir, { recursive: true });
  const file = join(dir, `v${text}.json`);
  await writeFile(file, `${JSON.stringify(snapshot, null, 2)}\n`);
  ok(`saved ${file}. Run "node scripts/codegen.ts" in the ImzoKit repo to regenerate types.`);
  return 0;
}

async function server(baseUrl: string | undefined, host: string | undefined): Promise<number> {
  if (!baseUrl || !host) {
    bad('usage: imzokit server http://e-imzo-server:8080 --host example.uz');
    return 2;
  }
  const health = await createImzoServer({ baseUrl, host }).health();
  (health.ok ? ok : bad)(`e-imzo-server ${health.version ?? '(unreachable)'}`);
  if (health.vpnKeyDaysLeft !== undefined)
    ok(`VPN key valid for ${health.vpnKeyDaysLeft} more days`);
  for (const w of health.warnings) bad(w);
  return health.ok ? 0 : 1;
}

async function main(argv: string[]): Promise<number> {
  const { values, positionals } = parseArgs({
    args: argv,
    allowPositionals: true,
    options: {
      url: { type: 'string' },
      out: { type: 'string', default: join('spec', 'apidoc') },
      host: { type: 'string' },
      port: { type: 'string', default: '8080' },
      listen: { type: 'string', default: '127.0.0.1' },
      write: { type: 'boolean', default: false },
      help: { type: 'boolean', short: 'h', default: false },
    },
  });
  const [command, arg] = positionals;
  switch (values.help ? undefined : command) {
    case 'doctor':
      return doctor(values.url);
    case 'apidoc':
      return apidoc(values.url, values.out);
    case 'server':
      return server(arg, values.host);
    case 'migrate': {
      const { changed, findings } = await migrate(arg ?? '.', values.write);
      out(`${values.write ? 'Rewrote' : 'Would rewrite'} imports in ${changed.length} file(s).`);
      for (const f of findings) out(`  ${f.file}:${f.line}  ${f.text}\n      -> ${f.hint}`);
      if (!values.write && changed.length > 0) out('Run again with --write to apply.');
      return 0;
    }
    case 'mock-server': {
      const mock = await startMockServer(Number(values.port), {
        listen: values.listen,
        log: (line) => out(`  ${line}`),
      });
      ok(`mock e-imzo-server on ${mock.url} (Ctrl+C to stop). Every signature is accepted.`);
      return new Promise<number>(() => {});
    }
    default:
      out(HELP);
      return command ? 2 : 0;
  }
}

main(process.argv.slice(2)).then(
  (code) => process.exit(code),
  (error: unknown) => {
    bad(error instanceof Error ? error.message : String(error));
    process.exit(1);
  },
);
