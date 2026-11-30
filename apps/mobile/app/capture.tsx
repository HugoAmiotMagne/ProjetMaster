import type { AiJob, DetectedItem, UploadFile } from '@fitfridge/shared-types';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { AudioModule, RecordingPresets, setAudioModeAsync, useAudioRecorder } from 'expo-audio';
import * as ImagePicker from 'expo-image-picker';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { Text, View } from 'react-native';

import { Button, Card, Chip, Empty, ErrorText, Loading, Screen, styles } from '@/components/ui';
import { api, errorText } from '@/lib/api';

type Selectable = DetectedItem & { keep: boolean };

/**
 * Ajout d'aliments par photo ou par la voix.
 * Avec listId (voix en magasin) : les aliments dictés qui figurent dans la liste y sont cochés,
 * ce qui les ajoute au frigo côté serveur ; les autres sont ajoutés directement au frigo.
 */
export default function CaptureScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const params = useLocalSearchParams<{ type?: string; listId?: string }>();
  const isVoice = params.type === 'voice';
  const listId = params.listId ? Number(params.listId) : null;

  const recorder = useAudioRecorder(RecordingPresets.HIGH_QUALITY);
  const [recording, setRecording] = useState(false);
  const [permissionError, setPermissionError] = useState<string | null>(null);
  const [job, setJob] = useState<AiJob | null>(null);
  const [items, setItems] = useState<Selectable[]>([]);

  const analyse = useMutation({
    mutationFn: async (file: UploadFile) => api.waitForJob(await (isVoice ? api.scanVoice(file) : api.scanPhoto(file))),
    onSuccess: (result) => {
      setJob(result);
      setItems(result.items.map((item) => ({ ...item, keep: true })));
    },
  });

  const confirm = useMutation({
    mutationFn: async () => {
      const list = listId !== null ? await api.shoppingList(listId) : null;
      const unchecked = new Map(
        (list?.items ?? []).filter((item) => !item.checked && item.ingredient).map((item) => [item.ingredient?.id, item.id] as const),
      );
      for (const item of items.filter((entry) => entry.keep)) {
        const listItemId = item.ingredientId !== null ? unchecked.get(item.ingredientId) : undefined;
        if (listItemId !== undefined) {
          await api.setShoppingItemChecked(listItemId, true);
          unchecked.delete(item.ingredientId as number);
        } else {
          await api.addFridgeItem({
            label: item.ingredientName ?? item.label,
            ingredientId: item.ingredientId,
            quantityGrams: item.grams,
            addedVia: isVoice ? 'voice' : 'photo',
          });
        }
      }
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['fridge'] });
      void queryClient.invalidateQueries({ queryKey: ['shoppingLists'] });
      void queryClient.invalidateQueries({ queryKey: ['suggestions'] });
      router.back();
    },
  });

  async function pickPhoto(fromCamera: boolean) {
    setPermissionError(null);
    const permission = fromCamera
      ? await ImagePicker.requestCameraPermissionsAsync()
      : await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      setPermissionError("Autorisez l'accès dans les réglages du téléphone pour continuer.");
      return;
    }
    // Qualité réduite : suffisant pour la reconnaissance et plus rapide à envoyer.
    const options: ImagePicker.ImagePickerOptions = { mediaTypes: ['images'], quality: 0.6 };
    const result = fromCamera ? await ImagePicker.launchCameraAsync(options) : await ImagePicker.launchImageLibraryAsync(options);
    const asset = result.canceled ? null : result.assets[0];
    if (asset) {
      analyse.mutate({ uri: asset.uri, name: asset.fileName ?? 'frigo.jpg', type: asset.mimeType ?? 'image/jpeg' });
    }
  }

  async function startRecording() {
    setPermissionError(null);
    const permission = await AudioModule.requestRecordingPermissionsAsync();
    if (!permission.granted) {
      setPermissionError("Autorisez l'accès au micro dans les réglages du téléphone pour continuer.");
      return;
    }
    await setAudioModeAsync({ allowsRecording: true, playsInSilentMode: true });
    await recorder.prepareToRecordAsync();
    recorder.record();
    setRecording(true);
  }

  async function stopRecording() {
    await recorder.stop();
    setRecording(false);
    if (recorder.uri) {
      analyse.mutate({ uri: recorder.uri, name: 'dictee.m4a', type: 'audio/m4a' });
    }
  }

  function reset() {
    setJob(null);
    setItems([]);
    analyse.reset();
  }

  if (analyse.isPending) {
    return <Loading label={isVoice ? 'Transcription en cours…' : 'Analyse de la photo…'} />;
  }

  if (job) {
    return (
      <Screen>
        {job.transcript ? (
          <Card title="Vous avez dit">
            <Text style={styles.body}>« {job.transcript} »</Text>
          </Card>
        ) : null}
        <Card title="Aliments détectés">
          {items.length === 0 ? (
            <Empty label="Aucun aliment reconnu." />
          ) : (
            <View style={{ gap: 8 }}>
              {items.map((item, index) => (
                <Chip
                  key={index}
                  selected={item.keep}
                  label={`${item.keep ? '☑' : '☐'}  ${item.ingredientName ?? item.label}${item.grams !== null ? ` · ${Math.round(item.grams)} g` : ''}`}
                  onPress={() => setItems((current) => current.map((entry, i) => (i === index ? { ...entry, keep: !entry.keep } : entry)))}
                />
              ))}
            </View>
          )}
          <Text style={[styles.mutedText, { fontSize: 12, marginTop: 10 }]}>Vérifiez la liste : la reconnaissance automatique peut se tromper.</Text>
        </Card>
        <ErrorText message={confirm.isError && errorText(confirm.error)} />
        <Button
          label={listId !== null ? 'Valider mes achats' : 'Ajouter au frigo'}
          onPress={() => confirm.mutate()}
          loading={confirm.isPending}
          disabled={!items.some((item) => item.keep)}
        />
        <Button label="Recommencer" variant="secondary" onPress={reset} />
      </Screen>
    );
  }

  return (
    <Screen>
      <ErrorText message={permissionError ?? (analyse.isError && errorText(analyse.error))} />
      {isVoice ? (
        <Card title={listId !== null ? 'Dictez vos achats' : 'Dictez vos aliments'}>
          <Text style={[styles.body, { marginBottom: 12 }]}>Par exemple : « six œufs, quatre cents grammes de poulet et trois tomates ».</Text>
          {recording ? (
            <Button label="■  Terminer l'enregistrement" variant="danger" onPress={() => void stopRecording()} />
          ) : (
            <Button label="🎤  Commencer à parler" onPress={() => void startRecording()} />
          )}
          <Text style={[styles.mutedText, { fontSize: 12, marginTop: 10 }]}>L&apos;enregistrement est supprimé après la transcription.</Text>
        </Card>
      ) : (
        <Card title="Photographiez votre frigo">
          <Text style={[styles.body, { marginBottom: 12 }]}>Ouvrez la porte, éclairez bien et cadrez les étagères.</Text>
          <View style={{ gap: 8 }}>
            <Button label="📷  Prendre une photo" onPress={() => void pickPhoto(true)} />
            <Button label="Choisir dans la galerie" variant="secondary" onPress={() => void pickPhoto(false)} />
          </View>
          <Text style={[styles.mutedText, { fontSize: 12, marginTop: 10 }]}>La photo est supprimée après l&apos;analyse.</Text>
        </Card>
      )}
    </Screen>
  );
}
