import { addDays, isoDate, mondayOf } from '@fitfridge/api-client';
import { AISLE_LABELS, type Aisle, type ShoppingListItem } from '@fitfridge/shared-types';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Alert, Pressable, RefreshControl, ScrollView, Text, View } from 'react-native';

import { Button, Card, Chip, colors, Empty, ErrorText, Field, Loading, styles } from '@/components/ui';
import { api, errorText } from '@/lib/api';

export default function ShoppingScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [newItem, setNewItem] = useState('');

  const lists = useQuery({ queryKey: ['shoppingLists'], queryFn: () => api.shoppingLists() });
  const list = lists.data?.find((entry) => entry.id === selectedId) ?? lists.data?.[0] ?? null;

  const refresh = () => {
    void queryClient.invalidateQueries({ queryKey: ['shoppingLists'] });
    void queryClient.invalidateQueries({ queryKey: ['fridge'] });
  };

  const generate = useMutation({
    mutationFn: () => {
      const monday = mondayOf(new Date());
      return api.generateShoppingList(isoDate(monday), isoDate(addDays(monday, 6)));
    },
    onSuccess: (created) => {
      setSelectedId(created.id);
      refresh();
    },
  });
  const toggle = useMutation({
    mutationFn: (item: ShoppingListItem) => api.setShoppingItemChecked(item.id, !item.checked),
    onSuccess: refresh,
  });
  const addItem = useMutation({
    mutationFn: (listId: number) => api.addShoppingItem(listId, newItem.trim()),
    onSuccess: () => {
      setNewItem('');
      refresh();
    },
  });
  const removeList = useMutation({ mutationFn: (id: number) => api.deleteShoppingList(id), onSuccess: refresh });

  const byAisle = new Map<Aisle, ShoppingListItem[]>();
  for (const item of list?.items ?? []) {
    byAisle.set(item.aisle, [...(byAisle.get(item.aisle) ?? []), item]);
  }

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
      refreshControl={<RefreshControl refreshing={lists.isRefetching} onRefresh={() => void lists.refetch()} />}
    >
      <Button label="Générer depuis le planning de la semaine" onPress={() => generate.mutate()} loading={generate.isPending} />
      <ErrorText message={(generate.isError && errorText(generate.error)) || (toggle.isError && errorText(toggle.error))} />

      {lists.isPending ? (
        <Loading />
      ) : !list ? (
        <Empty label="Aucune liste. Planifiez des repas sur le site, puis générez votre liste." />
      ) : (
        <>
          {lists.data && lists.data.length > 1 && (
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
              {lists.data.map((entry) => (
                <Chip key={entry.id} label={entry.name} selected={entry.id === list.id} onPress={() => setSelectedId(entry.id)} />
              ))}
            </ScrollView>
          )}

          <Card title={list.name}>
            <View style={{ gap: 8, marginBottom: 12 }}>
              <Button
                label="▮▯▮  Scanner un produit acheté"
                variant="secondary"
                onPress={() => router.push({ pathname: '/scan', params: { listId: String(list.id) } })}
              />
              <Button
                label="🎤  Dicter mes achats"
                variant="secondary"
                onPress={() => router.push({ pathname: '/capture', params: { type: 'voice', listId: String(list.id) } })}
              />
            </View>

            {list.items.length === 0 ? (
              <Empty label="Cette liste est vide." />
            ) : (
              [...byAisle.entries()].map(([aisle, items]) => (
                <View key={aisle} style={{ marginBottom: 8 }}>
                  <Text style={[styles.mutedText, { fontWeight: '700', textTransform: 'uppercase', fontSize: 12 }]}>{AISLE_LABELS[aisle]}</Text>
                  {items.map((item) => (
                    <Pressable
                      key={item.id}
                      accessibilityRole="checkbox"
                      accessibilityState={{ checked: item.checked }}
                      accessibilityLabel={item.label}
                      style={styles.listRow}
                      onPress={() => toggle.mutate(item)}
                    >
                      <View
                        style={{
                          width: 26,
                          height: 26,
                          borderRadius: 6,
                          borderWidth: 2,
                          borderColor: item.checked ? colors.brand : colors.border,
                          backgroundColor: item.checked ? colors.brand : 'transparent',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        {item.checked && <Text style={{ color: '#fff', fontWeight: '800' }}>✓</Text>}
                      </View>
                      <Text style={[styles.body, { flex: 1 }, item.checked && { color: colors.muted, textDecorationLine: 'line-through' }]}>
                        {item.label}
                        {item.grams !== null ? ` · ${Math.round(item.grams)} g` : ''}
                      </Text>
                    </Pressable>
                  ))}
                </View>
              ))
            )}
            <Text style={[styles.mutedText, { fontSize: 12 }]}>Un article coché est ajouté à votre frigo.</Text>
          </Card>

          <Card title="Ajouter un article">
            <Field label="Article" value={newItem} onChangeText={setNewItem} maxLength={160} />
            <ErrorText message={addItem.isError && errorText(addItem.error)} />
            <Button label="Ajouter" onPress={() => addItem.mutate(list.id)} loading={addItem.isPending} disabled={newItem.trim() === ''} />
          </Card>

          <Button
            label="Supprimer cette liste"
            variant="danger"
            onPress={() =>
              Alert.alert('Supprimer la liste ?', list.name, [
                { text: 'Annuler', style: 'cancel' },
                { text: 'Supprimer', style: 'destructive', onPress: () => removeList.mutate(list.id) },
              ])
            }
          />
        </>
      )}
    </ScrollView>
  );
}
