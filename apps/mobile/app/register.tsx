import { zodResolver } from '@hookform/resolvers/zod';
import { Redirect } from 'expo-router';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { z } from 'zod';

import { Button, Card, ErrorText, Field, Screen } from '@/components/ui';
import { api, errorText } from '@/lib/api';
import { useSession } from '@/lib/session';

const schema = z.object({
  displayName: z.string().trim().min(2, 'Au moins 2 caractères.').max(80),
  email: z.email('Adresse e-mail invalide.'),
  password: z.string().min(10, 'Au moins 10 caractères.').max(128),
});
type FormValues = z.infer<typeof schema>;

export default function RegisterScreen() {
  const { status, signIn } = useSession();
  const [error, setError] = useState<string | null>(null);
  const { control, handleSubmit, formState } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { displayName: '', email: '', password: '' },
  });

  if (status === 'signedIn') {
    return <Redirect href="/profile" />;
  }

  const submit = handleSubmit(async (values) => {
    setError(null);
    try {
      await api.register(values);
      await signIn(values.email, values.password);
    } catch (caught) {
      setError(errorText(caught));
    }
  });

  return (
    <Screen>
      <Card>
        <Controller
          control={control}
          name="displayName"
          render={({ field, fieldState }) => (
            <Field label="Prénom ou pseudo" value={field.value} onChangeText={field.onChange} onBlur={field.onBlur} error={fieldState.error?.message} />
          )}
        />
        <Controller
          control={control}
          name="email"
          render={({ field, fieldState }) => (
            <Field
              label="Adresse e-mail"
              value={field.value}
              onChangeText={field.onChange}
              onBlur={field.onBlur}
              autoCapitalize="none"
              keyboardType="email-address"
              autoComplete="email"
              error={fieldState.error?.message}
            />
          )}
        />
        <Controller
          control={control}
          name="password"
          render={({ field, fieldState }) => (
            <Field
              label="Mot de passe (10 caractères minimum)"
              value={field.value}
              onChangeText={field.onChange}
              onBlur={field.onBlur}
              secureTextEntry
              autoComplete="new-password"
              error={fieldState.error?.message}
            />
          )}
        />
        <ErrorText message={error} />
        <Button label="Créer mon compte" onPress={submit} loading={formState.isSubmitting} style={{ marginTop: 12 }} />
      </Card>
    </Screen>
  );
}
