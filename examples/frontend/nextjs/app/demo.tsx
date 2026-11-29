'use client';

import {
  describeStatus,
  type LoginReply,
  type VerifyReply,
  verifyDocument,
} from '@examples/shared/api';
import { imzoOptions, MOCK } from '@examples/shared/imzo';
import {
  type ImzoOptions,
  ImzoProvider,
  type KeyRef,
  keyRefId,
  keyRefLabel,
  useImzo,
  useKeys,
  useLogin,
  useSign,
} from '@imzokit/react';
import { useEffect, useState } from 'react';

export function Demo() {
  // E-IMZO is reached from the browser only: build the options after hydration.
  const [options, setOptions] = useState<ImzoOptions>();
  useEffect(() => {
    void imzoOptions().then(setOptions);
  }, []);
  if (!options) return <h1>ImzoKit · Next.js</h1>;
  return (
    <ImzoProvider options={options}>
      <App />
    </ImzoProvider>
  );
}

function App() {
  const imzo = useImzo();
  const { keys } = useKeys();
  const [chosen, setChosen] = useState<string>();
  const key: KeyRef | undefined = keys.find((k) => keyRefId(k) === chosen) ?? keys[0];
  const desktop = imzo.channel === 'desktop';
  const login = useLogin<LoginReply>();
  const sign = useSign();
  const [text, setText] = useState('Shartnoma №1. Tomonlar quyidagilarga kelishdilar…');
  const [verified, setVerified] = useState<VerifyReply>();
  const [error, setError] = useState<string>();
  const user = login.result?.user;

  async function signAndVerify() {
    if (!key) return;
    setError(undefined);
    try {
      const { pkcs7 } = await sign.run(key, text);
      setVerified(await verifyDocument(text, pkcs7));
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
  }

  return (
    <>
      <h1>ImzoKit · Next.js</h1>
      <p className="status">
        {describeStatus(imzo)} {MOCK && <span className="badge">demo</span>}
      </p>
      <section>
        <h2>1. Kirish</h2>
        {desktop && (
          <select
            aria-label="Kalit"
            value={key ? keyRefId(key) : ''}
            onChange={(e) => setChosen(e.target.value)}
          >
            {keys.map((k) => (
              <option key={keyRefId(k)} value={keyRefId(k)}>
                {keyRefLabel(k)}
              </option>
            ))}
          </select>
        )}
        <p className="row">
          {desktop && (
            <button
              type="button"
              disabled={login.pending || !key}
              onClick={() => key && login.run(key).catch(() => {})}
            >
              Kalit bilan kirish
            </button>
          )}
          <button
            type="button"
            className="secondary"
            disabled={login.pending}
            onClick={() => login.run('mobile').catch(() => {})}
          >
            E-IMZO ilovasi (ID-karta)
          </button>
        </p>
        {login.prompt?.type === 'qr' && (
          <div className="qr">
            {/* Generated locally by @imzokit/mobile. */}
            <div dangerouslySetInnerHTML={{ __html: login.prompt.svg }} />
            <p>E-IMZO ilovasida QR kodni skanerlang</p>
          </div>
        )}
        {login.prompt?.type === 'deeplink' && (
          <a href={login.prompt.url}>E-IMZO ilovasini ochish</a>
        )}
        {user && (
          <>
            <p className="ok">Kirdingiz ✓</p>
            <dl>
              <dt>F.I.Sh.</dt>
              <dd>{user.name}</dd>
              <dt>JShShIR</dt>
              <dd>{user.pinfl ?? '—'}</dd>
              <dt>STIR</dt>
              <dd>{user.tin ?? '—'}</dd>
            </dl>
          </>
        )}
        {login.error && <p className="error">{login.error.message}</p>}
      </section>
      <section>
        <h2>2. Hujjat imzolash</h2>
        <textarea value={text} onChange={(e) => setText(e.target.value)} />
        <button type="button" disabled={sign.pending || !key} onClick={signAndVerify}>
          Imzolash va tekshirish
        </button>
        {verified?.signers.map((s) => (
          <p className="ok" key={s.serialNumber}>
            ✓ {s.name} imzoladi ({s.signingTime}), sertifikat {s.serialNumber}
          </p>
        ))}
        {error && <p className="error">{error}</p>}
      </section>
    </>
  );
}
