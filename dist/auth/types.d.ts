import type { ReactNode } from 'react';
import type { Session, User } from '@supabase/supabase-js';
/** Interface estrutural compatível com qualquer versão do SupabaseClient v2 */
export interface SupabaseAuthClientLike {
    auth: {
        getSession: () => Promise<{
            data: {
                session: Session | null;
            };
            error: {
                message: string;
            } | null;
        }>;
        onAuthStateChange: (callback: (event: string, session: Session | null) => void) => {
            data: {
                subscription: {
                    unsubscribe: () => void;
                };
            };
        };
        signInWithPassword: (credentials: {
            email: string;
            password: string;
        }) => Promise<{
            error: {
                message: string;
            } | null;
        }>;
        signInWithOtp: (credentials: {
            email: string;
            options?: {
                emailRedirectTo?: string;
            };
        }) => Promise<{
            error: {
                message: string;
            } | null;
        }>;
        signOut: () => Promise<{
            error: {
                message: string;
            } | null;
        }>;
        resetPasswordForEmail: (email: string, options?: {
            redirectTo?: string;
        }) => Promise<{
            error: {
                message: string;
            } | null;
        }>;
        updateUser: (attributes: {
            email?: string;
            password?: string;
        }, options?: {
            emailRedirectTo?: string;
        }) => Promise<{
            error: {
                message: string;
            } | null;
        }>;
        exchangeCodeForSession: (authCode: string) => Promise<{
            error: {
                message: string;
            } | null;
        }>;
    };
}
export interface AuthBrandingTexts {
    loginSubtitlePassword?: string;
    loginSubtitleMagic?: string;
    emailLabel?: string;
    emailPlaceholder?: string;
    passwordLabel?: string;
    passwordPlaceholder?: string;
    forgotPasswordLink?: string;
    submitPasswordLabel?: string;
    submitMagicLabel?: string;
    magicLinkSentTitle?: string;
    magicLinkSentMessage?: string;
    loginSuccessMessage?: string;
    magicLinkSuccessMessage?: string;
    forgotTitle?: string;
    forgotSubtitle?: string;
    forgotSubmitLabel?: string;
    forgotSentTitle?: string;
    forgotSentMessage?: string;
    resetTitle?: string;
    resetSubtitle?: string;
    resetSubmitLabel?: string;
    resetSuccessMessage?: string;
    footerText?: ReactNode;
}
export interface AuthBranding {
    appName: string;
    logo?: ReactNode;
    logoUrl?: string;
    logoAlt?: string;
    /** Slot acima da logo (ex: mascote interativo que reage à visibilidade da senha) */
    renderMascot?: (state: {
        isPasswordVisible: boolean;
        togglePasswordVisibility: () => void;
    }) => ReactNode;
    texts?: AuthBrandingTexts;
}
export interface EtteAuthContextValue<TProfile = unknown> {
    supabase: SupabaseAuthClientLike;
    session: Session | null;
    user: User | null;
    profile: TProfile | null;
    loading: boolean;
    isPasswordRecovery: boolean;
    refetchProfile: () => Promise<void>;
    signOut: () => Promise<void>;
    updatePassword: (newPassword: string) => Promise<{
        error: Error | null;
    }>;
    updateEmail: (newEmail: string, emailRedirectTo?: string) => Promise<{
        error: Error | null;
    }>;
}
export interface EtteAuthProviderProps<TProfile = unknown> {
    supabase: SupabaseAuthClientLike;
    children: ReactNode;
    /** Callback opcional para carregar o perfil do usuário (ex: tabela pessoas) */
    fetchProfile?: (userId: string, user: User) => Promise<TProfile | null>;
    /** Chave no localStorage para cache do perfil (desativado se omitido) */
    profileCacheKey?: string;
    /** Timeout de segurança em ms ao carregar o perfil (padrão: 8000) */
    profileTimeoutMs?: number;
    /** Callback executado quando o Supabase dispara PASSWORD_RECOVERY */
    onPasswordRecovery?: () => void;
}
//# sourceMappingURL=types.d.ts.map