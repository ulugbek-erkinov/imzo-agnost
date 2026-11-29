import {
  type ImzoSnapshot,
  isExpired,
  isImzoError,
  type KeyRef,
  keyRefId,
  keyRefLabel,
  type MobileIntent,
} from '@imzokit/core';
import { encodeQr, qrPath } from '@imzokit/mobile';
import { h, ImzoElement } from './base.ts';
import { EIMZO_DOWNLOAD_URL, t } from './i18n.ts';

/** `<imzo-status>`: what the user needs to do before signing (install E-IMZO, allow access, ...). */
export class ImzoStatusElement extends ImzoElement {
  protected render(s: ImzoSnapshot): Node[] {
    const lang = this.locale;
    const message = (key: Parameters<typeof t>[1], part = 'message') =>
      h('p', { part }, t(lang, key, { version: s.version ?? '' }));
    if (s.status === 'idle' || s.status === 'connecting') return [message('connecting')];
    if (s.channel === 'desktop') return [message('ready')];
    switch (s.desktop) {
      case 'not-installed':
        return [
          message(
            s.channel === 'mobile' ? 'mobileReady' : 'notInstalled',
            s.channel ? 'message' : 'message error',
          ),
          h(
            'a',
            { part: 'link', href: EIMZO_DOWNLOAD_URL, target: '_blank', rel: 'noopener' },
            t(lang, 'download'),
          ),
        ];
      case 'permission-denied':
        return [message('permissionDenied', 'message error')];
      case 'outdated':
        return [
          message('outdated', 'message error'),
          h(
            'a',
            { part: 'link', href: EIMZO_DOWNLOAD_URL, target: '_blank', rel: 'noopener' },
            t(lang, 'download'),
          ),
        ];
      case 'api-key-rejected':
        return [message('apiKeyRejected', 'message error')];
      default:
        return [message(s.channel === 'mobile' ? 'mobileReady' : 'unavailable')];
    }
  }
}

/**
 * `<imzo-key-picker>`: radio list of desktop keys. Expired certificates are shown but disabled.
 * Read `.value` (a KeyRef) or listen for `imzo-key-change`.
 */
export class ImzoKeyPickerElement extends ImzoElement {
  #value: KeyRef | undefined;
  #requested = false;

  constructor() {
    super(`
      fieldset { border: 0; margin: 0; padding: 0; display: grid; gap: .5em; }
      label { display: flex; gap: .5em; align-items: baseline; padding: .5em; border: 1px solid var(--imzo-border, #d0d5dd); border-radius: var(--imzo-radius, 8px); }
      label[aria-disabled="true"] { opacity: .55; }
      small { color: var(--imzo-muted, #667085); }
    `);
  }

  get value(): KeyRef | undefined {
    return this.#value;
  }

  protected render(s: ImzoSnapshot): Node[] {
    if (s.channel !== 'desktop') return [];
    if (!this.#requested) {
      this.#requested = true;
      const kinds = this.getAttribute('kinds')?.split(/\s+/).filter(Boolean) as
        | KeyRef['kind'][]
        | undefined;
      void this.store.refreshKeys(kinds ? { kinds } : undefined).catch(() => undefined);
    }
    if (s.keysLoading && s.keys.length === 0) return [h('p', { part: 'message' }, '…')];
    if (s.keys.length === 0) return [h('p', { part: 'message' }, t(this.locale, 'noKeys'))];

    const fieldset = h('fieldset', { part: 'list' });
    for (const key of s.keys) {
      const id = keyRefId(key);
      const cert = 'cert' in key ? key.cert : undefined;
      const expired = cert ? isExpired(cert) : false;
      const input = h('input', {
        type: 'radio',
        name: 'imzo-key',
        value: id,
        disabled: expired,
      }) as HTMLInputElement;
      input.checked = this.#value !== undefined && keyRefId(this.#value) === id;
      input.addEventListener('change', () => {
        this.#value = key;
        this.emit('imzo-key-change', key);
      });
      const details = cert
        ? `${cert.pinfl ?? cert.tin ?? ''} · ${expired ? t(this.locale, 'expired') : `${t(this.locale, 'validTo')} ${cert.validTo?.toLocaleDateString() ?? ''}`}`
        : '';
      fieldset.append(
        h(
          'label',
          { part: 'option', 'aria-disabled': expired ? 'true' : 'false' },
          input,
          h('span', {}, keyRefLabel(key)),
          h('small', {}, details),
        ),
      );
    }
    return [fieldset];
  }
}

/**
 * `<imzo-sign-button for="picker-id" data="text to sign">`: signs with the key chosen in the picker.
 * Set `.data` for bytes or a Blob. Emits `imzo-signed` (SignResult) or `imzo-error` (ImzoError).
 */
export class ImzoSignButtonElement extends ImzoElement {
  data: Uint8Array | Blob | string | undefined;
  #busy = false;

  protected render(s: ImzoSnapshot): Node[] {
    const button = h(
      'button',
      { part: 'button', type: 'button', disabled: this.#busy || s.channel !== 'desktop' },
      t(this.locale, this.#busy ? 'signing' : 'sign'),
    );
    button.addEventListener('click', () => void this.#sign());
    return [button];
  }

  async #sign(): Promise<void> {
    const forId = this.getAttribute('for');
    const picker = forId
      ? (this.getRootNode() as Document | ShadowRoot).getElementById(forId)
      : null;
    const key = picker instanceof ImzoKeyPickerElement ? picker.value : undefined;
    if (!key) {
      this.emit('imzo-error', new Error(t(this.locale, 'selectKey')));
      return;
    }
    this.#busy = true;
    this.update();
    try {
      const data = this.data ?? this.getAttribute('data') ?? '';
      this.emit(
        'imzo-signed',
        await this.store.sign(key, data, { detached: this.hasAttribute('detached') }),
      );
    } catch (error) {
      this.emit('imzo-error', error);
    } finally {
      this.#busy = false;
      this.update();
    }
  }
}

/**
 * `<imzo-mobile-qr>`: runs the ID-card flow on `start()`: a QR code on desktops, an
 * "Open E-IMZO" link on phones. Set `.document` to sign; leave it unset for login.
 * Emits `imzo-mobile-done` ({ documentId }) or `imzo-error`.
 */
export class ImzoMobileQrElement extends ImzoElement {
  document: Uint8Array | Blob | string | undefined;
  #view: Node[] = [];

  constructor() {
    super(
      'svg { width: var(--imzo-qr-size, 240px); height: auto; display: block; } p { margin: .5em 0 0; }',
    );
  }

  protected render(): Node[] {
    return this.#view;
  }

  #show(...nodes: Node[]): void {
    this.#view = nodes;
    this.update();
  }

  /** Start a session. Resolves with the documentId your backend should verify. */
  async start(): Promise<string | undefined> {
    const lang = this.locale;
    const intent: MobileIntent =
      this.document === undefined ? { auth: true } : { sign: this.document };
    try {
      const done = await this.store.mobileSign(intent, (event) => {
        if (event.type === 'qr')
          this.#show(qrSvg(event.code), h('p', { part: 'message' }, t(lang, 'scanQr')));
        if (event.type === 'deeplink')
          this.#show(h('a', { part: 'link button', href: event.url }, t(lang, 'openApp')));
        if (event.type === 'waiting') {
          const last = this.#view.filter(
            (n) => !(n instanceof HTMLElement && n.dataset.waiting === ''),
          );
          const note = h(
            'p',
            { part: 'message', 'data-waiting': true },
            t(lang, 'waiting', { seconds: Math.ceil(event.remainingMs / 1000) }),
          );
          this.#show(...last, note);
        }
      });
      this.#show(h('p', { part: 'message' }, t(lang, 'done')));
      this.emit('imzo-mobile-done', { documentId: done.documentId });
      return done.documentId;
    } catch (error) {
      this.#show(
        h('p', { part: 'message error' }, isImzoError(error) ? error.message : String(error)),
      );
      this.emit('imzo-error', error);
      return undefined;
    }
  }
}

/** Build the QR as SVG DOM nodes (no innerHTML). */
function qrSvg(code: string): SVGSVGElement {
  const qr = encodeQr(code);
  const ns = 'http://www.w3.org/2000/svg';
  const full = String(qr.size + 8);
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('viewBox', `0 0 ${full} ${full}`);
  svg.setAttribute('shape-rendering', 'crispEdges');
  svg.setAttribute('role', 'img');
  svg.setAttribute('aria-label', 'E-IMZO QR');
  svg.setAttribute('part', 'qr');
  const bg = document.createElementNS(ns, 'rect');
  bg.setAttribute('width', '100%');
  bg.setAttribute('height', '100%');
  bg.setAttribute('fill', '#fff');
  const path = document.createElementNS(ns, 'path');
  path.setAttribute('d', qrPath(qr, 4));
  path.setAttribute('fill', '#000');
  svg.append(bg, path);
  return svg;
}

const TAGS = {
  'imzo-status': ImzoStatusElement,
  'imzo-key-picker': ImzoKeyPickerElement,
  'imzo-sign-button': ImzoSignButtonElement,
  'imzo-mobile-qr': ImzoMobileQrElement,
} as const;

/** Register the custom elements (idempotent). */
export function defineImzoElements(registry: CustomElementRegistry = customElements): void {
  for (const [tag, ctor] of Object.entries(TAGS))
    if (!registry.get(tag)) registry.define(tag, ctor);
}
