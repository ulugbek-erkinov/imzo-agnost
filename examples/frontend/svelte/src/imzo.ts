import type { LoginReply } from '@examples/shared/api';
import { imzoOptions } from '@examples/shared/imzo';
import { imzoStore, keysStore, loginStore, signStore } from '@imzokit/svelte';

/** App-wide ImzoKit stores; import them in any component and use with `$`. */
export const imzo = imzoStore(await imzoOptions()); // `$imzo.status`, `$imzo.channel`
export const keys = keysStore(imzo.store); // `$keys`: loaded when E-IMZO is ready
export const login = loginStore<LoginReply>(imzo.store); // challenge → sign → POST /api/auth/login
export const sign = signStore(imzo.store); // `$sign.pending`, `sign.run(key, data)`

void imzo.store.connect();
