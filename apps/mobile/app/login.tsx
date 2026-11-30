import { Link, Redirect } from 'expo-router';
import { useState } from 'react';
import { Text } from 'react-native';

import { Button, Card, ErrorText, Field, Screen, styles } from '@/components/ui';
import { errorText } from '@/lib/api';
import { useSession } from '@/lib/session';

export default function LoginScreen() {
  const { status, signIn } = useSession();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  if (status === 'signedIn') {
    return <Redirect href="/" />;
  }

  async function submit() {
    setError(null);
    setBusy(true);
    try {
      await signIn(email, password);
    } catch (caught) {
      setError(errorText(caught));
    } finally {
      setBusy(false);
    }
  }

  return (
    <Screen>
      <Text style={[styles.title, { textAlign: 'center', marginTop: 12 }]}>FitFridge</Text>
      <Card>
        <Field
          label="Adresse e-mail"
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          autoComplete="email"
          keyboardType="email-address"
          textContentType="emailAddress"
        />
        <Field
          label="Mot de passe"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          autoComplete="current-password"
          textContentType="password"
          onSubmitEditing={submit}
        />
        <ErrorText message={error} />
        <Button label="Se connecter" onPress={submit} loading={busy} disabled={email === '' || password === ''} style={{ marginTop: 12 }} />
      </Card>
      <Link href="/register" style={[styles.link, { textAlign: 'center', padding: 12 }]}>
        Créer un compte
      </Link>
    </Screen>
  );
}
