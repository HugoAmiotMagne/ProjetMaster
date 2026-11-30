import {
  ACTIVITY_LABELS,
  DIET_FLAGS,
  DIET_LABELS,
  GOAL_LABELS,
  SEX_LABELS,
  type ActivityLevel,
  type DietFlag,
  type Goal,
  type Sex,
} from '@fitfridge/shared-types';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { Alert, Share, Text, View } from 'react-native';

import { Button, Card, Chip, ChipGroup, ErrorText, Field, Loading, Screen, styles } from '@/components/ui';
import { api, errorText } from '@/lib/api';
import { useSession } from '@/lib/session';

const ACTIVITY_SHORT: Record<ActivityLevel, string> = {
  sedentary: 'Sédentaire',
  light: '1 à 3 séances',
  moderate: '3 à 5 séances',
  active: '6 à 7 séances',
  very_active: 'Bi-quotidien',
};

const number = (value: string): number => Number(value.replace(',', '.'));

export default function ProfileScreen() {
  const { signOut } = useSession();
  const queryClient = useQueryClient();
  const profile = useQuery({ queryKey: ['profile'], queryFn: () => api.getProfile() });
  const user = useQuery({ queryKey: ['me'], queryFn: () => api.me() });

  const [birthDate, setBirthDate] = useState('');
  const [sex, setSex] = useState<Sex>('male');
  const [height, setHeight] = useState('');
  const [weight, setWeight] = useState('');
  const [activityLevel, setActivityLevel] = useState<ActivityLevel>('moderate');
  const [goal, setGoal] = useState<Goal>('maintain');
  const [diets, setDiets] = useState<Record<DietFlag, boolean>>({ vegetarian: false, vegan: false, glutenFree: false, lactoseFree: false });
  const [allergies, setAllergies] = useState('');
  const [consent, setConsent] = useState(false);

  useEffect(() => {
    const data = profile.data;
    if (!data) {
      return;
    }
    setBirthDate(data.birthDate.slice(0, 10));
    setSex(data.sex);
    setHeight(String(data.heightCm));
    setWeight(String(data.weightKg));
    setActivityLevel(data.activityLevel);
    setGoal(data.goal);
    setDiets({ vegetarian: data.vegetarian, vegan: data.vegan, glutenFree: data.glutenFree, lactoseFree: data.lactoseFree });
    setAllergies(data.allergies.join(', '));
    setConsent(true);
  }, [profile.data]);

  const errors = {
    birthDate: /^\d{4}-\d{2}-\d{2}$/.test(birthDate) ? undefined : 'Format attendu : AAAA-MM-JJ.',
    height: number(height) >= 100 && number(height) <= 250 ? undefined : 'Entre 100 et 250 cm.',
    weight: number(weight) >= 30 && number(weight) <= 300 ? undefined : 'Entre 30 et 300 kg.',
  };
  const valid = !errors.birthDate && !errors.height && !errors.weight && consent;
  const [touched, setTouched] = useState(false);

  const save = useMutation({
    mutationFn: () =>
      api.saveProfile({
        birthDate,
        sex,
        heightCm: number(height),
        weightKg: number(weight),
        activityLevel,
        goal,
        ...diets,
        allergies: allergies
          .split(',')
          .map((entry) => entry.trim())
          .filter((entry) => entry.length >= 2),
        healthDataConsent: consent,
      }),
    onSuccess: (saved) => {
      queryClient.setQueryData(['profile'], saved);
      void queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    },
  });

  const exportData = useMutation({
    mutationFn: () => api.exportData(),
    onSuccess: (data) => Share.share({ title: 'Mes données FitFridge', message: JSON.stringify(data, null, 2) }),
  });
  const deleteAccount = useMutation({ mutationFn: () => api.deleteAccount(), onSuccess: signOut });

  if (profile.isPending) {
    return <Loading />;
  }
  const current = save.data ?? profile.data;

  return (
    <Screen>
      {current && (
        <Card title="Mes besoins">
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
            <View key={label} style={[styles.between, { paddingVertical: 4 }]}>
              <Text style={styles.mutedText}>{label}</Text>
              <Text style={[styles.body, { fontWeight: '700' }]}>{value}</Text>
            </View>
          ))}
          <Text style={[styles.mutedText, { fontSize: 12, marginTop: 8 }]}>Estimations indicatives, qui ne remplacent pas un avis médical.</Text>
        </Card>
      )}

      <Card title="Profil sportif">
        <Field
          label="Date de naissance (AAAA-MM-JJ)"
          value={birthDate}
          onChangeText={setBirthDate}
          keyboardType="numbers-and-punctuation"
          error={touched ? errors.birthDate : undefined}
        />
        <ChipGroup label="Sexe" options={SEX_LABELS} value={sex} onChange={setSex} />
        <Field label="Taille (cm)" value={height} onChangeText={setHeight} keyboardType="decimal-pad" error={touched ? errors.height : undefined} />
        <Field label="Poids (kg)" value={weight} onChangeText={setWeight} keyboardType="decimal-pad" error={touched ? errors.weight : undefined} />
        <ChipGroup label="Activité par semaine" options={ACTIVITY_SHORT} value={activityLevel} onChange={setActivityLevel} />
        <Text style={[styles.mutedText, { marginTop: -6, marginBottom: 12 }]}>{ACTIVITY_LABELS[activityLevel]}</Text>
        <ChipGroup label="Objectif" options={GOAL_LABELS} value={goal} onChange={setGoal} />

        <Text style={styles.label}>Régime alimentaire</Text>
        <View style={[styles.row, { marginBottom: 12 }]}>
          {DIET_FLAGS.map((flag) => (
            <Chip key={flag} label={DIET_LABELS[flag]} selected={diets[flag]} onPress={() => setDiets((value) => ({ ...value, [flag]: !value[flag] }))} />
          ))}
        </View>
        <Field label="Allergies (séparées par des virgules)" value={allergies} onChangeText={setAllergies} autoCapitalize="none" />

        <Chip
          label={`${consent ? '☑' : '☐'}  J'accepte l'enregistrement de mes données de santé (poids, allergies, objectif).`}
          selected={consent}
          onPress={() => setConsent((value) => !value)}
        />
        {touched && !consent && (
          <Text accessibilityRole="alert" style={styles.fieldError}>
            Votre consentement est nécessaire pour enregistrer ces données.
          </Text>
        )}

        <View style={{ marginTop: 12, gap: 8 }}>
          <ErrorText message={save.isError && errorText(save.error)} />
          <Button
            label="Enregistrer et calculer"
            loading={save.isPending}
            onPress={() => {
              setTouched(true);
              if (valid) {
                save.mutate();
              }
            }}
          />
          {save.isSuccess && <Text style={styles.link}>Profil enregistré.</Text>}
        </View>
      </Card>

      <Card title="Mon compte et mes données">
        <Text style={[styles.mutedText, { marginBottom: 12 }]}>{user.data?.email}</Text>
        <View style={{ gap: 8 }}>
          <Button label="Exporter mes données" variant="secondary" onPress={() => exportData.mutate()} loading={exportData.isPending} />
          <Button label="Se déconnecter" variant="secondary" onPress={() => void signOut()} />
          <Button
            label="Supprimer mon compte"
            variant="danger"
            loading={deleteAccount.isPending}
            onPress={() =>
              Alert.alert('Supprimer le compte ?', 'Toutes vos données seront définitivement effacées.', [
                { text: 'Annuler', style: 'cancel' },
                { text: 'Supprimer', style: 'destructive', onPress: () => deleteAccount.mutate() },
              ])
            }
          />
          <ErrorText message={(exportData.isError && errorText(exportData.error)) || (deleteAccount.isError && errorText(deleteAccount.error))} />
        </View>
      </Card>
    </Screen>
  );
}
