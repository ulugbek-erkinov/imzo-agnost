import '@examples/shared/style.css';
import { describeStatus, type LoginReply, verifyDocument } from '@examples/shared/api';
import { imzoOptions, MOCK } from '@examples/shared/imzo';
import {
  autoLoadKeys,
  createImzo,
  createLogin,
  type KeyRef,
  keyRefId,
  keyRefLabel,
  type MobileEvent,
} from '@imzokit/core';

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;

// One store per page: it finds E-IMZO (or picks the mobile app on phones) and holds the keys.
const store = createImzo(await imzoOptions());
const login = createLogin<LoginReply>(store);

// Render the connection state and key list on every change.
store.subscribe(render);
autoLoadKeys(store);
void store.connect();
render();

function render(): void {
  const s = store.getSnapshot();
  $('status').textContent = describeStatus(s) + (MOCK ? '  · demo' : '');
  const select = $<HTMLSelectElement>('keys');
  const current = select.value;
  select.replaceChildren(
    ...s.keys.map(
      (key) => new Option(keyRefLabel(key), keyRefId(key), false, keyRefId(key) === current),
    ),
  );
  select.hidden = s.channel !== 'desktop';
  $<HTMLButtonElement>('login-key').hidden = s.channel !== 'desktop';
}

const selectedKey = (): KeyRef => {
  const id = $<HTMLSelectElement>('keys').value;
  const key = store.getSnapshot().keys.find((k) => keyRefId(k) === id);
  if (!key) throw new Error('Kalitni tanlang');
  return key;
};

/** Run an action with the button disabled and errors shown. */
async function busy(button: HTMLButtonElement, action: () => Promise<void>): Promise<void> {
  button.disabled = true;
  $('error').textContent = '';
  try {
    await action();
  } catch (error) {
    $('error').textContent = error instanceof Error ? error.message : String(error);
  } finally {
    button.disabled = false;
  }
}

function showMobile(event: MobileEvent): void {
  const box = $('mobile');
  if (event.type === 'qr')
    box.innerHTML = `${event.svg}<p>E-IMZO ilovasida QR kodni skanerlang</p>`;
  if (event.type === 'deeplink')
    box.innerHTML = `<a href="${event.url}">E-IMZO ilovasini ochish</a>`;
  if (event.type === 'done') box.replaceChildren();
}

function showUser({ user }: LoginReply): void {
  $('user').innerHTML = '';
  const dl = document.createElement('dl');
  for (const [term, value] of [
    ['F.I.Sh.', user.name],
    ['JShShIR', user.pinfl ?? '—'],
    ['STIR', user.tin ?? '—'],
  ] as const) {
    dl.append(Object.assign(document.createElement('dt'), { textContent: term }));
    dl.append(Object.assign(document.createElement('dd'), { textContent: value }));
  }
  $('user').append(
    Object.assign(document.createElement('p'), { className: 'ok', textContent: 'Kirdingiz ✓' }),
    dl,
  );
}

$<HTMLButtonElement>('login-key').addEventListener('click', (e) =>
  busy(e.currentTarget as HTMLButtonElement, async () => showUser(await login(selectedKey()))),
);

$<HTMLButtonElement>('login-mobile').addEventListener('click', (e) =>
  busy(e.currentTarget as HTMLButtonElement, async () =>
    showUser(await login('mobile', { onEvent: showMobile })),
  ),
);

$<HTMLButtonElement>('sign').addEventListener('click', (e) =>
  busy(e.currentTarget as HTMLButtonElement, async () => {
    const text = $<HTMLTextAreaElement>('document').value;
    const { pkcs7 } = await store.sign(selectedKey(), text);
    const { signers } = await verifyDocument(text, pkcs7);
    $('signed').innerHTML = '';
    for (const s of signers) {
      $('signed').append(
        Object.assign(document.createElement('p'), {
          className: 'ok',
          textContent: `✓ ${s.name} imzoladi (${s.signingTime}), sertifikat ${s.serialNumber}`,
        }),
      );
    }
  }),
);
