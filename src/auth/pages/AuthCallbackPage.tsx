import { useEffect, useState } from 'react';
import { Loader2, CheckCircle2, AlertTriangle } from 'lucide-react';
import type { AuthBranding, SupabaseAuthClientLike } from '../types.js';
import { AuthLayout } from '../components/AuthLayout.js';
import { translateAuthError } from '../utils/authErrors.js';

export interface AuthCallbackPageProps {
  supabase: SupabaseAuthClientLike;
  branding: AuthBranding;
  /** Chamado quando a autenticação/confirmação conclui com sucesso */
  onComplete: (type: string | null) => void;
  /** Chamado quando o usuário clica para voltar ao login após erro */
  onBackToLogin: () => void;
}

export function AuthCallbackPage({
  supabase,
  branding,
  onComplete,
  onBackToLogin,
}: AuthCallbackPageProps) {
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');
  const [message, setMessage] = useState('Validando sua autenticação...');

  useEffect(() => {
    let mounted = true;

    const processCallback = async () => {
      try {
        const searchParams = new URLSearchParams(window.location.search);
        const hashParams = new URLSearchParams(window.location.hash.replace(/^#/, ''));

        const errorDesc =
          searchParams.get('error_description') || hashParams.get('error_description');
        if (errorDesc) {
          throw new Error(errorDesc);
        }

        const type = searchParams.get('type') || hashParams.get('type');
        const code = searchParams.get('code');

        if (code) {
          const { error } = await supabase.auth.exchangeCodeForSession(code);
          if (error) throw error;
        }

        const {
          data: { session },
        } = await supabase.auth.getSession();

        if (!mounted) return;

        if (type === 'email_change') {
          setStatus('success');
          setMessage('E-mail confirmado com sucesso! Redirecionando...');
          setTimeout(() => onComplete(type), 1200);
          return;
        }

        if (session) {
          setStatus('success');
          setMessage('Acesso confirmado! Redirecionando...');
          setTimeout(() => onComplete(type), 800);
        } else {
          setStatus('error');
          setMessage('Não foi possível validar o link. Ele pode ter expirado ou já ter sido usado.');
        }
      } catch (err) {
        if (!mounted) return;
        setStatus('error');
        setMessage(
          translateAuthError(err, 'Link inválido ou expirado. Tente solicitar um novo acesso.')
        );
      }
    };

    processCallback();

    return () => {
      mounted = false;
    };
  }, [supabase, onComplete]);

  return (
    <AuthLayout branding={branding}>
      <div className="py-6 text-center space-y-4">
        {status === 'loading' && (
          <>
            <Loader2 className="w-10 h-10 mx-auto animate-spin text-brand-primary" />
            <p className="text-sm text-cosmic-light">{message}</p>
          </>
        )}

        {status === 'success' && (
          <>
            <div className="w-14 h-14 mx-auto rounded-2xl bg-brand-primary/15 border border-brand-primary/30 flex items-center justify-center text-brand-primary">
              <CheckCircle2 size={28} />
            </div>
            <p className="text-sm text-surface-light font-medium">{message}</p>
          </>
        )}

        {status === 'error' && (
          <>
            <div className="w-14 h-14 mx-auto rounded-2xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400">
              <AlertTriangle size={28} />
            </div>
            <h2 className="text-lg font-bold text-surface-light">Falha na verificação</h2>
            <p className="text-sm text-cosmic-light leading-relaxed">{message}</p>
            <button
              type="button"
              onClick={onBackToLogin}
              className="w-full py-3 rounded-xl bg-brand-primary text-brand-contrast font-bold shadow-neon-brand hover:opacity-90 transition-all cursor-pointer"
            >
              Ir para o Login
            </button>
          </>
        )}
      </div>
    </AuthLayout>
  );
}
