import React from 'react';
import type { SupabaseAuthClientLike } from '../types.js';
export interface ChangeEmailFormProps {
    supabase: SupabaseAuthClientLike;
    currentEmail?: string | null;
    /** URL de redirecionamento após clicar no link de confirmação (padrão: `${window.location.origin}/auth/callback?type=email_change`) */
    emailRedirectTo?: string;
    onNotify?: (message: string, type: 'success' | 'error') => void;
    className?: string;
}
export declare function ChangeEmailForm({ supabase, currentEmail, emailRedirectTo, onNotify, className, }: ChangeEmailFormProps): React.JSX.Element;
//# sourceMappingURL=ChangeEmailForm.d.ts.map