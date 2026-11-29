import type { MobilePrompt as Prompt } from '@imzokit/react';

/** Shows the QR code (desktop) or the "open E-IMZO" link (phone) while the app signs. */
export function MobilePrompt({ prompt }: { prompt: Prompt | undefined }) {
  if (prompt?.type === 'qr') {
    return (
      <div className="qr">
        {/* The SVG is generated locally by @imzokit/mobile, not taken from the network. */}
        <div dangerouslySetInnerHTML={{ __html: prompt.svg }} />
        <p>E-IMZO ilovasida QR kodni skanerlang</p>
      </div>
    );
  }
  if (prompt?.type === 'deeplink') return <a href={prompt.url}>E-IMZO ilovasini ochish</a>;
  return null;
}
