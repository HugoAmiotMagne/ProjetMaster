'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { z } from 'zod';

import { Button, Card, ErrorText, Field, Input } from '@/components/ui';
import { api, errorText } from '@/lib/api';

const schema = z.object({
  email: z.email('Adresse e-mail invalide.'),
  password: z.string().min(1, 'Mot de passe requis.'),
});
type FormValues = z.infer<typeof schema>;

export default function LoginPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { register, handleSubmit, formState } = useForm<FormValues>({ resolver: zodResolver(schema) });

  const login = useMutation({
    mutationFn: (values: FormValues) => api.login(values.email, values.password),
    onSuccess: () => {
      queryClient.clear();
      router.replace('/dashboard');
    },
  });

  return (
    <Card title="Connexion">
      <form onSubmit={handleSubmit((values) => login.mutate(values))} className="space-y-4" noValidate>
        <Field label="Adresse e-mail" error={formState.errors.email?.message}>
          <Input type="email" autoComplete="email" {...register('email')} />
        </Field>
        <Field label="Mot de passe" error={formState.errors.password?.message}>
          <Input type="password" autoComplete="current-password" {...register('password')} />
        </Field>
        <ErrorText>{login.isError && errorText(login.error)}</ErrorText>
        <Button type="submit" className="w-full" disabled={login.isPending}>
          {login.isPending ? 'Connexion…' : 'Se connecter'}
        </Button>
      </form>
      <p className="mt-4 text-center text-sm text-slate-600">
        Pas encore de compte ?{' '}
        <Link href="/register" className="font-semibold text-brand-700 underline">
          Créer un compte
        </Link>
      </p>
    </Card>
  );
}
