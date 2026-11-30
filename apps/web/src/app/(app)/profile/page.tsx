'use client';

import {
  ACTIVITY_LABELS,
  DIET_FLAGS,
  DIET_LABELS,
  GOAL_LABELS,
  SEX_LABELS,
  type SportProfile,
} from '@fitfridge/shared-types';
import { zodResolver } from '@hookform/resolvers/zod';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';

import { Button, Card, Checkbox, ErrorText, Field, Input, Loading, PageTitle, Select } from '@/components/ui';
import { api, errorText } from '@/lib/api';

const schema = z.object({
  birthDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date de naissance requise.'),
  sex: z.enum(['male', 'female']),
  heightCm: z.number('Taille requise.').min(100, 'Entre 100 et 250 cm.').max(250, 'Entre 100 et 250 cm.'),
  weightKg: z.number('Poids requis.').min(30, 'Entre 30 et 300 kg.').max(300, 'Entre 30 et 300 kg.'),
  activityLevel: z.enum(['sedentary', 'light', 'moderate', 'active', 'very_active']),
  goal: z.enum(['bulk', 'cut', 'maintain', 'endurance']),
  vegetarian: z.boolean(),
  vegan: z.boolean(),
  glutenFree: z.boolean(),
  lactoseFree: z.boolean(),
  allergies: z.string().max(400),
  healthDataConsent: z.boolean().refine((value) => value, 'Votre consentement est nécessaire pour enregistrer ces données.'),
});
type FormValues = z.infer<typeof schema>;

const DEFAULTS: FormValues = {
  birthDate: '',
  sex: 'male',
  heightCm: 175,
  weightKg: 70,
  activityLevel: 'moderate',
  goal: 'maintain',
  vegetarian: false,
  vegan: false,
  glutenFree: false,
  lactoseFree: false,
  allergies: '',
  healthDataConsent: false,
};

function toForm(profile: SportProfile, consent: boolean): FormValues {
  return {
    birthDate: profile.birthDate.slice(0, 10),
    sex: profile.sex,
    heightCm: profile.heightCm,
    weightKg: profile.weightKg,
    activityLevel: profile.activityLevel,
    goal: profile.goal,
    vegetarian: profile.vegetarian,
    vegan: profile.vegan,
    glutenFree: profile.glutenFree,
    lactoseFree: profile.lactoseFree,
    allergies: profile.allergies.join(', '),
    healthDataConsent: consent,
  };
}

export default function ProfilePage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const profile = useQuery({ queryKey: ['profile'], queryFn: () => api.getProfile() });
  const user = useQuery({ queryKey: ['me'], queryFn: () => api.me() });
  const { register, handleSubmit, reset, formState } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: DEFAULTS,
  });

  useEffect(() => {
    if (profile.data) {
      reset(toForm(profile.data, true));
    }
  }, [profile.data, reset]);

  const save = useMutation({
    mutationFn: ({ allergies, ...values }: FormValues) =>
      api.saveProfile({
        ...values,
        allergies: allergies
          .split(',')
          .map((entry) => entry.trim())
          .filter((entry) => entry.length >= 2),
      }),
    onSuccess: (saved) => {
      queryClient.setQueryData(['profile'], saved);
      void queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    },
  });

  const exportData = useMutation({
    mutationFn: () => api.exportData(),
    onSuccess: (data) => {
      const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }));
      const link = document.createElement('a');
      link.href = url;
      link.download = 'fitfridge-export.json';
      link.click();
      URL.revokeObjectURL(url);
    },
  });

  const deleteAccount = useMutation({
    mutationFn: () => api.deleteAccount(),
    onSuccess: () => {
      queryClient.clear();
      router.replace('/');
    },
  });

  if (profile.isPending) {
    return <Loading />;
  }
  const errors = formState.errors;
  const current = save.data ?? profile.data;

  return (
    <>
      <PageTitle title="Profil sportif" />
      <div className="grid gap-6 lg:grid-cols-3">
        <Card title="Mes informations" className="lg:col-span-2">
          <form onSubmit={handleSubmit((values) => save.mutate(values))} className="space-y-4" noValidate>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Date de naissance" error={errors.birthDate?.message}>
                <Input type="date" {...register('birthDate')} />
              </Field>
              <Field label="Sexe" hint="Utilisé par la formule de Mifflin-St Jeor.">
                <Select {...register('sex')}>
                  {Object.entries(SEX_LABELS).map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field label="Taille (cm)" error={errors.heightCm?.message}>
                <Input type="number" inputMode="decimal" {...register('heightCm', { valueAsNumber: true })} />
              </Field>
              <Field label="Poids (kg)" error={errors.weightKg?.message}>
                <Input type="number" inputMode="decimal" step="0.1" {...register('weightKg', { valueAsNumber: true })} />
              </Field>
              <Field label="Niveau d'activité">
                <Select {...register('activityLevel')}>
                  {Object.entries(ACTIVITY_LABELS).map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field label="Objectif">
                <Select {...register('goal')}>
                  {Object.entries(GOAL_LABELS).map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </Select>
              </Field>
            </div>

            <fieldset>
              <legend className="mb-1 text-sm font-medium text-slate-700">Régime alimentaire</legend>
              <div className="grid gap-x-4 sm:grid-cols-2">
                {DIET_FLAGS.map((flag) => (
                  <Checkbox key={flag} label={DIET_LABELS[flag]} {...register(flag)} />
                ))}
              </div>
            </fieldset>

            <Field label="Allergies" hint="Séparées par des virgules, par exemple : arachide, crevette.">
              <Input {...register('allergies')} />
            </Field>

            <div>
              <Checkbox
                label="J'accepte que mon poids, mes allergies et mon objectif (données de santé) soient enregistrés pour calculer mes besoins."
                {...register('healthDataConsent')}
              />
              {errors.healthDataConsent && (
                <p role="alert" className="text-xs font-medium text-red-700">
                  {errors.healthDataConsent.message}
                </p>
              )}
            </div>

            <ErrorText>{save.isError && errorText(save.error)}</ErrorText>
            <Button type="submit" disabled={save.isPending}>
              {save.isPending ? 'Enregistrement…' : 'Enregistrer et calculer'}
            </Button>
            {save.isSuccess && (
              <span role="status" className="ml-3 text-sm text-brand-700">
                Profil enregistré.
              </span>
            )}
          </form>
        </Card>

        <div className="space-y-6">
          <Card title="Mes besoins">
            {current ? (
              <dl className="space-y-2 text-sm">
                {(
                  [
                    ['Métabolisme de base', `${current.bmr} kcal`],
                    ['Dépense journalière', `${current.tdee} kcal`],
                    ['Objectif calorique', `${current.targetCalories} kcal`],
                    ['Protéines', `${current.targetProteinG} g`],
                    ['Glucides', `${current.targetCarbsG} g`],
                    ['Lipides', `${current.targetFatG} g`],
                  ] as const
                ).map(([label, value]) => (
                  <div key={label} className="flex justify-between">
                    <dt className="text-slate-600">{label}</dt>
                    <dd className="font-semibold">{value}</dd>
                  </div>
                ))}
                <p className="pt-2 text-xs text-slate-500">Estimations indicatives, qui ne remplacent pas un avis médical.</p>
              </dl>
            ) : (
              <p className="text-sm text-slate-500">Enregistrez votre profil pour calculer vos besoins.</p>
            )}
          </Card>

          <Card title="Mon compte et mes données">
            <p className="mb-3 text-sm text-slate-600">{user.data?.email}</p>
            <div className="space-y-2">
              <Button variant="secondary" className="w-full" onClick={() => exportData.mutate()} disabled={exportData.isPending}>
                Exporter mes données (JSON)
              </Button>
              <Button
                variant="danger"
                className="w-full"
                disabled={deleteAccount.isPending}
                onClick={() => {
                  if (window.confirm('Supprimer définitivement votre compte et toutes vos données ?')) {
                    deleteAccount.mutate();
                  }
                }}
              >
                Supprimer mon compte
              </Button>
              <ErrorText>
                {(exportData.isError && errorText(exportData.error)) || (deleteAccount.isError && errorText(deleteAccount.error))}
              </ErrorText>
            </div>
          </Card>
        </div>
      </div>
    </>
  );
}
