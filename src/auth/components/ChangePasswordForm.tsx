import React, { useState } from 'react';
import { KeyRound, Save, Loader2, Eye, EyeOff } from 'lucide-react';
import type { SupabaseAuthClientLike } from '../types.js';
import { translateAuthError } from '../utils/authErrors.js';

export interface ChangePasswordFormProps {
  supabase: SupabaseAuthClientLike;
  minLength?: number;
  onNotify?: (message: string, type: 'success' | 'error') => void;
  className?: string;
}

export function ChangePasswordForm({
  supabase,
  minLength = 6,
  onNotify,
  className = '',
}: ChangePasswordFormProps) {
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const notify = (msg: string, type: 'success' | 'error') => {
    onNotify?.(msg, type);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword.length < minLength) {
      notify(`A senha deve ter pelo menos ${minLength} caracteres.`, 'error');
      return;
    }
    if (newPassword !== confirmPassword) {
      notify('As senhas não coincidem.', 'error');
      return;
    }

    setLoading(true);
    try {
      const { error } = await supabase.auth.updateUser({ password: newPassword });
      if (error) {
        notify(translateAuthError(error, 'Erro ao atualizar senha.'), 'error');
        return;
      }
      setNewPassword('');
      setConfirmPassword('');
      notify('Senha de acesso atualizada com sucesso!', 'success');
    } catch (err) {
      notify(translateAuthError(err, 'Erro ao atualizar senha.'), 'error');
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
          <KeyRound className="w-6 h-6" />
        </div>
        <div>
          <h3 className="text-xl font-bold text-surface-light">Alterar Senha</h3>
          <p className="text-sm text-cosmic-light mt-1 leading-relaxed">
            Defina uma nova senha para acessar sua conta.
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-bold text-cosmic-light uppercase tracking-wider mb-1.5">
            Nova Senha
          </label>
          <div className="relative">
            <input
              type={showPassword ? 'text' : 'password'}
              required
              minLength={minLength}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder={`Mínimo ${minLength} caracteres`}
              className="w-full bg-cosmic-void/80 border border-cosmic-light/20 rounded-xl py-3 pl-4 pr-11 text-surface-light placeholder-cosmic-light/40 focus:border-brand-primary outline-none transition-all"
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-cosmic-light hover:text-brand-primary transition-colors cursor-pointer"
              title={showPassword ? 'Ocultar senha' : 'Exibir senha'}
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-cosmic-light uppercase tracking-wider mb-1.5">
            Confirmar Nova Senha
          </label>
          <input
            type={showPassword ? 'text' : 'password'}
            required
            minLength={minLength}
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="Repita a nova senha"
            className="w-full bg-cosmic-void/80 border border-cosmic-light/20 rounded-xl py-3 px-4 text-surface-light placeholder-cosmic-light/40 focus:border-brand-primary outline-none transition-all"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-3 px-5 rounded-xl bg-brand-primary text-brand-contrast font-bold shadow-neon-brand hover:opacity-90 disabled:opacity-60 transition-all flex items-center justify-center gap-2 cursor-pointer"
        >
          {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
          {loading ? 'Salvando...' : 'Atualizar Senha'}
        </button>
      </form>
    </div>
  );
}
