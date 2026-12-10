import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from 'react';
import { Mail, Save, Loader2, CheckCircle2, Info } from 'lucide-react';
import { translateAuthError } from '../utils/authErrors.js';
export function ChangeEmailForm({ supabase, currentEmail, emailRedirectTo, onNotify, className = '', }) {
    const [newEmail, setNewEmail] = useState('');
    const [confirmEmail, setConfirmEmail] = useState('');
    const [loading, setLoading] = useState(false);
    const [pendingEmail, setPendingEmail] = useState(null);
    const notify = (msg, type) => {
        onNotify?.(msg, type);
    };
    const handleSubmit = async (e) => {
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
            const redirect = emailRedirectTo || `${window.location.origin}/auth/callback?type=email_change`;
            const { error } = await supabase.auth.updateUser({ email: trimmed }, { emailRedirectTo: redirect });
            if (error) {
                notify(translateAuthError(error, 'Erro ao solicitar troca de e-mail.'), 'error');
                return;
            }
            setPendingEmail(trimmed);
            setNewEmail('');
            setConfirmEmail('');
            notify('Solicitação enviada! Verifique sua caixa de entrada para confirmar a troca de e-mail.', 'success');
        }
        catch (err) {
            notify(translateAuthError(err, 'Erro ao solicitar troca de e-mail.'), 'error');
        }
        finally {
            setLoading(false);
        }
    };
    return (_jsxs("div", { className: `bg-surface-dark/60 backdrop-blur-md border border-cosmic-light/10 rounded-3xl p-6 md:p-8 shadow-lg space-y-5 ${className}`, children: [_jsxs("div", { className: "flex items-start gap-4", children: [_jsx("div", { className: "p-3.5 rounded-2xl border bg-brand-primary/15 text-brand-primary border-brand-primary/30", children: _jsx(Mail, { className: "w-6 h-6" }) }), _jsxs("div", { children: [_jsx("h3", { className: "text-xl font-bold text-surface-light", children: "Trocar E-mail de Acesso" }), _jsx("p", { className: "text-sm text-cosmic-light mt-1 leading-relaxed", children: "Atualize o endere\u00E7o de e-mail usado para entrar na sua conta." })] })] }), currentEmail && (_jsxs("div", { className: "bg-cosmic-void/60 border border-cosmic-light/10 rounded-xl px-4 py-3 text-sm", children: [_jsx("span", { className: "text-cosmic-light/70 block text-xs uppercase tracking-wider font-semibold", children: "E-mail atual" }), _jsx("span", { className: "text-surface-light font-medium break-all", children: currentEmail })] })), pendingEmail && (_jsxs("div", { className: "bg-brand-primary/10 border border-brand-primary/30 rounded-2xl p-4 flex items-start gap-3 text-sm text-surface-light", children: [_jsx(CheckCircle2, { className: "w-5 h-5 text-brand-primary shrink-0 mt-0.5" }), _jsxs("div", { className: "space-y-1", children: [_jsxs("p", { className: "font-semibold", children: ["Confirma\u00E7\u00E3o pendente para ", pendingEmail] }), _jsx("p", { className: "text-cosmic-light text-xs leading-relaxed", children: "Enviamos um link de confirma\u00E7\u00E3o. Caso a verifica\u00E7\u00E3o dupla esteja ativa, ser\u00E1 necess\u00E1rio confirmar tanto no e-mail atual quanto no novo e-mail." })] })] })), _jsxs("form", { onSubmit: handleSubmit, className: "space-y-4", children: [_jsxs("div", { children: [_jsx("label", { className: "block text-xs font-bold text-cosmic-light uppercase tracking-wider mb-1.5", children: "Novo E-mail" }), _jsx("input", { type: "email", required: true, value: newEmail, onChange: (e) => setNewEmail(e.target.value), placeholder: "novo@email.com", className: "w-full bg-cosmic-void/80 border border-cosmic-light/20 rounded-xl py-3 px-4 text-surface-light placeholder-cosmic-light/40 focus:border-brand-primary outline-none transition-all" })] }), _jsxs("div", { children: [_jsx("label", { className: "block text-xs font-bold text-cosmic-light uppercase tracking-wider mb-1.5", children: "Confirmar Novo E-mail" }), _jsx("input", { type: "email", required: true, value: confirmEmail, onChange: (e) => setConfirmEmail(e.target.value), placeholder: "Repita o novo e-mail", className: "w-full bg-cosmic-void/80 border border-cosmic-light/20 rounded-xl py-3 px-4 text-surface-light placeholder-cosmic-light/40 focus:border-brand-primary outline-none transition-all" })] }), _jsxs("div", { className: "flex items-start gap-2 text-xs text-cosmic-light/70 bg-cosmic-void/40 rounded-xl p-3 border border-cosmic-light/10", children: [_jsx(Info, { className: "w-4 h-4 shrink-0 mt-0.5 text-brand-primary" }), _jsx("span", { children: "Seu e-mail atual continua ativo at\u00E9 que o link de confirma\u00E7\u00E3o seja clicado." })] }), _jsxs("button", { type: "submit", disabled: loading, className: "w-full py-3 px-5 rounded-xl bg-brand-primary text-brand-contrast font-bold shadow-neon-brand hover:opacity-90 disabled:opacity-60 transition-all flex items-center justify-center gap-2 cursor-pointer", children: [loading ? _jsx(Loader2, { className: "w-5 h-5 animate-spin" }) : _jsx(Save, { className: "w-5 h-5" }), loading ? 'Enviando confirmação...' : 'Solicitar Troca de E-mail'] })] })] }));
}
//# sourceMappingURL=ChangeEmailForm.js.map