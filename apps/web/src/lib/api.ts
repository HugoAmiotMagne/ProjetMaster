import { createApi, type TokenStorage } from '@fitfridge/api-client';
import type { Tokens } from '@fitfridge/shared-types';

const STORAGE_KEY = 'fitfridge.tokens';

// Jetons en localStorage : simple pour un projet d'étude. En production, préférer un cookie
// HttpOnly posé par un point d'entrée serveur afin de réduire l'exposition aux failles XSS.
const storage: TokenStorage = {
  async get() {
    if (typeof window === 'undefined') {
      return null;
    }
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      return raw ? (JSON.parse(raw) as Tokens) : null;
    } catch {
      return null;
    }
  },
  async set(tokens) {
    if (typeof window === 'undefined') {
      return;
    }
    if (tokens) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(tokens));
    } else {
      window.localStorage.removeItem(STORAGE_KEY);
    }
  },
};

export const api = createApi({
  baseUrl: process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:8000',
  storage,
  onSessionExpired: () => {
    if (typeof window !== 'undefined' && !window.location.pathname.startsWith('/login')) {
      window.location.assign('/login');
    }
  },
});

export function errorText(error: unknown): string {
  return error instanceof Error ? error.message : 'Une erreur est survenue.';
}
