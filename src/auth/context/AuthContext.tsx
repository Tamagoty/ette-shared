import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import type { Session, User } from '@supabase/supabase-js';
import type { EtteAuthContextValue, EtteAuthProviderProps } from '../types.js';

const EtteAuthContext = createContext<EtteAuthContextValue<any> | null>(null);

function readCachedProfile<T>(key?: string): T | null {
  if (!key) return null;
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

function writeCachedProfile<T>(key: string | undefined, profile: T | null) {
  if (!key) return;
  try {
    if (profile) {
      localStorage.setItem(key, JSON.stringify(profile));
    } else {
      localStorage.removeItem(key);
    }
  } catch {
    // ignore storage quota / private mode errors
  }
}

export function EtteAuthProvider<TProfile = unknown>({
  supabase,
  children,
  fetchProfile,
  profileCacheKey,
  profileTimeoutMs = 8000,
  onPasswordRecovery,
}: EtteAuthProviderProps<TProfile>) {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<TProfile | null>(() => readCachedProfile<TProfile>(profileCacheKey));
  const [loading, setLoading] = useState(true);
  const [isPasswordRecovery, setIsPasswordRecovery] = useState(false);

  const isFetchingRef = useRef(false);
  const fetchProfileRef = useRef(fetchProfile);
  fetchProfileRef.current = fetchProfile;
  const onRecoveryRef = useRef(onPasswordRecovery);
  onRecoveryRef.current = onPasswordRecovery;

  const loadProfile = useCallback(
    async (currentUser: User) => {
      const loader = fetchProfileRef.current;
      if (!loader || !currentUser?.id) return;
      if (isFetchingRef.current) return;
      isFetchingRef.current = true;

      try {
        const timeoutPromise = new Promise<never>((_, reject) =>
          setTimeout(() => reject(new Error('Tempo limite excedido ao buscar perfil')), profileTimeoutMs)
        );

        const data = await Promise.race([loader(currentUser.id, currentUser), timeoutPromise]);
        if (data !== undefined) {
          setProfile(data);
          writeCachedProfile(profileCacheKey, data);
        }
      } catch (err) {
        console.warn('[EtteAuthProvider] Aviso ao carregar perfil:', err);
      } finally {
        isFetchingRef.current = false;
      }
    },
    [profileCacheKey, profileTimeoutMs]
  );

  const refetchProfile = useCallback(async () => {
    if (user) {
      isFetchingRef.current = false;
      await loadProfile(user);
    }
  }, [user, loadProfile]);

  useEffect(() => {
    let mounted = true;

    supabase.auth
      .getSession()
      .then(({ data: { session: initialSession } }) => {
        if (!mounted) return;
        setSession(initialSession);
        const currentUser = initialSession?.user ?? null;
        setUser(currentUser);
        setLoading(false);

        if (currentUser) {
          loadProfile(currentUser);
        }
      })
      .catch((error) => {
        console.error('[EtteAuthProvider] Erro ao buscar sessão inicial:', error);
        if (mounted) setLoading(false);
      });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, newSession) => {
      if (!mounted) return;
      setSession(newSession);
      const currentUser = newSession?.user ?? null;
      setUser(currentUser);
      setLoading(false);

      if (event === 'PASSWORD_RECOVERY') {
        setIsPasswordRecovery(true);
        onRecoveryRef.current?.();
      } else if (event === 'SIGNED_OUT') {
        setIsPasswordRecovery(false);
        setProfile(null);
        writeCachedProfile(profileCacheKey, null);
      } else if (
        currentUser &&
        (event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED' || event === 'USER_UPDATED')
      ) {
        if (event === 'USER_UPDATED') {
          setIsPasswordRecovery(false);
        }
        loadProfile(currentUser);
      }
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, [supabase, loadProfile, profileCacheKey]);

  const signOut = useCallback(async () => {
    setProfile(null);
    setIsPasswordRecovery(false);
    writeCachedProfile(profileCacheKey, null);
    await supabase.auth.signOut();
  }, [supabase, profileCacheKey]);

  const updatePassword = useCallback(
    async (newPassword: string) => {
      const { error } = await supabase.auth.updateUser({ password: newPassword });
      if (!error) {
        setIsPasswordRecovery(false);
      }
      return { error: error ? new Error(error.message) : null };
    },
    [supabase]
  );

  const updateEmail = useCallback(
    async (newEmail: string, emailRedirectTo?: string) => {
      const { error } = await supabase.auth.updateUser(
        { email: newEmail },
        emailRedirectTo ? { emailRedirectTo } : undefined
      );
      return { error: error ? new Error(error.message) : null };
    },
    [supabase]
  );

  return (
    <EtteAuthContext.Provider
      value={{
        supabase,
        session,
        user,
        profile,
        loading,
        isPasswordRecovery,
        refetchProfile,
        signOut,
        updatePassword,
        updateEmail,
      }}
    >
      {children}
    </EtteAuthContext.Provider>
  );
}

export function useEtteAuth<TProfile = unknown>(): EtteAuthContextValue<TProfile> {
  const ctx = useContext(EtteAuthContext);
  if (!ctx) {
    throw new Error('useEtteAuth deve ser usado dentro de um EtteAuthProvider.');
  }
  return ctx as EtteAuthContextValue<TProfile>;
}
