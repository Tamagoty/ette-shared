import React from 'react';
import type { AuthBranding, SupabaseAuthClientLike } from '../types.js';
export type LoginAuthMode = 'password' | 'magic';
export interface LoginPageProps {
    supabase: SupabaseAuthClientLike;
    branding: AuthBranding;
    /** Habilita a aba de Link Mágico (padrão: true) */
    enableMagicLink?: boolean;
    /** Modo inicial (padrão: 'password') */
    defaultMode?: LoginAuthMode;
    /** URL de redirecionamento do Link Mágico (padrão: `${window.location.origin}/auth/callback`) */
    magicLinkRedirectTo?: string;
    /** Cooldown em segundos para reenvio do Link Mágico (padrão: 60) */
    magicLinkCooldownSeconds?: number;
    /** Callback ao clicar em "Esqueceu a senha?" */
    onForgotPasswordClick?: () => void;
    /** Callback após login com senha bem-sucedido */
    onSuccess?: () => void;
    /** Callback de notificação (toast) */
    onNotify?: (message: string, type: 'success' | 'error') => void;
}
export declare function LoginPage({ supabase, branding, enableMagicLink, defaultMode, magicLinkRedirectTo, magicLinkCooldownSeconds, onForgotPasswordClick, onSuccess, onNotify, }: LoginPageProps): React.JSX.Element;
//# sourceMappingURL=LoginPage.d.ts.map