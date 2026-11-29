import { fixtures, mockEimzo, mockEimzoServer, readMockPkcs7 } from '@imzokit/testing';
import { beforeAll, describe, expect, it } from 'vitest';
import {
  configureImzo,
  defineImzoElements,
  type ImzoKeyPickerElement,
  type ImzoMobileQrElement,
} from '../src/index.ts';

const tick = () => new Promise((r) => setTimeout(r, 0));

beforeAll(() => defineImzoElements());

describe('@imzokit/elements', () => {
  it('shows status, lists keys and signs without innerHTML', async () => {
    document.documentElement.lang = 'en';
    const store = configureImzo({
      desktop: { transport: mockEimzo({ pfx: [fixtures.pfx.valid, fixtures.pfx.expired] }) },
    });
    document.body.replaceChildren();
    document.body.insertAdjacentHTML(
      'beforeend',
      '<imzo-status></imzo-status><imzo-key-picker id="p"></imzo-key-picker><imzo-sign-button for="p" data="Hujjat"></imzo-sign-button>',
    );
    await store.connect();
    await tick();
    const status = document.querySelector('imzo-status');
    expect(status?.shadowRoot?.textContent).toContain('E-IMZO 6.3.7 connected');

    const picker = document.querySelector('imzo-key-picker') as ImzoKeyPickerElement;
    await tick();
    const radios = [...(picker.shadowRoot?.querySelectorAll('input') ?? [])];
    expect(radios).toHaveLength(2);
    expect(radios[1]?.disabled).toBe(true); // expired certificate
    radios[0]?.dispatchEvent(new Event('change'));
    expect(picker.value?.kind).toBe('pfx');

    const button = document.querySelector('imzo-sign-button');
    const signed = new Promise<{ pkcs7: string }>((resolve) =>
      button?.addEventListener('imzo-signed', (e) => resolve((e as CustomEvent).detail)),
    );
    button?.shadowRoot?.querySelector('button')?.click();
    expect(new TextDecoder().decode(readMockPkcs7((await signed).pkcs7).data)).toBe('Hujjat');
  });

  it('renders a QR code as SVG and reports the documentId', async () => {
    const server = mockEimzoServer();
    const store = configureImzo({
      desktop: false,
      mobile: { base: '/frontend/mobile', fetch: server.fetch },
    });
    await store.connect();
    const qr = document.createElement('imzo-mobile-qr') as unknown as ImzoMobileQrElement;
    document.body.append(qr);
    const id = await qr.start();
    expect(id).toMatch(/^DOC/);
    expect(server.requests.some((r) => r.path.endsWith('/status'))).toBe(true);
  });
});
