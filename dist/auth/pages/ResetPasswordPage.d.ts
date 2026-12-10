import React from 'react';
import type { AuthBranding, SupabaseAuthClientLike } from '../types.js';
export interface ResetPasswordPageProps {
    supabase: SupabaseAuthClientLike;
    branding: AuthBranding;
    minLength?: number;
    onSuccess?: () => void;
    onRequestNewLink?: () => void;
    onNotify?: (message: string, type: 'success' | 'error') => void;
}
export declare function ResetPasswordPage({ supabase, branding, minLength, onSuccess, onRequestNewLink, onNotify, }: ResetPasswordPageProps): React.JSX.Element;
//# sourceMappingURL=ResetPasswordPage.d.ts.map