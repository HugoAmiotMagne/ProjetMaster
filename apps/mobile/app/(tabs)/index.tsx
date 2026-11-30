import { addDays, daysUntil, isoDate } from '@fitfridge/api-client';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link } from 'expo-router';
import { Pressable, RefreshControl, ScrollView, Text, View } from 'react-native';

import { Badge, Bar, Card, colors, Empty, ErrorText, Loading, Macros, styles } from '@/components/ui';
import { api, errorText } from '@/lib/api';

const DAY_NAMES = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];

export default function DashboardScreen() {
  const queryClient = useQueryClient();
  const today = new Date();
  const todayIso = isoDate(today);
  const dayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate());

  const dashboard = useQuery({ queryKey: ['dashboard', todayIso], queryFn: () => api.dashboard(todayIso) });
  const logs = useQuery({
    queryKey: ['mealLogs', todayIso],
    queryFn: () => api.mealLogs(dayStart.toISOString(), addDays(dayStart, 1).toISOString()),
  });
  const removeLog = useMutation({
    mutationFn: (id: number) => api.deleteMealLog(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      void queryClient.invalidateQueries({ queryKey: ['mealLogs'] });
    },
  });

  if (dashboard.isPending) {
    return <Loading />;
  }
  const refresh = () => {
    void dashboard.refetch();
    void logs.refetch();
  };

  const data = dashboard.data;
  const weekMax = data ? Math.max(data.target?.kcal ?? 0, ...data.week.map((d) => d.kcal), 1) : 1;

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.content}
      refreshControl={<RefreshControl refreshing={dashboard.isRefetching} onRefresh={refresh} />}
    >
      <ErrorText message={dashboard.isError && errorText(dashboard.error)} />
      {data && (
        <>
          {!data.target && (
            <Card>
              <Text style={styles.body}>Renseignez votre profil sportif pour obtenir vos objectifs.</Text>
              <Link href="/profile" style={[styles.link, { paddingVertical: 12 }]}>
                Compléter mon profil
              </Link>
            </Card>
          )}

          <Card title="Aujourd'hui">
            <Bar label="Calories" value={data.day.kcal} target={data.target?.kcal ?? null} unit="kcal" />
            <Bar label="Protéines" value={data.day.proteinG} target={data.target?.proteinG ?? null} unit="g" />
            <Bar label="Glucides" value={data.day.carbsG} target={data.target?.carbsG ?? null} unit="g" />
            <Bar label="Lipides" value={data.day.fatG} target={data.target?.fatG ?? null} unit="g" />
          </Card>

          <Card title="Cette semaine (kcal)">
            <View style={{ flexDirection: 'row', height: 120, alignItems: 'flex-end', gap: 6 }} accessible accessibilityLabel="Calories par jour de la semaine">
              {data.week.map((entry, index) => (
                <View key={entry.date} style={{ flex: 1, alignItems: 'center', justifyContent: 'flex-end', height: '100%' }}>
                  <View
                    style={{
                      width: '100%',
                      height: `${Math.max(2, (entry.kcal / weekMax) * 80)}%`,
                      borderTopLeftRadius: 4,
                      borderTopRightRadius: 4,
                      backgroundColor: entry.date === todayIso ? colors.brand : '#6ee7b7',
                    }}
                  />
                  <Text style={[styles.mutedText, { fontSize: 12 }]}>{DAY_NAMES[index]}</Text>
                </View>
              ))}
            </View>
          </Card>

          <Card title="Journal du jour">
            {!logs.data || logs.data.length === 0 ? (
              <Empty label="Aucun repas enregistré aujourd'hui." />
            ) : (
              logs.data.map((log) => (
                <View key={log.id} style={styles.listRow}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.body}>
                      {log.label}
                      {log.servings !== 1 ? ` × ${log.servings}` : ''}
                    </Text>
                    <Macros kcal={log.kcal} protein={log.proteinG} carbs={log.carbsG} fat={log.fatG} />
                  </View>
                  <Pressable accessibilityRole="button" accessibilityLabel={`Supprimer ${log.label}`} hitSlop={12} onPress={() => removeLog.mutate(log.id)}>
                    <Text style={{ color: colors.danger, fontWeight: '700' }}>Supprimer</Text>
                  </Pressable>
                </View>
              ))
            )}
          </Card>

          <Card title="À consommer rapidement">
            {data.expiringSoon.length === 0 ? (
              <Empty label="Rien n'arrive à péremption dans les 3 jours." />
            ) : (
              data.expiringSoon.map((item) => {
                const days = daysUntil(item.expiresAt) ?? 0;
                return (
                  <View key={item.id} style={styles.listRow}>
                    <Text style={[styles.body, { flex: 1 }]}>{item.label}</Text>
                    <Badge tone={days < 0 ? 'bad' : 'warn'} label={days < 0 ? 'Périmé' : days === 0 ? "Aujourd'hui" : `Dans ${days} j`} />
                  </View>
                );
              })
            )}
          </Card>

          <Text style={[styles.mutedText, { fontSize: 12, textAlign: 'center' }]}>
            Calculs indicatifs, qui ne remplacent pas un avis médical.
          </Text>
        </>
      )}
    </ScrollView>
  );
}
