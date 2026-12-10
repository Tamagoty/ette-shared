import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from 'react';
import { KeyRound, Save, Loader2, Eye, EyeOff } from 'lucide-react';
import { translateAuthError } from '../utils/authErrors.js';
export function ChangePasswordForm({ supabase, minLength = 6, onNotify, className = '', }) {
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const notify = (msg, type) => {
        onNotify?.(msg, type);
    };
    const handleSubmit = async (e) => {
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
        }
        catch (err) {
            notify(translateAuthError(err, 'Erro ao atualizar senha.'), 'error');
        }
        finally {
            setLoading(false);
        }
    };
    return (_jsxs("div", { className: `bg-surface-dark/60 backdrop-blur-md border border-cosmic-light/10 rounded-3xl p-6 md:p-8 shadow-lg space-y-5 ${className}`, children: [_jsxs("div", { className: "flex items-start gap-4", children: [_jsx("div", { className: "p-3.5 rounded-2xl border bg-brand-primary/15 text-brand-primary border-brand-primary/30", children: _jsx(KeyRound, { className: "w-6 h-6" }) }), _jsxs("div", { children: [_jsx("h3", { className: "text-xl font-bold text-surface-light", children: "Alterar Senha" }), _jsx("p", { className: "text-sm text-cosmic-light mt-1 leading-relaxed", children: "Defina uma nova senha para acessar sua conta." })] })] }), _jsxs("form", { onSubmit: handleSubmit, className: "space-y-4", children: [_jsxs("div", { children: [_jsx("label", { className: "block text-xs font-bold text-cosmic-light uppercase tracking-wider mb-1.5", children: "Nova Senha" }), _jsxs("div", { className: "relative", children: [_jsx("input", { type: showPassword ? 'text' : 'password', required: true, minLength: minLength, value: newPassword, onChange: (e) => setNewPassword(e.target.value), placeholder: `Mínimo ${minLength} caracteres`, className: "w-full bg-cosmic-void/80 border border-cosmic-light/20 rounded-xl py-3 pl-4 pr-11 text-surface-light placeholder-cosmic-light/40 focus:border-brand-primary outline-none transition-all" }), _jsx("button", { type: "button", onClick: () => setShowPassword((v) => !v), className: "absolute inset-y-0 right-0 pr-3.5 flex items-center text-cosmic-light hover:text-brand-primary transition-colors cursor-pointer", title: showPassword ? 'Ocultar senha' : 'Exibir senha', children: showPassword ? _jsx(EyeOff, { size: 18 }) : _jsx(Eye, { size: 18 }) })] })] }), _jsxs("div", { children: [_jsx("label", { className: "block text-xs font-bold text-cosmic-light uppercase tracking-wider mb-1.5", children: "Confirmar Nova Senha" }), _jsx("input", { type: showPassword ? 'text' : 'password', required: true, minLength: minLength, value: confirmPassword, onChange: (e) => setConfirmPassword(e.target.value), placeholder: "Repita a nova senha", className: "w-full bg-cosmic-void/80 border border-cosmic-light/20 rounded-xl py-3 px-4 text-surface-light placeholder-cosmic-light/40 focus:border-brand-primary outline-none transition-all" })] }), _jsxs("button", { type: "submit", disabled: loading, className: "w-full py-3 px-5 rounded-xl bg-brand-primary text-brand-contrast font-bold shadow-neon-brand hover:opacity-90 disabled:opacity-60 transition-all flex items-center justify-center gap-2 cursor-pointer", children: [loading ? _jsx(Loader2, { className: "w-5 h-5 animate-spin" }) : _jsx(Save, { className: "w-5 h-5" }), loading ? 'Salvando...' : 'Atualizar Senha'] })] })] }));
}
//# sourceMappingURL=ChangePasswordForm.js.map