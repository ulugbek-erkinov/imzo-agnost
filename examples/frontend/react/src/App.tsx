import { describeStatus, type LoginReply, verifyDocument } from '@examples/shared/api';
import { MOCK } from '@examples/shared/imzo';
import {
  type KeyRef,
  keyRefId,
  keyRefLabel,
  useImzo,
  useKeys,
  useLogin,
  useSign,
} from '@imzokit/react';
import { useState } from 'react';
import { MobilePrompt } from './MobilePrompt.tsx';

// #region app
export function App() {
  const imzo = useImzo(); // connection state: status, channel, version, keys…
  const { keys } = useKeys(); // desktop keys, loaded when E-IMZO is ready
  const [keyId, setKeyId] = useState<string>();
  const key: KeyRef | undefined = keys.find((k) => keyRefId(k) === keyId) ?? keys[0];
  const desktop = imzo.channel === 'desktop';

  return (
    <>
      <h1>ImzoKit · React</h1>
      <p className="status">
        {describeStatus(imzo)} {MOCK && <span className="badge">demo</span>}
      </p>
      <LoginSection keys={keys} selected={key} onSelect={setKeyId} desktop={desktop} />
      <SignSection selected={key} />
    </>
  );
}
// #endregion app

// #region login
function LoginSection(props: {
  keys: readonly KeyRef[];
  selected: KeyRef | undefined;
  onSelect: (id: string) => void;
  desktop: boolean;
}) {
  // Challenge → sign → POST /api/auth/login (or the E-IMZO app via QR / deeplink).
  const login = useLogin<LoginReply>();
  const user = login.result?.user;

  return (
    <section>
      <h2>1. Kirish</h2>
      {props.desktop && (
        <select
          aria-label="Kalit"
          value={props.selected ? keyRefId(props.selected) : ''}
          onChange={(e) => props.onSelect(e.target.value)}
        >
          {props.keys.map((k) => (
            <option key={keyRefId(k)} value={keyRefId(k)}>
              {keyRefLabel(k)}
            </option>
          ))}
        </select>
      )}
      <p className="row">
        {props.desktop && (
          <button
            type="button"
            disabled={login.pending || !props.selected}
            onClick={() => props.selected && login.run(props.selected).catch(() => {})}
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
      <MobilePrompt prompt={login.prompt} />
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
  );
}
// #endregion login

// #region sign
function SignSection({ selected }: { selected: KeyRef | undefined }) {
  const [text, setText] = useState('Shartnoma №1. Tomonlar quyidagilarga kelishdilar…');
  const sign = useSign(); // { run, pending, error, result }
  const [verified, setVerified] = useState<Awaited<ReturnType<typeof verifyDocument>>>();
  const [error, setError] = useState<string>();

  async function signAndVerify() {
    if (!selected) return;
    setError(undefined);
    try {
      const { pkcs7 } = await sign.run(selected, text);
      setVerified(await verifyDocument(text, pkcs7)); // the backend timestamps and verifies
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
  }

  return (
    <section>
      <h2>2. Hujjat imzolash</h2>
      <textarea value={text} onChange={(e) => setText(e.target.value)} />
      <button type="button" disabled={sign.pending || !selected} onClick={signAndVerify}>
        Imzolash va tekshirish
      </button>
      {verified?.signers.map((s) => (
        <p className="ok" key={s.serialNumber}>
          ✓ {s.name} imzoladi ({s.signingTime}), sertifikat {s.serialNumber}
        </p>
      ))}
      {error && <p className="error">{error}</p>}
    </section>
  );
}
// #endregion sign
