/**
 * Script-tag build: <script src="https://cdn.jsdelivr.net/npm/@imzokit/elements/dist/imzokit.iife.js"></script>
 * Registers the elements and exposes `window.ImzoKit`.
 */
import { defineImzoElements } from './elements.ts';

export * from './index.ts';

defineImzoElements();
