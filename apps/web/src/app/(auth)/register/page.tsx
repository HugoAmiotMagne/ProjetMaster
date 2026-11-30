'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation } from '@tanstack/react-query';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { z } from 'zod';

import { Button, Card, ErrorText, Field, Input } from '@/components/ui';
import { api, errorText } from '@/lib/api';

const schema = z.object({
  displayName: z.string().trim().min(2, 'Au moins 2 caractères.').max(80),
  email: z.email('Adresse e-mail invalide.'),
  password: z.string().min(10, 'Au moins 10 caractères.').max(128),
});
type FormValues = z.infer<typeof schema>;

export default function RegisterPage() {
  const router = useRouter();
  const { register, handleSubmit, formState } = useForm<FormValues>({ resolver: zodResolver(schema) });

  const signUp = useMutation({
    mutationFn: async (values: FormValues) => {
      await api.register(values);
      await api.login(values.email, values.password);
    },
    onSuccess: () => router.replace('/profile'),
  });

  return (
    <Card title="Créer un compte">
      <form onSubmit={handleSubmit((values) => signUp.mutate(values))} className="space-y-4" noValidate>
        <Field label="Prénom ou pseudo" error={formState.errors.displayName?.message}>
          <Input autoComplete="nickname" {...register('displayName')} />
        </Field>
        <Field label="Adresse e-mail" error={formState.errors.email?.message}>
          <Input type="email" autoComplete="email" {...register('email')} />
        </Field>
        <Field label="Mot de passe" hint="10 caractères minimum." error={formState.errors.password?.message}>
          <Input type="password" autoComplete="new-password" {...register('password')} />
        </Field>
        <ErrorText>{signUp.isError && errorText(signUp.error)}</ErrorText>
        <Button type="submit" className="w-full" disabled={signUp.isPending}>
          {signUp.isPending ? 'Création…' : 'Créer mon compte'}
        </Button>
      </form>
      <p className="mt-4 text-center text-sm text-slate-600">
        Déjà inscrit ?{' '}
        <Link href="/login" className="font-semibold text-brand-700 underline">
          Se connecter
        </Link>
      </p>
    </Card>
  );
}
