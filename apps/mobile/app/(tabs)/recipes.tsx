import { fitBadge } from '@fitfridge/api-client';
import { MEAL_TYPE_LABELS, type MealType, type RecipeSummary } from '@fitfridge/shared-types';
import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { FlatList, Pressable, Text, View } from 'react-native';

import { Badge, Chip, Empty, ErrorText, Field, Loading, Macros, styles } from '@/components/ui';
import { api, errorText } from '@/lib/api';

const FIT_TONES = { good: 'good', ok: 'warn', poor: 'bad' } as const;

export default function RecipesScreen() {
  const router = useRouter();
  const [text, setText] = useState('');
  const [title, setTitle] = useState('');
  const [mealType, setMealType] = useState<MealType | undefined>();
  const [onlyFavorites, setOnlyFavorites] = useState(false);

  // Recherche différée pour limiter les requêtes pendant la frappe.
  useEffect(() => {
    const timer = setTimeout(() => setTitle(text.trim()), 300);
    return () => clearTimeout(timer);
  }, [text]);

  const profile = useQuery({ queryKey: ['profile'], queryFn: () => api.getProfile() });
  const recipes = useQuery({ queryKey: ['recipes', { title, mealType }], queryFn: () => api.recipes({ title, mealType }) });
  const favorites = useQuery({ queryKey: ['favorites'], queryFn: () => api.favorites(), enabled: onlyFavorites });

  const list: RecipeSummary[] | undefined = onlyFavorites ? favorites.data?.map((favorite) => favorite.recipe) : recipes.data;
  const pending = onlyFavorites ? favorites.isPending : recipes.isPending;

  return (
    <FlatList
      style={styles.screen}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
      data={list ?? []}
      keyExtractor={(recipe) => String(recipe.id)}
      ListHeaderComponent={
        <View>
          <Field label="Recherche" value={text} onChangeText={setText} placeholder="Poulet, porridge…" returnKeyType="search" />
          <View style={styles.row}>
            <Chip label="★ Favoris" selected={onlyFavorites} onPress={() => setOnlyFavorites((value) => !value)} />
            {(Object.keys(MEAL_TYPE_LABELS) as MealType[]).map((type) => (
              <Chip
                key={type}
                label={MEAL_TYPE_LABELS[type]}
                selected={mealType === type}
                onPress={() => setMealType((current) => (current === type ? undefined : type))}
              />
            ))}
          </View>
          <ErrorText message={recipes.isError && errorText(recipes.error)} />
        </View>
      }
      ListEmptyComponent={pending ? <Loading /> : <Empty label="Aucune recette ne correspond." />}
      renderItem={({ item }) => {
        const fit = fitBadge(item, profile.data);
        return (
          <Pressable
            accessibilityRole="link"
            style={styles.card}
            onPress={() => router.push({ pathname: '/recipe/[id]', params: { id: String(item.id) } })}
          >
            <View style={[styles.row, { marginBottom: 6 }]}>
              <Badge label={MEAL_TYPE_LABELS[item.mealType]} />
              <Badge label={`${item.prepMinutes} min`} />
              {fit && <Badge label={fit.label} tone={FIT_TONES[fit.level]} />}
            </View>
            <Text style={[styles.body, { fontWeight: '700', fontSize: 16 }]}>{item.title}</Text>
            <Macros kcal={item.kcalPerServing} protein={item.proteinPerServing} carbs={item.carbsPerServing} fat={item.fatPerServing} />
          </Pressable>
        );
      }}
    />
  );
}
