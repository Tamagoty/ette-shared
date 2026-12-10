import React, { useEffect, useState } from 'react';
import { Lock, Eye, EyeOff, Loader2, CheckCircle2, AlertTriangle, KeyRound } from 'lucide-react';
import type { AuthBranding, SupabaseAuthClientLike } from '../types.js';
import { AuthLayout } from '../components/AuthLayout.js';
import { translateAuthError } from '../utils/authErrors.js';

export interface ResetPasswordPageProps {
  supabase: SupabaseAuthClientLike;
  branding: AuthBranding;
  minLength?: number;
  onSuccess?: () => void;
  onRequestNewLink?: () => void;
  onNotify?: (message: string, type: 'success' | 'error') => void;
}

export function ResetPasswordPage({
  supabase,
  branding,
  minLength = 6,
  onSuccess,
  onRequestNewLink,
  onNotify,
}: ResetPasswordPageProps) {
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [checkingSession, setCheckingSession] = useState(true);
  const [hasValidSession, setHasValidSession] = useState(false);
  const [done, setDone] = useState(false);

  const texts = branding.texts || {};

  useEffect(() => {
    let mounted = true;

    const verify = async () => {
      try {
        const params = new URLSearchParams(window.location.search);
        const code = params.get('code');
        if (code) {
          await supabase.auth.exchangeCodeForSession(code);
        }
        const {
          data: { session },
        } = await supabase.auth.getSession();
        if (mounted) {
          setHasValidSession(!!session);
          setCheckingSession(false);
        }
      } catch {
        if (mounted) {
          setHasValidSession(false);
          setCheckingSession(false);
        }
      }
    };

    verify();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (!mounted) return;
      if (event === 'PASSWORD_RECOVERY' || (event === 'SIGNED_IN' && session)) {
        setHasValidSession(true);
        setCheckingSession(false);
      }
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, [supabase]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password.length < minLength) {
      onNotify?.(`A senha deve ter pelo menos ${minLength} caracteres.`, 'error');
      return;
    }
    if (password !== confirmPassword) {
      onNotify?.('As senhas não coincidem.', 'error');
      return;
    }

    setLoading(true);
    try {
      const { error } = await supabase.auth.updateUser({ password });
      if (error) throw error;

      setDone(true);
      onNotify?.(
        texts.resetSuccessMessage || 'Senha redefinida com sucesso!',
        'success'
      );
      setTimeout(() => {
        onSuccess?.();
      }, 1200);
    } catch (error) {
      onNotify?.(
        translateAuthError(error, 'Não foi possível redefinir a senha.'),
        'error'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      branding={branding}
      subtitle={
        <>
          <KeyRound size={14} /> {texts.resetTitle || 'Redefinir Senha'}
        </>
      }
    >
      {checkingSession ? (
        <div className="py-8 flex flex-col items-center justify-center gap-3 text-cosmic-light">
          <Loader2 className="w-7 h-7 animate-spin text-brand-primary" />
          <span className="text-sm">Validando link de recuperação...</span>
        </div>
      ) : done ? (
        <div className="text-center space-y-4 py-2">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-brand-primary/15 border border-brand-primary/30 flex items-center justify-center text-brand-primary">
            <CheckCircle2 size={28} />
          </div>
          <h2 className="text-lg font-bold text-surface-light">Senha atualizada!</h2>
          <p className="text-sm text-cosmic-light">
            Sua nova senha foi salva. Redirecionando...
          </p>
        </div>
      ) : !hasValidSession ? (
        <div className="text-center space-y-4 py-2">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400">
            <AlertTriangle size={28} />
          </div>
          <h2 className="text-lg font-bold text-surface-light">Link inválido ou expirado</h2>
          <p className="text-sm text-cosmic-light leading-relaxed">
            Este link de recuperação já foi utilizado ou expirou. Solicite um novo link para
            redefinir sua senha.
          </p>
          {onRequestNewLink && (
            <button
              type="button"
              onClick={onRequestNewLink}
              className="w-full py-3 rounded-xl bg-brand-primary text-brand-contrast font-bold shadow-neon-brand hover:opacity-90 transition-all cursor-pointer"
            >
              Solicitar novo link
            </button>
          )}
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-5">
          <p className="text-sm text-cosmic-light leading-relaxed">
            {texts.resetSubtitle || 'Crie uma nova senha forte para acessar sua conta.'}
          </p>

          <div>
            <label className="block text-sm font-bold text-cosmic-light mb-1.5">Nova Senha</label>
            <div className="relative group">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <Lock
                  className="text-cosmic-light group-focus-within:text-brand-primary transition-colors"
                  size={18}
                />
              </div>
              <input
                type={showPassword ? 'text' : 'password'}
                required
                minLength={minLength}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={`Mínimo ${minLength} caracteres`}
                className="w-full bg-cosmic-void/80 border border-cosmic-light/20 rounded-xl py-3.5 pl-11 pr-12 text-surface-light placeholder-cosmic-light/40 focus:border-brand-primary transition-all outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                className="absolute inset-y-0 right-0 pr-4 flex items-center text-cosmic-light hover:text-brand-primary transition-colors cursor-pointer"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          <div>
            <label className="block text-sm font-bold text-cosmic-light mb-1.5">
              Confirmar Nova Senha
            </label>
            <div className="relative group">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <Lock
                  className="text-cosmic-light group-focus-within:text-brand-primary transition-colors"
                  size={18}
                />
              </div>
              <input
                type={showPassword ? 'text' : 'password'}
                required
                minLength={minLength}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Repita a nova senha"
                className="w-full bg-cosmic-void/80 border border-cosmic-light/20 rounded-xl py-3.5 pl-11 pr-4 text-surface-light placeholder-cosmic-light/40 focus:border-brand-primary transition-all outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full font-bold py-3.5 rounded-xl bg-brand-primary text-brand-contrast shadow-neon-brand hover:opacity-90 disabled:opacity-60 flex items-center justify-center gap-2 transition-all cursor-pointer"
          >
            {loading ? (
              <Loader2 className="animate-spin" size={20} />
            ) : (
              texts.resetSubmitLabel || 'Salvar Nova Senha'
            )}
          </button>
        </form>
      )}
    </AuthLayout>
  );
}
