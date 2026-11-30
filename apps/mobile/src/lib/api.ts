import { createApi, type TokenStorage } from '@fitfridge/api-client';
import type { Tokens } from '@fitfridge/shared-types';
import * as SecureStore from 'expo-secure-store';

const STORAGE_KEY = 'fitfridge.tokens';

type Listener = () => void;
const expiryListeners = new Set<Listener>();

/** Permet au contexte de session de réagir quand le serveur refuse le renouvellement. */
export function onSessionExpired(listener: Listener): () => void {
  expiryListeners.add(listener);
  return () => {
    expiryListeners.delete(listener);
  };
}

// Les jetons sont chiffrés par le système (Keychain sur iOS, Keystore sur Android).
const storage: TokenStorage = {
  async get() {
    try {
      const raw = await SecureStore.getItemAsync(STORAGE_KEY);
      return raw ? (JSON.parse(raw) as Tokens) : null;
    } catch {
      return null;
    }
  },
  async set(tokens) {
    if (tokens) {
      await SecureStore.setItemAsync(STORAGE_KEY, JSON.stringify(tokens));
    } else {
      await SecureStore.deleteItemAsync(STORAGE_KEY);
    }
  },
};

export const api = createApi({
  baseUrl: process.env.EXPO_PUBLIC_API_URL ?? 'http://10.0.2.2:8000',
  storage,
  onSessionExpired: () => expiryListeners.forEach((listener) => listener()),
});

export function errorText(error: unknown): string {
  return error instanceof Error ? error.message : 'Une erreur est survenue.';
}
