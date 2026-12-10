import React from 'react';
import type { SupabaseAuthClientLike } from '../types.js';
export interface ChangePasswordFormProps {
    supabase: SupabaseAuthClientLike;
    minLength?: number;
    onNotify?: (message: string, type: 'success' | 'error') => void;
    className?: string;
}
export declare function ChangePasswordForm({ supabase, minLength, onNotify, className, }: ChangePasswordFormProps): React.JSX.Element;
//# sourceMappingURL=ChangePasswordForm.d.ts.map