import { createImzo } from '@imzokit/core';
import { loopbackPermission } from '@imzokit/transport';

// Before connecting, explain why the browser is about to ask
if ((await loopbackPermission()) === 'prompt') showExplainer();

const state = await createImzo({ desktop: {} }).connect();
if (state.desktop === 'permission-denied') {
  showHelp(); // "Site settings -> Local network access -> Allow", then reload
}
