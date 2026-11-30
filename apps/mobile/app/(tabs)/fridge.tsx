import { daysUntil } from '@fitfridge/api-client';
import type { FridgeItem } from '@fitfridge/shared-types';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, RefreshControl, ScrollView, Text, View } from 'react-native';

import { Badge, Button, Card, colors, Empty, ErrorText, Field, Loading, Macros, styles } from '@/components/ui';
import { api, errorText } from '@/lib/api';

function expiry(item: FridgeItem): { label: string; tone: 'neutral' | 'warn' | 'bad' } | null {
  const days = daysUntil(item.expiresAt);
  if (days === null) {
    return null;
  }
  if (days < 0) {
    return { label: 'Périmé', tone: 'bad' };
  }
  if (days <= 3) {
    return { label: days === 0 ? "Aujourd'hui" : `Dans ${days} j`, tone: 'warn' };
  }
  return { label: `${days} j`, tone: 'neutral' };
}

export default function FridgeScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [label, setLabel] = useState('');
  const [grams, setGrams] = useState('');
  const [expiresAt, setExpiresAt] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);

  const fridge = useQuery({ queryKey: ['fridge'], queryFn: () => api.fridge() });
  const suggestions = useQuery({ queryKey: ['suggestions'], queryFn: () => api.suggestions(), enabled: showSuggestions });

  const refresh = () => {
    void queryClient.invalidateQueries({ queryKey: ['fridge'] });
    void queryClient.invalidateQueries({ queryKey: ['suggestions'] });
    void queryClient.invalidateQueries({ queryKey: ['dashboard'] });
  };
  const validDate = expiresAt === '' || /^\d{4}-\d{2}-\d{2}$/.test(expiresAt);
  const add = useMutation({
    mutationFn: () =>
      api.addFridgeItem({
        label: label.trim(),
        quantityGrams: grams === '' ? null : Number(grams.replace(',', '.')) || null,
        expiresAt: expiresAt || null,
        addedVia: 'manual',
      }),
    onSuccess: () => {
      setLabel('');
      setGrams('');
      setExpiresAt('');
      refresh();
    },
  });
  const remove = useMutation({ mutationFn: (id: number) => api.deleteFridgeItem(id), onSuccess: refresh });

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
      refreshControl={<RefreshControl refreshing={fridge.isRefetching} onRefresh={() => void fridge.refetch()} />}
    >
      <Card title="Ajouter des aliments">
        <View style={{ gap: 8 }}>
          <Button label="📷  Photo du frigo" onPress={() => router.push({ pathname: '/capture', params: { type: 'photo' } })} />
          <Button label="🎤  Dicter" variant="secondary" onPress={() => router.push({ pathname: '/capture', params: { type: 'voice' } })} />
          <Button label="▮▯▮  Scanner un code-barres" variant="secondary" onPress={() => router.push('/scan')} />
        </View>
      </Card>

      <Button label="Que puis-je cuisiner ?" onPress={() => setShowSuggestions(true)} />
      {showSuggestions && (
        <Card title="Recettes possibles">
          {suggestions.isPending ? (
            <Loading label="Calcul des correspondances…" />
          ) : suggestions.isError ? (
            <ErrorText message={errorText(suggestions.error)} />
          ) : suggestions.data.length === 0 ? (
            <Empty label="Aucune recette trouvée. Ajoutez des aliments." />
          ) : (
            suggestions.data.map((suggestion) => (
              <Pressable
                key={suggestion.recipe.id}
                accessibilityRole="link"
                style={[styles.listRow, { flexDirection: 'column', alignItems: 'stretch' }]}
                onPress={() => router.push({ pathname: '/recipe/[id]', params: { id: String(suggestion.recipe.id) } })}
              >
                <View style={styles.between}>
                  <Text style={[styles.body, { fontWeight: '700', flex: 1 }]}>{suggestion.recipe.title}</Text>
                  <Badge tone={suggestion.availableRatio >= 0.99 ? 'good' : 'neutral'} label={`${Math.round(suggestion.availableRatio * 100)} %`} />
                </View>
                <Macros
                  kcal={suggestion.recipe.kcalPerServing}
                  protein={suggestion.recipe.proteinPerServing}
                  carbs={suggestion.recipe.carbsPerServing}
                  fat={suggestion.recipe.fatPerServing}
                />
                {suggestion.missing.length > 0 && (
                  <Text style={styles.mutedText}>Il manque : {suggestion.missing.map((m) => `${m.name} (${Math.round(m.grams)} g)`).join(', ')}</Text>
                )}
              </Pressable>
            ))
          )}
        </Card>
      )}

      <Card title="Contenu du frigo">
        {fridge.isPending ? (
          <Loading />
        ) : fridge.isError ? (
          <ErrorText message={errorText(fridge.error)} />
        ) : fridge.data.length === 0 ? (
          <Empty label="Votre frigo est vide." />
        ) : (
          fridge.data.map((item) => {
            const badge = expiry(item);
            return (
              <View key={item.id} style={styles.listRow}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.body}>{item.label}</Text>
                  <Text style={styles.mutedText}>{item.quantityGrams !== null ? `${Math.round(item.quantityGrams)} g` : 'Quantité inconnue'}</Text>
                </View>
                {badge && <Badge label={badge.label} tone={badge.tone} />}
                <Pressable accessibilityRole="button" accessibilityLabel={`Retirer ${item.label}`} hitSlop={12} onPress={() => remove.mutate(item.id)}>
                  <Text style={{ color: colors.danger, fontWeight: '700' }}>Retirer</Text>
                </Pressable>
              </View>
            );
          })
        )}
      </Card>

      <Card title="Saisie manuelle">
        <Field label="Aliment" value={label} onChangeText={setLabel} maxLength={160} />
        <Field label="Quantité (g)" value={grams} onChangeText={setGrams} keyboardType="decimal-pad" />
        <Field
          label="Péremption (AAAA-MM-JJ)"
          value={expiresAt}
          onChangeText={setExpiresAt}
          keyboardType="numbers-and-punctuation"
          error={validDate ? undefined : 'Format attendu : AAAA-MM-JJ.'}
        />
        <ErrorText message={add.isError && errorText(add.error)} />
        <Button label="Ajouter" onPress={() => add.mutate()} loading={add.isPending} disabled={label.trim() === '' || !validDate} />
      </Card>
    </ScrollView>
  );
}
