import React from 'react';
import type { AuthBranding, SupabaseAuthClientLike } from '../types.js';
export interface ForgotPasswordPageProps {
    supabase: SupabaseAuthClientLike;
    branding: AuthBranding;
    /** URL de destino do link de redefinição (padrão: `${window.location.origin}/redefinir-senha`) */
    resetRedirectTo?: string;
    /** Cooldown em segundos para reenvio (padrão: 60) */
    cooldownSeconds?: number;
    onBackToLogin?: () => void;
    onNotify?: (message: string, type: 'success' | 'error') => void;
}
export declare function ForgotPasswordPage({ supabase, branding, resetRedirectTo, cooldownSeconds, onBackToLogin, onNotify, }: ForgotPasswordPageProps): React.JSX.Element;
//# sourceMappingURL=ForgotPasswordPage.d.ts.map