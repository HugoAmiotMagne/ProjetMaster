'use client';

import { addDays, isoDate, mondayOf } from '@fitfridge/api-client';
import { AISLE_LABELS, type Aisle, type ShoppingListItem } from '@fitfridge/shared-types';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState, type FormEvent } from 'react';

import { ProductSheet } from '@/components/ProductSheet';
import { Button, Card, Empty, ErrorText, Field, Input, Loading, PageTitle } from '@/components/ui';
import { api, errorText } from '@/lib/api';

export default function ShoppingPage() {
  const queryClient = useQueryClient();
  const monday = mondayOf(new Date());
  const [from, setFrom] = useState(isoDate(monday));
  const [to, setTo] = useState(isoDate(addDays(monday, 6)));
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [newItem, setNewItem] = useState('');
  const [barcode, setBarcode] = useState('');

  const lists = useQuery({ queryKey: ['shoppingLists'], queryFn: () => api.shoppingLists() });
  const list = lists.data?.find((entry) => entry.id === selectedId) ?? lists.data?.[0] ?? null;

  const refresh = () => {
    void queryClient.invalidateQueries({ queryKey: ['shoppingLists'] });
    void queryClient.invalidateQueries({ queryKey: ['fridge'] });
  };

  const generate = useMutation({
    mutationFn: () => api.generateShoppingList(from, to),
    onSuccess: (created) => {
      setSelectedId(created.id);
      refresh();
    },
  });
  const createEmpty = useMutation({
    mutationFn: () => api.createShoppingList(`Liste du ${new Date().toLocaleDateString('fr-FR')}`),
    onSuccess: (created) => {
      setSelectedId(created.id);
      refresh();
    },
  });
  const removeList = useMutation({ mutationFn: (id: number) => api.deleteShoppingList(id), onSuccess: refresh });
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
  const removeItem = useMutation({ mutationFn: (id: number) => api.deleteShoppingItem(id), onSuccess: refresh });
  const scan = useMutation({
    mutationFn: (listId: number) => api.scanShopping(listId, barcode.trim()),
    onSuccess: () => {
      setBarcode('');
      refresh();
    },
  });

  // Regroupement par rayon pour suivre le parcours en magasin.
  const byAisle = new Map<Aisle, ShoppingListItem[]>();
  for (const item of list?.items ?? []) {
    byAisle.set(item.aisle, [...(byAisle.get(item.aisle) ?? []), item]);
  }
  const remaining = list?.items.filter((item) => !item.checked).length ?? 0;

  const submitItem = (event: FormEvent) => {
    event.preventDefault();
    if (list && newItem.trim() !== '') {
      addItem.mutate(list.id);
    }
  };
  const submitScan = (event: FormEvent) => {
    event.preventDefault();
    if (list && /^\d{8,14}$/.test(barcode.trim())) {
      scan.mutate(list.id);
    }
  };

  return (
    <>
      <PageTitle title="Liste de courses" />
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6">
          <Card title="Générer depuis le planning">
            <p className="mb-3 text-sm text-slate-600">Ingrédients des repas planifiés, moins ce que contient déjà votre frigo.</p>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Du">
                <Input type="date" value={from} onChange={(event) => setFrom(event.target.value)} />
              </Field>
              <Field label="Au">
                <Input type="date" value={to} min={from} onChange={(event) => setTo(event.target.value)} />
              </Field>
            </div>
            <div className="mt-3 space-y-2">
              <Button className="w-full" disabled={generate.isPending || from === '' || to === '' || to < from} onClick={() => generate.mutate()}>
                {generate.isPending ? 'Génération…' : 'Générer la liste'}
              </Button>
              <Button variant="secondary" className="w-full" disabled={createEmpty.isPending} onClick={() => createEmpty.mutate()}>
                Nouvelle liste vide
              </Button>
              <ErrorText>{(generate.isError && errorText(generate.error)) || (createEmpty.isError && errorText(createEmpty.error))}</ErrorText>
            </div>
          </Card>

          <Card title="Mes listes">
            {lists.isPending ? (
              <Loading />
            ) : !lists.data || lists.data.length === 0 ? (
              <Empty>Aucune liste pour le moment.</Empty>
            ) : (
              <ul className="space-y-1">
                {lists.data.map((entry) => (
                  <li key={entry.id}>
                    <button
                      type="button"
                      aria-current={entry.id === list?.id}
                      onClick={() => setSelectedId(entry.id)}
                      className={`min-h-10 w-full rounded-lg px-3 py-2 text-left text-sm ${entry.id === list?.id ? 'bg-brand-50 font-semibold text-brand-700' : 'hover:bg-slate-100'}`}
                    >
                      {entry.name}
                      <span className="block text-xs font-normal text-slate-500">
                        {entry.items.filter((item) => !item.checked).length} article(s) restant(s)
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>

        <Card
          className="lg:col-span-2"
          title={list ? `${list.name} — ${remaining} restant(s)` : 'Liste'}
          action={
            list && (
              <Button
                variant="ghost"
                onClick={() => {
                  if (window.confirm('Supprimer cette liste ?')) {
                    removeList.mutate(list.id);
                  }
                }}
              >
                Supprimer la liste
              </Button>
            )
          }
        >
          {!list ? (
            <Empty>Générez une liste depuis votre planning ou créez une liste vide.</Empty>
          ) : (
            <>
              <div className="mb-4 grid gap-3 sm:grid-cols-2">
                <form onSubmit={submitItem} className="flex items-end gap-2">
                  <div className="flex-1">
                    <Field label="Ajouter un article">
                      <Input value={newItem} maxLength={160} onChange={(event) => setNewItem(event.target.value)} />
                    </Field>
                  </div>
                  <Button type="submit" variant="secondary" disabled={addItem.isPending}>
                    Ajouter
                  </Button>
                </form>
                <form onSubmit={submitScan} className="flex items-end gap-2">
                  <div className="flex-1">
                    <Field label="Produit acheté (code-barres)">
                      <Input inputMode="numeric" value={barcode} onChange={(event) => setBarcode(event.target.value)} />
                    </Field>
                  </div>
                  <Button type="submit" variant="secondary" disabled={scan.isPending}>
                    Valider
                  </Button>
                </form>
              </div>
              <ErrorText>
                {(addItem.isError && errorText(addItem.error)) || (scan.isError && errorText(scan.error)) || (toggle.isError && errorText(toggle.error))}
              </ErrorText>

              {scan.data && (
                <div className="mb-4 rounded-lg bg-brand-50 p-4">
                  <p role="status" className="mb-3 text-sm font-semibold text-brand-700">
                    Ajouté au frigo
                    {scan.data.matchedItem ? ` et coché dans la liste : ${scan.data.matchedItem.label}.` : ' (aucun article correspondant dans la liste).'}
                  </p>
                  <ProductSheet product={scan.data.product} />
                </div>
              )}

              {list.items.length === 0 ? (
                <Empty>Cette liste est vide.</Empty>
              ) : (
                [...byAisle.entries()].map(([aisle, items]) => (
                  <section key={aisle} className="mb-4">
                    <h3 className="mb-1 text-xs font-semibold uppercase tracking-wide text-slate-500">{AISLE_LABELS[aisle]}</h3>
                    <ul className="divide-y divide-slate-100">
                      {items.map((item) => (
                        <li key={item.id} className="flex items-center justify-between gap-2">
                          <label className="flex min-h-11 flex-1 items-center gap-3 text-sm">
                            <input
                              type="checkbox"
                              className="size-5 accent-brand-600"
                              checked={item.checked}
                              disabled={toggle.isPending}
                              onChange={() => toggle.mutate(item)}
                            />
                            <span className={item.checked ? 'text-slate-400 line-through' : ''}>
                              {item.label}
                              {item.grams !== null && <span className="text-slate-500"> · {Math.round(item.grams)} g</span>}
                            </span>
                          </label>
                          <Button variant="ghost" onClick={() => removeItem.mutate(item.id)} aria-label={`Retirer ${item.label}`}>
                            Retirer
                          </Button>
                        </li>
                      ))}
                    </ul>
                  </section>
                ))
              )}
              <p className="text-xs text-slate-500">Un article coché est ajouté automatiquement à votre frigo.</p>
            </>
          )}
        </Card>
      </div>
    </>
  );
}
