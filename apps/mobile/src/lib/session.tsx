import { useQueryClient } from '@tanstack/react-query';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

import { api, onSessionExpired } from './api';

type Status = 'loading' | 'signedOut' | 'signedIn';

interface Session {
  status: Status;
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
}

const SessionContext = createContext<Session | null>(null);

export function SessionProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const [status, setStatus] = useState<Status>('loading');

  useEffect(() => {
    void api.hasSession().then((hasSession) => setStatus(hasSession ? 'signedIn' : 'signedOut'));
    return onSessionExpired(() => setStatus('signedOut'));
  }, []);

  const signIn = useCallback(
    async (email: string, password: string) => {
      await api.login(email, password);
      queryClient.clear();
      setStatus('signedIn');
    },
    [queryClient],
  );

  const signOut = useCallback(async () => {
    await api.logout();
    queryClient.clear();
    setStatus('signedOut');
  }, [queryClient]);

  const value = useMemo(() => ({ status, signIn, signOut }), [status, signIn, signOut]);
  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession(): Session {
  const session = useContext(SessionContext);
  if (!session) {
    throw new Error('useSession doit être utilisé dans SessionProvider.');
  }
  return session;
}
