import { clientIp, proxy } from '@/lib/imzo';

// Browser-facing e-imzo-server routes; anything outside the allowlist is a 404.
const handle = (request: Request) => proxy(request, clientIp(request));

export { handle as GET, handle as POST };
