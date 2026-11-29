import { createImzo, type ImzoOptions, type ImzoSnapshot, type ImzoStore } from '@imzokit/core';
import { type Lang, langOf } from './i18n.ts';

let shared: ImzoStore | undefined;

/** Configure the store all ImzoKit elements on the page share. Call once, before or after defining them. */
export function configureImzo(options: ImzoOptions | ImzoStore = {}): ImzoStore {
  shared = 'getSnapshot' in options ? options : createImzo(options);
  void shared.connect();
  return shared;
}

/** The shared store, created with defaults on first use. */
export function getImzo(): ImzoStore {
  return shared ?? configureImzo();
}

type Child = Node | string | false | null | undefined;

/** Tiny DOM builder: no innerHTML anywhere, so the elements work under strict CSP and Trusted Types. */
export function h(
  tag: string,
  attrs: Readonly<Record<string, string | boolean | undefined>> = {},
  ...children: Child[]
): HTMLElement {
  const el = document.createElement(tag);
  for (const [name, value] of Object.entries(attrs)) {
    if (value === true) el.setAttribute(name, '');
    else if (typeof value === 'string') el.setAttribute(name, value);
  }
  for (const child of children) if (child) el.append(child);
  return el;
}

const BASE_CSS = `
:host { display: block; font: inherit; color: var(--imzo-color, inherit); }
:host([hidden]) { display: none; }
[part~="message"] { margin: 0; }
[part~="error"] { color: var(--imzo-error-color, #b42318); }
button { font: inherit; cursor: pointer; padding: .5em 1em; border-radius: var(--imzo-radius, 8px);
  border: 1px solid var(--imzo-accent, #0b6bcb); background: var(--imzo-accent, #0b6bcb); color: var(--imzo-accent-contrast, #fff); }
button:disabled { opacity: .6; cursor: default; }
a { color: var(--imzo-accent, #0b6bcb); }
`;

/** Shared lifecycle: shadow root, styles, store subscription, re-render on change. */
export abstract class ImzoElement extends HTMLElement {
  protected readonly root: ShadowRoot;
  #unsubscribe: (() => void) | undefined;

  constructor(css = '') {
    super();
    this.root = this.attachShadow({ mode: 'open' });
    const style = document.createElement('style');
    style.textContent = BASE_CSS + css;
    this.root.append(style);
  }

  protected get store(): ImzoStore {
    return getImzo();
  }

  protected get locale(): Lang {
    return langOf(this);
  }

  connectedCallback(): void {
    this.#unsubscribe = this.store.subscribe(() => this.update());
    this.update();
  }

  disconnectedCallback(): void {
    this.#unsubscribe?.();
  }

  /** Replace everything but the stylesheet with `render()`'s output. */
  protected update(): void {
    const style = this.root.firstChild;
    this.root.replaceChildren(...(style ? [style] : []), ...this.render(this.store.getSnapshot()));
  }

  protected emit<T>(name: string, detail: T): void {
    this.dispatchEvent(new CustomEvent(name, { detail, bubbles: true, composed: true }));
  }

  protected abstract render(snapshot: ImzoSnapshot): Node[];
}
