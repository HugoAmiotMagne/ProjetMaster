import type { Product } from '@fitfridge/shared-types';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useRef, useState } from 'react';
import { Text, View } from 'react-native';

import { ProductSheet } from '@/components/ProductSheet';
import { Button, Card, ErrorText, Loading, Screen, styles } from '@/components/ui';
import { api, errorText } from '@/lib/api';

interface ScanOutcome {
  product: Product;
  /** Renseigné en mode courses : le produit est déjà ajouté au frigo. */
  shoppingMessage?: string;
}

/**
 * Scan de code-barres.
 * Sans paramètre : fiche produit puis ajout au frigo.
 * Avec listId : le produit est coché dans la liste de courses et ajouté au frigo.
 */
export default function ScanScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { listId } = useLocalSearchParams<{ listId?: string }>();
  const [permission, requestPermission] = useCameraPermissions();
  const [outcome, setOutcome] = useState<ScanOutcome | null>(null);
  // Verrou : la caméra signale le même code plusieurs fois par seconde.
  const locked = useRef(false);

  const refresh = () => {
    void queryClient.invalidateQueries({ queryKey: ['fridge'] });
    void queryClient.invalidateQueries({ queryKey: ['shoppingLists'] });
    void queryClient.invalidateQueries({ queryKey: ['suggestions'] });
  };

  const lookup = useMutation({
    mutationFn: async (barcode: string): Promise<ScanOutcome> => {
      if (listId) {
        const result = await api.scanShopping(Number(listId), barcode);
        return {
          product: result.product,
          shoppingMessage: result.matchedItem
            ? `Ajouté au frigo et coché dans la liste : ${result.matchedItem.label}.`
            : 'Ajouté au frigo (aucun article correspondant dans la liste).',
        };
      }
      return { product: await api.product(barcode) };
    },
    onSuccess: (result) => {
      setOutcome(result);
      if (result.shoppingMessage) {
        refresh();
      }
    },
  });

  const addToFridge = useMutation({
    mutationFn: (product: Product) =>
      api.addFridgeItem({ barcode: product.barcode, quantityGrams: product.quantityGrams, addedVia: 'barcode' }),
    onSuccess: () => {
      refresh();
      router.back();
    },
  });

  function scanAgain() {
    setOutcome(null);
    lookup.reset();
    locked.current = false;
  }

  if (!permission) {
    return <Loading />;
  }
  if (!permission.granted) {
    return (
      <Screen>
        <Card title="Accès à l'appareil photo">
          <Text style={[styles.body, { marginBottom: 12 }]}>L&apos;appareil photo est nécessaire pour lire les codes-barres.</Text>
          <Button label="Autoriser l'appareil photo" onPress={() => void requestPermission()} />
        </Card>
      </Screen>
    );
  }

  if (outcome) {
    return (
      <Screen>
        {outcome.shoppingMessage && (
          <Text accessibilityRole="alert" style={styles.link}>
            {outcome.shoppingMessage}
          </Text>
        )}
        <Card>
          <ProductSheet product={outcome.product} />
        </Card>
        <ErrorText message={addToFridge.isError && errorText(addToFridge.error)} />
        {!outcome.shoppingMessage && (
          <Button label="Ajouter au frigo" onPress={() => addToFridge.mutate(outcome.product)} loading={addToFridge.isPending} />
        )}
        <Button label="Scanner un autre produit" variant="secondary" onPress={scanAgain} />
      </Screen>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: '#000' }}>
      <CameraView
        style={{ flex: 1 }}
        facing="back"
        barcodeScannerSettings={{ barcodeTypes: ['ean13', 'ean8', 'upc_a', 'upc_e'] }}
        onBarcodeScanned={({ data }) => {
          if (locked.current || !/^\d{8,14}$/.test(data)) {
            return;
          }
          locked.current = true;
          lookup.mutate(data);
        }}
      />
      <View style={{ padding: 16, backgroundColor: '#fff', gap: 8 }}>
        {lookup.isPending ? (
          <Loading label="Recherche du produit…" />
        ) : lookup.isError ? (
          <>
            <ErrorText message={errorText(lookup.error)} />
            <Button label="Réessayer" onPress={scanAgain} />
          </>
        ) : (
          <Text style={[styles.body, { textAlign: 'center' }]}>Placez le code-barres du produit dans le cadre.</Text>
        )}
      </View>
    </View>
  );
}
