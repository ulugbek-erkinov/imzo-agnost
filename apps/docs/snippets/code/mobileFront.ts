import { mobileSign } from '@imzokit/mobile';

const done = await mobileSign(
  { endpoints: '/frontend/mobile', intent: { auth: true } },   // or { sign: documentBytes }
  (event) => {
    if (event.type === 'qr') qrBox.innerHTML = event.svg;      // desktop: scan with the phone
    if (event.type === 'deeplink') location.href = event.url;   // phone: opens E-IMZO ID-CARD
    if (event.type === 'waiting') timer.textContent = `${Math.ceil(event.remainingMs / 1000)} s`;
  },
);

await fetch(`/api/login/mobile/${done.documentId}`, { method: 'POST' });
