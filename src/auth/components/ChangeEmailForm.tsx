import React, { useState } from 'react';
import { Mail, Save, Loader2, CheckCircle2, Info } from 'lucide-react';
import type { SupabaseAuthClientLike } from '../types.js';
import { translateAuthError } from '../utils/authErrors.js';

export interface ChangeEmailFormProps {
  supabase: SupabaseAuthClientLike;
  currentEmail?: string | null;
  /** URL de redirecionamento após clicar no link de confirmação (padrão: `${window.location.origin}/auth/callback?type=email_change`) */
  emailRedirectTo?: string;
  onNotify?: (message: string, type: 'success' | 'error') => void;
  className?: string;
}

export function ChangeEmailForm({
  supabase,
  currentEmail,
  emailRedirectTo,
  onNotify,
  className = '',
}: ChangeEmailFormProps) {
  const [newEmail, setNewEmail] = useState('');
  const [confirmEmail, setConfirmEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [pendingEmail, setPendingEmail] = useState<string | null>(null);

  const notify = (msg: string, type: 'success' | 'error') => {
    onNotify?.(msg, type);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newEmail.trim().toLowerCase();
    const trimmedConfirm = confirmEmail.trim().toLowerCase();

    if (!trimmed || !trimmed.includes('@')) {
      notify('Informe um e-mail válido.', 'error');
      return;
    }
    if (trimmed !== trimmedConfirm) {
      notify('Os e-mails informados não coincidem.', 'error');
      return;
    }
    if (currentEmail && trimmed === currentEmail.trim().toLowerCase()) {
      notify('O novo e-mail precisa ser diferente do e-mail atual.', 'error');
      return;
    }

    setLoading(true);
    try {
      const redirect =
        emailRedirectTo || `${window.location.origin}/auth/callback?type=email_change`;
      const { error } = await supabase.auth.updateUser(
        { email: trimmed },
        { emailRedirectTo: redirect }
      );

      if (error) {
        notify(translateAuthError(error, 'Erro ao solicitar troca de e-mail.'), 'error');
        return;
      }

      setPendingEmail(trimmed);
      setNewEmail('');
      setConfirmEmail('');
      notify(
        'Solicitação enviada! Verifique sua caixa de entrada para confirmar a troca de e-mail.',
        'success'
      );
    } catch (err) {
      notify(translateAuthError(err, 'Erro ao solicitar troca de e-mail.'), 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className={`bg-surface-dark/60 backdrop-blur-md border border-cosmic-light/10 rounded-3xl p-6 md:p-8 shadow-lg space-y-5 ${className}`}
    >
      <div className="flex items-start gap-4">
        <div className="p-3.5 rounded-2xl border bg-brand-primary/15 text-brand-primary border-brand-primary/30">
          <Mail className="w-6 h-6" />
        </div>
        <div>
          <h3 className="text-xl font-bold text-surface-light">Trocar E-mail de Acesso</h3>
          <p className="text-sm text-cosmic-light mt-1 leading-relaxed">
            Atualize o endereço de e-mail usado para entrar na sua conta.
          </p>
        </div>
      </div>

      {currentEmail && (
        <div className="bg-cosmic-void/60 border border-cosmic-light/10 rounded-xl px-4 py-3 text-sm">
          <span className="text-cosmic-light/70 block text-xs uppercase tracking-wider font-semibold">
            E-mail atual
          </span>
          <span className="text-surface-light font-medium break-all">{currentEmail}</span>
        </div>
      )}

      {pendingEmail && (
        <div className="bg-brand-primary/10 border border-brand-primary/30 rounded-2xl p-4 flex items-start gap-3 text-sm text-surface-light">
          <CheckCircle2 className="w-5 h-5 text-brand-primary shrink-0 mt-0.5" />
          <div className="space-y-1">
            <p className="font-semibold">Confirmação pendente para {pendingEmail}</p>
            <p className="text-cosmic-light text-xs leading-relaxed">
              Enviamos um link de confirmação. Caso a verificação dupla esteja ativa, será
              necessário confirmar tanto no e-mail atual quanto no novo e-mail.
            </p>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-bold text-cosmic-light uppercase tracking-wider mb-1.5">
            Novo E-mail
          </label>
          <input
            type="email"
            required
            value={newEmail}
            onChange={(e) => setNewEmail(e.target.value)}
            placeholder="novo@email.com"
            className="w-full bg-cosmic-void/80 border border-cosmic-light/20 rounded-xl py-3 px-4 text-surface-light placeholder-cosmic-light/40 focus:border-brand-primary outline-none transition-all"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-cosmic-light uppercase tracking-wider mb-1.5">
            Confirmar Novo E-mail
          </label>
          <input
            type="email"
            required
            value={confirmEmail}
            onChange={(e) => setConfirmEmail(e.target.value)}
            placeholder="Repita o novo e-mail"
            className="w-full bg-cosmic-void/80 border border-cosmic-light/20 rounded-xl py-3 px-4 text-surface-light placeholder-cosmic-light/40 focus:border-brand-primary outline-none transition-all"
          />
        </div>

        <div className="flex items-start gap-2 text-xs text-cosmic-light/70 bg-cosmic-void/40 rounded-xl p-3 border border-cosmic-light/10">
          <Info className="w-4 h-4 shrink-0 mt-0.5 text-brand-primary" />
          <span>
            Seu e-mail atual continua ativo até que o link de confirmação seja clicado.
          </span>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-3 px-5 rounded-xl bg-brand-primary text-brand-contrast font-bold shadow-neon-brand hover:opacity-90 disabled:opacity-60 transition-all flex items-center justify-center gap-2 cursor-pointer"
        >
          {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
          {loading ? 'Enviando confirmação...' : 'Solicitar Troca de E-mail'}
        </button>
      </form>
    </div>
  );
}
