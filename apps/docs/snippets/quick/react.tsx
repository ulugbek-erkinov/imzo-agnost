import { ImzoProvider, keyRefId, keyRefLabel, useKeys, useLogin } from '@imzokit/react';

function Login() {
  const { keys } = useKeys(); // desktop E-IMZO keys
  const login = useLogin<{ user: { name: string } }>(); // challenge → sign → your backend
  if (login.result) return <p>Salom, {login.result.user.name}</p>;
  return (
    <>
      {keys.map((key) => (
        <button key={keyRefId(key)} onClick={() => login.run(key)}>{keyRefLabel(key)}</button>
      ))}
      <button onClick={() => login.run('mobile')}>E-IMZO ilovasi (ID-karta)</button>
      {login.prompt?.type === 'qr' && <div dangerouslySetInnerHTML={{ __html: login.prompt.svg }} />}
    </>
  );
}

export const App = () => (
  <ImzoProvider options={{ mobile: '/frontend/mobile' }}>
    <Login />
  </ImzoProvider>
);
