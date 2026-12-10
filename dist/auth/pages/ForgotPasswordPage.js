import { jsx as _jsx, Fragment as _Fragment, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useState } from 'react';
import { Mail, ArrowLeft, Loader2, CheckCircle2, KeyRound } from 'lucide-react';
import { AuthLayout } from '../components/AuthLayout.js';
import { translateAuthError } from '../utils/authErrors.js';
export function ForgotPasswordPage({ supabase, branding, resetRedirectTo, cooldownSeconds = 60, onBackToLogin, onNotify, }) {
    const [email, setEmail] = useState('');
    const [loading, setLoading] = useState(false);
    const [sent, setSent] = useState(false);
    const [cooldown, setCooldown] = useState(0);
    const texts = branding.texts || {};
    useEffect(() => {
        if (cooldown <= 0)
            return;
        const timer = setInterval(() => {
            setCooldown((prev) => (prev <= 1 ? 0 : prev - 1));
        }, 1000);
        return () => clearInterval(timer);
    }, [cooldown]);
    const handleSubmit = async (e) => {
        e.preventDefault();
        const cleanEmail = email.trim();
        if (!cleanEmail || cooldown > 0)
            return;
        setLoading(true);
        try {
            const redirectTo = resetRedirectTo || `${window.location.origin}/redefinir-senha`;
            const { error } = await supabase.auth.resetPasswordForEmail(cleanEmail, { redirectTo });
            if (error)
                throw error;
            setSent(true);
            setCooldown(cooldownSeconds);
            onNotify?.('E-mail de recuperação enviado! Verifique sua caixa de entrada.', 'success');
        }
        catch (error) {
            onNotify?.(translateAuthError(error, 'Não foi possível enviar o e-mail de recuperação.'), 'error');
        }
        finally {
            setLoading(false);
        }
    };
    return (_jsx(AuthLayout, { branding: branding, subtitle: _jsxs(_Fragment, { children: [_jsx(KeyRound, { size: 14 }), " ", texts.forgotTitle || 'Recuperar Senha'] }), children: sent ? (_jsxs("div", { className: "text-center space-y-4 py-2", children: [_jsx("div", { className: "w-14 h-14 mx-auto rounded-2xl bg-brand-primary/15 border border-brand-primary/30 flex items-center justify-center text-brand-primary", children: _jsx(CheckCircle2, { size: 28 }) }), _jsx("h2", { className: "text-lg font-bold text-surface-light", children: texts.forgotSentTitle || 'Instruções enviadas!' }), _jsx("p", { className: "text-sm text-cosmic-light leading-relaxed", children: texts.forgotSentMessage || (_jsxs(_Fragment, { children: ["Se existir uma conta associada a", ' ', _jsx("strong", { className: "text-surface-light", children: email }), ", voc\u00EA receber\u00E1 um link para criar uma nova senha."] })) }), _jsxs("div", { className: "pt-2 flex flex-col gap-2", children: [_jsx("button", { type: "button", disabled: cooldown > 0 || loading, onClick: handleSubmit, className: "w-full py-3 rounded-xl bg-brand-primary/15 text-brand-primary border border-brand-primary/30 font-bold text-sm hover:bg-brand-primary hover:text-brand-contrast disabled:opacity-50 transition-all cursor-pointer", children: cooldown > 0 ? `Reenviar em ${cooldown}s` : 'Reenviar e-mail' }), onBackToLogin && (_jsxs("button", { type: "button", onClick: onBackToLogin, className: "w-full py-2.5 text-sm text-cosmic-light hover:text-surface-light flex items-center justify-center gap-1.5 transition-colors cursor-pointer", children: [_jsx(ArrowLeft, { size: 16 }), " Voltar ao login"] }))] })] })) : (_jsxs("form", { onSubmit: handleSubmit, className: "space-y-5", children: [_jsx("p", { className: "text-sm text-cosmic-light leading-relaxed", children: texts.forgotSubtitle ||
                        'Informe o e-mail da sua conta. Enviaremos um link seguro para você redefinir sua senha.' }), _jsxs("div", { children: [_jsx("label", { className: "block text-sm font-bold text-cosmic-light mb-1.5", children: texts.emailLabel || 'E-mail' }), _jsxs("div", { className: "relative group", children: [_jsx("div", { className: "absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none", children: _jsx(Mail, { className: "text-cosmic-light group-focus-within:text-brand-primary transition-colors", size: 18 }) }), _jsx("input", { type: "email", required: true, autoComplete: "email", value: email, onChange: (e) => setEmail(e.target.value), placeholder: texts.emailPlaceholder || 'seu@email.com', className: "w-full bg-cosmic-void/80 border border-cosmic-light/20 rounded-xl py-3.5 pl-11 pr-4 text-surface-light placeholder-cosmic-light/40 focus:border-brand-primary transition-all outline-none" })] })] }), _jsx("button", { type: "submit", disabled: loading, className: "w-full font-bold py-3.5 rounded-xl bg-brand-primary text-brand-contrast shadow-neon-brand hover:opacity-90 disabled:opacity-60 flex items-center justify-center gap-2 transition-all cursor-pointer", children: loading ? (_jsx(Loader2, { className: "animate-spin", size: 20 })) : (texts.forgotSubmitLabel || 'Enviar link de recuperação') }), onBackToLogin && (_jsxs("button", { type: "button", onClick: onBackToLogin, className: "w-full py-2 text-sm text-cosmic-light hover:text-surface-light flex items-center justify-center gap-1.5 transition-colors cursor-pointer", children: [_jsx(ArrowLeft, { size: 16 }), " Voltar ao login"] }))] })) }));
}
//# sourceMappingURL=ForgotPasswordPage.js.map