import { useMobileSign } from '@imzokit/react-native'; // + "plugins": ["@imzokit/react-native"] in app.json

export function Login() {
  const mobile = useMobileSign({ endpoints: 'https://your-site.uz/frontend/mobile' });
  const login = async () => {
    const { documentId } = await mobile.run({ auth: true }); // opens the E-IMZO ID-CARD app
    await fetch('https://your-site.uz/api/auth/mobile', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ documentId }),
    });
  };
  return <Button title="E-IMZO bilan kirish" onPress={login} disabled={mobile.pending} />;
}
