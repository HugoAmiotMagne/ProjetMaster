import { fitBadge, isoDate, suggestedServings } from '@fitfridge/api-client';
import { DIET_FLAGS, DIET_LABELS, MEAL_TYPE_LABELS } from '@fitfridge/shared-types';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Text, View } from 'react-native';

import { Badge, Button, Card, ErrorText, Loading, Macros, Screen, styles } from '@/components/ui';
import { api, errorText } from '@/lib/api';

export default function RecipeScreen() {
  const id = Number(useLocalSearchParams<{ id: string }>().id);
  const queryClient = useQueryClient();
  const [servings, setServings] = useState<number | null>(null);

  const recipe = useQuery({ queryKey: ['recipe', id], queryFn: () => api.recipe(id) });
  const profile = useQuery({ queryKey: ['profile'], queryFn: () => api.getProfile() });
  const favorites = useQuery({ queryKey: ['favorites'], queryFn: () => api.favorites() });
  const favorite = favorites.data?.find((entry) => entry.recipe.id === id);

  const log = useMutation({
    mutationFn: (count: number) => api.logRecipe(id, count),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      void queryClient.invalidateQueries({ queryKey: ['mealLogs'] });
    },
  });
  const plan = useMutation({
    mutationFn: (count: number) => api.addMealPlan(isoDate(new Date()), recipe.data?.mealType ?? 'lunch', id, count),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['mealPlans'] }),
  });
  const toggleFavorite = useMutation({
    mutationFn: async () => {
      if (favorite) {
        await api.removeFavorite(favorite.id);
      } else {
        await api.addFavorite(id);
      }
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['favorites'] }),
  });

  if (recipe.isPending) {
    return <Loading />;
  }
  if (recipe.isError) {
    return (
      <Screen>
        <ErrorText message={errorText(recipe.error)} />
      </Screen>
    );
  }

  const data = recipe.data;
  const count = servings ?? suggestedServings(data, profile.data);
  const fit = fitBadge(data, profile.data);
  const plural = count > 1 ? 's' : '';

  return (
    <Screen>
      <View>
        <Text style={styles.title} accessibilityRole="header">
          {data.title}
        </Text>
        <View style={[styles.row, { marginTop: 8 }]}>
          <Badge label={MEAL_TYPE_LABELS[data.mealType]} />
          <Badge label={`${data.prepMinutes} min`} />
          {DIET_FLAGS.filter((flag) => data[flag]).map((flag) => (
            <Badge key={flag} label={DIET_LABELS[flag]} tone="good" />
          ))}
          {fit && <Badge label={fit.label} tone={fit.level === 'good' ? 'good' : fit.level === 'ok' ? 'warn' : 'bad'} />}
        </View>
        {data.description ? <Text style={[styles.mutedText, { marginTop: 8 }]}>{data.description}</Text> : null}
      </View>

      <Card title="Ingrédients">
        <View style={[styles.between, { marginBottom: 8 }]}>
          <Button label="−" variant="secondary" onPress={() => setServings(Math.max(0.25, count - 0.25))} style={{ width: 56 }} />
          <Text style={[styles.body, { fontWeight: '700' }]} accessibilityLiveRegion="polite">
            {count} portion{plural}
          </Text>
          <Button label="+" variant="secondary" onPress={() => setServings(Math.min(20, count + 0.25))} style={{ width: 56 }} />
        </View>
        {data.ingredients.map((line) => (
          <View key={line.id} style={styles.listRow}>
            <Text style={[styles.body, { flex: 1 }]}>{line.ingredient.name}</Text>
            <Text style={[styles.body, { fontWeight: '700' }]}>{Math.round((line.grams / data.servings) * count)} g</Text>
          </View>
        ))}
        <View style={{ marginTop: 10 }}>
          <Macros
            kcal={data.kcalPerServing * count}
            protein={data.proteinPerServing * count}
            carbs={data.carbsPerServing * count}
            fat={data.fatPerServing * count}
          />
        </View>
      </Card>

      <Card title="Préparation">
        {data.steps.map((step, index) => (
          <Text key={index} style={[styles.body, { marginBottom: 8 }]}>
            {index + 1}. {step}
          </Text>
        ))}
      </Card>

      <View style={{ gap: 8 }}>
        <Button label="J'ai mangé cette recette" onPress={() => log.mutate(count)} loading={log.isPending} />
        {log.isSuccess && (
          <Text style={styles.link}>
            Ajouté au journal ({count} portion{plural}).
          </Text>
        )}
        <Button label="Planifier pour aujourd'hui" variant="secondary" onPress={() => plan.mutate(count)} loading={plan.isPending} />
        {plan.isSuccess && <Text style={styles.link}>Ajouté au planning.</Text>}
        <Button
          label={favorite ? '★ Retirer des favoris' : '☆ Ajouter aux favoris'}
          variant="secondary"
          onPress={() => toggleFavorite.mutate()}
          loading={toggleFavorite.isPending}
        />
        <ErrorText
          message={
            (log.isError && errorText(log.error)) || (plan.isError && errorText(plan.error)) || (toggleFavorite.isError && errorText(toggleFavorite.error))
          }
        />
      </View>
    </Screen>
  );
}
