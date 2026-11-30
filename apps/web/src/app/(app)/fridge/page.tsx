'use client';

import { daysUntil } from '@fitfridge/api-client';
import type { AddedVia, DetectedItem, FridgeItem, Product } from '@fitfridge/shared-types';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState, type FormEvent } from 'react';

import { ProductSheet } from '@/components/ProductSheet';
import { RecipeCard } from '@/components/RecipeCard';
import { Badge, Button, Card, Checkbox, Empty, ErrorText, Field, Input, Loading, PageTitle } from '@/components/ui';
import { api, errorText } from '@/lib/api';

const VIA_LABELS: Record<AddedVia, string> = {
  manual: 'Saisie',
  photo: 'Photo',
  voice: 'Voix',
  barcode: 'Code-barres',
  shopping: 'Courses',
};

function ExpiryBadge({ item }: { item: FridgeItem }) {
  const days = daysUntil(item.expiresAt);
  if (days === null) {
    return null;
  }
  if (days < 0) {
    return <Badge tone="bad">Périmé</Badge>;
  }
  if (days <= 3) {
    return <Badge tone="warn">{days === 0 ? "Périme aujourd'hui" : `Périme dans ${days} j`}</Badge>;
  }
  return <Badge>Jusqu&apos;au {new Date(item.expiresAt as string).toLocaleDateString('fr-FR')}</Badge>;
}

export default function FridgePage() {
  const queryClient = useQueryClient();
  const refresh = () => {
    void queryClient.invalidateQueries({ queryKey: ['fridge'] });
    void queryClient.invalidateQueries({ queryKey: ['suggestions'] });
    void queryClient.invalidateQueries({ queryKey: ['dashboard'] });
  };

  const fridge = useQuery({ queryKey: ['fridge'], queryFn: () => api.fridge() });
  const profile = useQuery({ queryKey: ['profile'], queryFn: () => api.getProfile() });
  const [showSuggestions, setShowSuggestions] = useState(false);
  const suggestions = useQuery({ queryKey: ['suggestions'], queryFn: () => api.suggestions(), enabled: showSuggestions });

  // --- Saisie manuelle ---
  const [label, setLabel] = useState('');
  const [grams, setGrams] = useState('');
  const [expiresAt, setExpiresAt] = useState('');
  const addManual = useMutation({
    mutationFn: () =>
      api.addFridgeItem({ label, quantityGrams: grams === '' ? null : Number(grams), expiresAt: expiresAt || null, addedVia: 'manual' }),
    onSuccess: () => {
      setLabel('');
      setGrams('');
      setExpiresAt('');
      refresh();
    },
  });

  // --- Code-barres ---
  const [barcode, setBarcode] = useState('');
  const [product, setProduct] = useState<Product | null>(null);
  const lookup = useMutation({ mutationFn: () => api.product(barcode.trim()), onSuccess: setProduct });
  const addProduct = useMutation({
    mutationFn: (found: Product) =>
      api.addFridgeItem({ barcode: found.barcode, quantityGrams: found.quantityGrams, addedVia: 'barcode' }),
    onSuccess: () => {
      setProduct(null);
      setBarcode('');
      refresh();
    },
  });

  // --- Photo ---
  const [detected, setDetected] = useState<(DetectedItem & { keep: boolean })[] | null>(null);
  const analyse = useMutation({
    mutationFn: async (file: File) => api.waitForJob(await api.scanPhoto(file)),
    onSuccess: (job) => setDetected(job.items.map((item) => ({ ...item, keep: true }))),
  });
  const addDetected = useMutation({
    mutationFn: async () => {
      for (const item of detected ?? []) {
        if (item.keep) {
          await api.addFridgeItem({
            label: item.ingredientName ?? item.label,
            ingredientId: item.ingredientId,
            quantityGrams: item.grams,
            addedVia: 'photo',
          });
        }
      }
    },
    onSuccess: () => {
      setDetected(null);
      refresh();
    },
  });

  const remove = useMutation({ mutationFn: (id: number) => api.deleteFridgeItem(id), onSuccess: refresh });

  const submitManual = (event: FormEvent) => {
    event.preventDefault();
    if (label.trim() !== '') {
      addManual.mutate();
    }
  };
  const submitBarcode = (event: FormEvent) => {
    event.preventDefault();
    if (/^\d{8,14}$/.test(barcode.trim())) {
      lookup.mutate();
    }
  };

  return (
    <>
      <PageTitle
        title="Mon frigo"
        action={<Button onClick={() => setShowSuggestions(true)}>Que puis-je cuisiner ?</Button>}
      />

      {showSuggestions && (
        <Card title="Recettes possibles avec votre frigo" className="mb-6">
          {suggestions.isPending ? (
            <Loading label="Calcul des correspondances…" />
          ) : suggestions.isError ? (
            <ErrorText>{errorText(suggestions.error)}</ErrorText>
          ) : suggestions.data.length === 0 ? (
            <Empty>Aucune recette trouvée. Ajoutez des aliments à votre frigo.</Empty>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {suggestions.data.map((suggestion) => (
                <RecipeCard
                  key={suggestion.recipe.id}
                  recipe={suggestion.recipe}
                  profile={profile.data}
                  footer={
                    <div className="text-sm">
                      <p className="font-semibold text-brand-700">
                        {Math.round(suggestion.availableRatio * 100)} % des ingrédients disponibles
                      </p>
                      {suggestion.missing.length > 0 && (
                        <p className="text-slate-600">
                          Il manque : {suggestion.missing.map((m) => `${m.name} (${Math.round(m.grams)} g)`).join(', ')}
                        </p>
                      )}
                    </div>
                  }
                />
              ))}
            </div>
          )}
        </Card>
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        <Card title="Contenu" className="lg:col-span-2">
          {fridge.isPending ? (
            <Loading />
          ) : fridge.isError ? (
            <ErrorText>{errorText(fridge.error)}</ErrorText>
          ) : fridge.data.length === 0 ? (
            <Empty>Votre frigo est vide. Ajoutez vos premiers aliments.</Empty>
          ) : (
            <ul className="divide-y divide-slate-100">
              {fridge.data.map((item) => (
                <li key={item.id} className="flex flex-wrap items-center justify-between gap-2 py-2.5">
                  <div>
                    <p className="text-sm font-medium">{item.label}</p>
                    <p className="text-xs text-slate-500">
                      {[item.quantityGrams !== null ? `${Math.round(item.quantityGrams)} g` : 'Quantité inconnue', VIA_LABELS[item.addedVia]].join(' · ')}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <ExpiryBadge item={item} />
                    <Button variant="ghost" onClick={() => remove.mutate(item.id)} aria-label={`Retirer ${item.label}`}>
                      Retirer
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <div className="space-y-6">
          <Card title="Ajouter à la main">
            <form onSubmit={submitManual} className="space-y-3">
              <Field label="Aliment">
                <Input value={label} required maxLength={160} onChange={(event) => setLabel(event.target.value)} />
              </Field>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Quantité (g)">
                  <Input type="number" min={0} value={grams} onChange={(event) => setGrams(event.target.value)} />
                </Field>
                <Field label="Péremption">
                  <Input type="date" value={expiresAt} onChange={(event) => setExpiresAt(event.target.value)} />
                </Field>
              </div>
              <ErrorText>{addManual.isError && errorText(addManual.error)}</ErrorText>
              <Button type="submit" className="w-full" disabled={addManual.isPending}>
                Ajouter
              </Button>
            </form>
          </Card>

          <Card title="Par code-barres">
            <form onSubmit={submitBarcode} className="space-y-3">
              <Field label="Code-barres" hint="8 à 14 chiffres. Le scan par caméra est disponible dans l'application mobile.">
                <Input inputMode="numeric" pattern="\d{8,14}" value={barcode} onChange={(event) => setBarcode(event.target.value)} />
              </Field>
              <ErrorText>{lookup.isError && errorText(lookup.error)}</ErrorText>
              <Button type="submit" variant="secondary" className="w-full" disabled={lookup.isPending}>
                {lookup.isPending ? 'Recherche…' : 'Rechercher le produit'}
              </Button>
            </form>
          </Card>

          <Card title="Par photo">
            <Field label="Photo du frigo" hint="JPEG, PNG ou WebP, 8 Mo maximum. La photo est supprimée après l'analyse.">
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="block w-full text-sm"
                disabled={analyse.isPending}
                onChange={(event) => {
                  const file = event.target.files?.[0];
                  if (file) {
                    analyse.mutate(file);
                  }
                  event.target.value = '';
                }}
              />
            </Field>
            {analyse.isPending && <Loading label="Analyse de la photo…" />}
            <ErrorText>{analyse.isError && errorText(analyse.error)}</ErrorText>
          </Card>
        </div>
      </div>

      {product && (
        <Card title="Fiche produit" className="mt-6">
          <ProductSheet product={product} />
          <div className="mt-4 flex gap-3">
            <Button disabled={addProduct.isPending} onClick={() => addProduct.mutate(product)}>
              Ajouter au frigo
            </Button>
            <Button variant="secondary" onClick={() => setProduct(null)}>
              Fermer
            </Button>
          </div>
          <ErrorText>{addProduct.isError && errorText(addProduct.error)}</ErrorText>
        </Card>
      )}

      {detected && (
        <Card title="Aliments détectés" className="mt-6">
          {detected.length === 0 ? (
            <Empty>Aucun aliment reconnu sur cette photo.</Empty>
          ) : (
            <ul className="space-y-1">
              {detected.map((item, index) => (
                <li key={index}>
                  <Checkbox
                    checked={item.keep}
                    onChange={(event) =>
                      setDetected((current) => current?.map((entry, i) => (i === index ? { ...entry, keep: event.target.checked } : entry)) ?? null)
                    }
                    label={
                      <>
                        {item.ingredientName ?? item.label}
                        {item.grams !== null && <span className="text-slate-500"> · environ {Math.round(item.grams)} g</span>}
                        {item.ingredientId === null && <span className="text-slate-500"> · non rattaché à un ingrédient</span>}
                      </>
                    }
                  />
                </li>
              ))}
            </ul>
          )}
          <p className="mt-2 text-xs text-slate-500">Vérifiez la liste : la reconnaissance automatique peut se tromper.</p>
          <div className="mt-3 flex gap-3">
            <Button disabled={addDetected.isPending || !detected.some((item) => item.keep)} onClick={() => addDetected.mutate()}>
              Ajouter la sélection
            </Button>
            <Button variant="secondary" onClick={() => setDetected(null)}>
              Annuler
            </Button>
          </div>
          <ErrorText>{addDetected.isError && errorText(addDetected.error)}</ErrorText>
        </Card>
      )}
    </>
  );
}
