import type { AuthBranding, SupabaseAuthClientLike } from '../types.js';
export interface AuthCallbackPageProps {
    supabase: SupabaseAuthClientLike;
    branding: AuthBranding;
    /** Chamado quando a autenticação/confirmação conclui com sucesso */
    onComplete: (type: string | null) => void;
    /** Chamado quando o usuário clica para voltar ao login após erro */
    onBackToLogin: () => void;
}
export declare function AuthCallbackPage({ supabase, branding, onComplete, onBackToLogin, }: AuthCallbackPageProps): import("react").JSX.Element;
//# sourceMappingURL=AuthCallbackPage.d.ts.map