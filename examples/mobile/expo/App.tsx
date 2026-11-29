import { useMobileSign } from '@imzokit/react-native';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

/**
 * Your backend (any example in examples/backend). It proxies /frontend/mobile/* to
 * e-imzo-server and verifies the result. Use HTTPS in production.
 */
const API = process.env.EXPO_PUBLIC_API_URL ?? 'https://your-site.uz';

interface User {
  name: string;
  pinfl: string | null;
}

async function post<T>(path: string, body: unknown): Promise<T> {
  const response = await fetch(`${API}${path}`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body),
  });
  const json = await response.json();
  if (!response.ok) throw new Error(json?.error?.message ?? `HTTP ${response.status}`);
  return json as T;
}

export default function App() {
  // Opens the E-IMZO ID-CARD app by deeplink and polls until it uploads the signature.
  const mobile = useMobileSign({ endpoints: `${API}/frontend/mobile` });
  const [user, setUser] = useState<User>();
  const [text, setText] = useState('Shartnoma №1. Tomonlar quyidagilarga kelishdilar…');
  const [signed, setSigned] = useState<string>();
  const [error, setError] = useState<string>();

  const guard = (action: () => Promise<void>) => async () => {
    setError(undefined);
    try {
      await action();
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
  };

  // Login: the phone signs a server challenge; the backend checks it and returns the user.
  const login = guard(async () => {
    const { documentId } = await mobile.run({ auth: true });
    const reply = await post<{ user: User }>('/api/auth/mobile', { documentId });
    setUser(reply.user);
  });

  // Signing: the phone signs your document. Verify it on your backend with
  // ImzoServer.mobile.verify(documentId, document) before trusting it.
  const sign = guard(async () => {
    const { documentId } = await mobile.run({ sign: text });
    setSigned(documentId);
  });

  const failure = error ?? mobile.error?.message;

  return (
    <View style={styles.page}>
      <Text style={styles.title}>ImzoKit · React Native</Text>

      <Pressable style={styles.button} onPress={login} disabled={mobile.pending}>
        <Text style={styles.buttonText}>E-IMZO ilovasi bilan kirish</Text>
      </Pressable>
      {user && (
        <Text style={styles.ok}>
          Kirdingiz ✓ {user.name} ({user.pinfl ?? '—'})
        </Text>
      )}

      <TextInput style={styles.input} value={text} onChangeText={setText} multiline />
      <Pressable style={styles.button} onPress={sign} disabled={mobile.pending}>
        <Text style={styles.buttonText}>Hujjatni imzolash</Text>
      </Pressable>
      {signed && <Text style={styles.ok}>Imzolandi ✓ documentId: {signed}</Text>}

      {mobile.pending && (
        <View style={styles.row}>
          <ActivityIndicator />
          <Text>
            E-IMZO ilovasida tasdiqlang
            {mobile.event?.type === 'waiting'
              ? ` (${Math.ceil(mobile.event.remainingMs / 1000)} s)`
              : '…'}
          </Text>
        </View>
      )}
      {failure && <Text style={styles.error}>{failure}</Text>}
      <StatusBar style="auto" />
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, padding: 24, paddingTop: 72, gap: 12 },
  title: { fontSize: 22, fontWeight: '700' },
  button: { backgroundColor: '#0b7a5b', borderRadius: 8, padding: 14, alignItems: 'center' },
  buttonText: { color: '#fff', fontWeight: '600' },
  input: { borderWidth: 1, borderColor: '#ccc', borderRadius: 8, padding: 10, minHeight: 80 },
  row: { flexDirection: 'row', gap: 8, alignItems: 'center' },
  ok: { color: '#0b7a5b' },
  error: { color: '#c62828' },
});
