import React, { useEffect, useState } from 'react';
import { Mail, Lock, ArrowRight, Loader2, Zap, ShieldAlert, Eye, EyeOff, CheckCircle2 } from 'lucide-react';
import type { AuthBranding, SupabaseAuthClientLike } from '../types.js';
import { AuthLayout } from '../components/AuthLayout.js';
import { translateAuthError } from '../utils/authErrors.js';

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

export function LoginPage({
  supabase,
  branding,
  enableMagicLink = true,
  defaultMode = 'password',
  magicLinkRedirectTo,
  magicLinkCooldownSeconds = 60,
  onForgotPasswordClick,
  onSuccess,
  onNotify,
}: LoginPageProps) {
  const [authMode, setAuthMode] = useState<LoginAuthMode>(
    enableMagicLink ? defaultMode : 'password'
  );
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [magicSent, setMagicSent] = useState(false);
  const [cooldown, setCooldown] = useState(0);

  const texts = branding.texts || {};

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setInterval(() => {
      setCooldown((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [cooldown]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanEmail = email.trim();
    if (!cleanEmail) return;

    setLoading(true);
    try {
      if (authMode === 'magic') {
        if (cooldown > 0) {
          setLoading(false);
          return;
        }
        const redirect = magicLinkRedirectTo || `${window.location.origin}/auth/callback`;
        const { error } = await supabase.auth.signInWithOtp({
          email: cleanEmail,
          options: { emailRedirectTo: redirect },
        });
        if (error) throw error;

        setMagicSent(true);
        setCooldown(magicLinkCooldownSeconds);
        onNotify?.(
          texts.magicLinkSuccessMessage || 'Link mágico enviado! Verifique sua caixa de e-mail.',
          'success'
        );
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email: cleanEmail,
          password,
        });
        if (error) throw error;

        onNotify?.(
          texts.loginSuccessMessage || 'Login realizado com sucesso!',
          'success'
        );
        onSuccess?.();
      }
    } catch (error) {
      onNotify?.(
        translateAuthError(error, 'Não foi possível entrar. Verifique seus dados e tente novamente.'),
        'error'
      );
    } finally {
      setLoading(false);
    }
  };

  const subtitle =
    authMode === 'magic' ? (
      <>
        <Zap size={14} /> {texts.loginSubtitleMagic || 'Acesso Expresso'}
      </>
    ) : (
      <>
        <ShieldAlert size={14} /> {texts.loginSubtitlePassword || 'Acesso Restrito'}
      </>
    );

  const mascotSlot = branding.renderMascot?.({
    isPasswordVisible: showPassword,
    togglePasswordVisibility: () => setShowPassword((v) => !v),
  });

  return (
    <AuthLayout branding={branding} subtitle={subtitle} mascotSlot={mascotSlot}>
      {enableMagicLink && (
        <div className="flex bg-cosmic-void/60 p-1.5 rounded-xl mb-6 border border-cosmic-light/10">
          <button
            type="button"
            onClick={() => {
              setAuthMode('password');
              setMagicSent(false);
            }}
            className={`flex-1 py-2.5 text-sm font-bold rounded-lg transition-all flex items-center justify-center gap-2 cursor-pointer ${
              authMode === 'password'
                ? 'bg-brand-primary text-brand-contrast shadow-neon-brand'
                : 'text-cosmic-light hover:text-surface-light'
            }`}
          >
            <Lock size={16} /> Com Senha
          </button>
          <button
            type="button"
            onClick={() => setAuthMode('magic')}
            className={`flex-1 py-2.5 text-sm font-bold rounded-lg transition-all flex items-center justify-center gap-2 cursor-pointer ${
              authMode === 'magic'
                ? 'bg-brand-primary text-brand-contrast shadow-neon-brand'
                : 'text-cosmic-light hover:text-surface-light'
            }`}
          >
            <Zap size={16} /> Link Mágico
          </button>
        </div>
      )}

      {authMode === 'magic' && magicSent ? (
        <div className="text-center space-y-4 py-2">
          <div className="w-14 h-14 mx-auto rounded-2xl bg-brand-primary/15 border border-brand-primary/30 flex items-center justify-center text-brand-primary">
            <CheckCircle2 size={28} />
          </div>
          <h2 className="text-lg font-bold text-surface-light">
            {texts.magicLinkSentTitle || 'Verifique seu e-mail'}
          </h2>
          <p className="text-sm text-cosmic-light leading-relaxed">
            {texts.magicLinkSentMessage || (
              <>
                Enviamos um link de acesso instantâneo para{' '}
                <strong className="text-surface-light">{email}</strong>. Clique no link para entrar
                automaticamente.
              </>
            )}
          </p>
          <div className="pt-2 flex flex-col gap-2">
            <button
              type="button"
              disabled={cooldown > 0 || loading}
              onClick={handleSubmit}
              className="w-full py-3 rounded-xl bg-brand-primary/15 text-brand-primary border border-brand-primary/30 font-bold text-sm hover:bg-brand-primary hover:text-brand-contrast disabled:opacity-50 transition-all cursor-pointer"
            >
              {cooldown > 0 ? `Reenviar em ${cooldown}s` : 'Reenviar Link Mágico'}
            </button>
            <button
              type="button"
              onClick={() => setMagicSent(false)}
              className="text-xs text-cosmic-light hover:text-surface-light py-1.5 transition-colors cursor-pointer"
            >
              Usar outro e-mail
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-sm font-bold text-cosmic-light mb-1.5">
              {texts.emailLabel || 'E-mail'}
            </label>
            <div className="relative group">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <Mail
                  className="text-cosmic-light group-focus-within:text-brand-primary transition-colors"
                  size={18}
                />
              </div>
              <input
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={texts.emailPlaceholder || 'seu@email.com'}
                className="w-full bg-cosmic-void/80 border border-cosmic-light/20 rounded-xl py-3.5 pl-11 pr-4 text-surface-light placeholder-cosmic-light/40 focus:border-brand-primary transition-all outline-none"
              />
            </div>
          </div>

          {authMode === 'password' && (
            <div>
              <div className="flex justify-between items-center mb-1.5">
                <label className="block text-sm font-bold text-cosmic-light">
                  {texts.passwordLabel || 'Senha'}
                </label>
                {onForgotPasswordClick && (
                  <button
                    type="button"
                    onClick={onForgotPasswordClick}
                    className="text-xs text-brand-primary hover:underline transition-colors cursor-pointer"
                  >
                    {texts.forgotPasswordLink || 'Esqueceu a senha?'}
                  </button>
                )}
              </div>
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
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={texts.passwordPlaceholder || 'Sua senha'}
                  className="w-full bg-cosmic-void/80 border border-cosmic-light/20 rounded-xl py-3.5 pl-11 pr-12 text-surface-light placeholder-cosmic-light/40 focus:border-brand-primary transition-all outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute inset-y-0 right-0 pr-4 flex items-center text-cosmic-light hover:text-brand-primary transition-colors cursor-pointer"
                  title={showPassword ? 'Ocultar senha' : 'Exibir senha'}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={loading || (authMode === 'magic' && cooldown > 0)}
            className="mt-2 w-full font-bold py-3.5 rounded-xl bg-brand-primary text-brand-contrast shadow-neon-brand hover:opacity-90 disabled:opacity-60 flex items-center justify-center gap-2 transition-all active:scale-[0.99] cursor-pointer"
          >
            {loading ? (
              <Loader2 className="animate-spin" size={20} />
            ) : authMode === 'magic' ? (
              <>
                {texts.submitMagicLabel || 'Enviar Link Mágico'} <Zap size={18} />
              </>
            ) : (
              <>
                {texts.submitPasswordLabel || 'Entrar'} <ArrowRight size={18} />
              </>
            )}
          </button>
        </form>
      )}
    </AuthLayout>
  );
}
