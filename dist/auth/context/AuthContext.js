import { jsx as _jsx } from "react/jsx-runtime";
import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
const EtteAuthContext = createContext(null);
function readCachedProfile(key) {
    if (!key)
        return null;
    try {
        const raw = localStorage.getItem(key);
        return raw ? JSON.parse(raw) : null;
    }
    catch {
        return null;
    }
}
function writeCachedProfile(key, profile) {
    if (!key)
        return;
    try {
        if (profile) {
            localStorage.setItem(key, JSON.stringify(profile));
        }
        else {
            localStorage.removeItem(key);
        }
    }
    catch {
        // ignore storage quota / private mode errors
    }
}
export function EtteAuthProvider({ supabase, children, fetchProfile, profileCacheKey, profileTimeoutMs = 8000, onPasswordRecovery, }) {
    const [session, setSession] = useState(null);
    const [user, setUser] = useState(null);
    const [profile, setProfile] = useState(() => readCachedProfile(profileCacheKey));
    const [loading, setLoading] = useState(true);
    const [isPasswordRecovery, setIsPasswordRecovery] = useState(false);
    const isFetchingRef = useRef(false);
    const fetchProfileRef = useRef(fetchProfile);
    fetchProfileRef.current = fetchProfile;
    const onRecoveryRef = useRef(onPasswordRecovery);
    onRecoveryRef.current = onPasswordRecovery;
    const loadProfile = useCallback(async (currentUser) => {
        const loader = fetchProfileRef.current;
        if (!loader || !currentUser?.id)
            return;
        if (isFetchingRef.current)
            return;
        isFetchingRef.current = true;
        try {
            const timeoutPromise = new Promise((_, reject) => setTimeout(() => reject(new Error('Tempo limite excedido ao buscar perfil')), profileTimeoutMs));
            const data = await Promise.race([loader(currentUser.id, currentUser), timeoutPromise]);
            if (data !== undefined) {
                setProfile(data);
                writeCachedProfile(profileCacheKey, data);
            }
        }
        catch (err) {
            console.warn('[EtteAuthProvider] Aviso ao carregar perfil:', err);
        }
        finally {
            isFetchingRef.current = false;
        }
    }, [profileCacheKey, profileTimeoutMs]);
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
            if (!mounted)
                return;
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
            if (mounted)
                setLoading(false);
        });
        const { data: { subscription }, } = supabase.auth.onAuthStateChange((event, newSession) => {
            if (!mounted)
                return;
            setSession(newSession);
            const currentUser = newSession?.user ?? null;
            setUser(currentUser);
            setLoading(false);
            if (event === 'PASSWORD_RECOVERY') {
                setIsPasswordRecovery(true);
                onRecoveryRef.current?.();
            }
            else if (event === 'SIGNED_OUT') {
                setIsPasswordRecovery(false);
                setProfile(null);
                writeCachedProfile(profileCacheKey, null);
            }
            else if (currentUser &&
                (event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED' || event === 'USER_UPDATED')) {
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
    const updatePassword = useCallback(async (newPassword) => {
        const { error } = await supabase.auth.updateUser({ password: newPassword });
        if (!error) {
            setIsPasswordRecovery(false);
        }
        return { error: error ? new Error(error.message) : null };
    }, [supabase]);
    const updateEmail = useCallback(async (newEmail, emailRedirectTo) => {
        const { error } = await supabase.auth.updateUser({ email: newEmail }, emailRedirectTo ? { emailRedirectTo } : undefined);
        return { error: error ? new Error(error.message) : null };
    }, [supabase]);
    return (_jsx(EtteAuthContext.Provider, { value: {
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
        }, children: children }));
}
export function useEtteAuth() {
    const ctx = useContext(EtteAuthContext);
    if (!ctx) {
        throw new Error('useEtteAuth deve ser usado dentro de um EtteAuthProvider.');
    }
    return ctx;
}
//# sourceMappingURL=AuthContext.js.map