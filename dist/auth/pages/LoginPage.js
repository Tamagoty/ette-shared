import { jsx as _jsx, Fragment as _Fragment, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useState } from 'react';
import { Mail, Lock, ArrowRight, Loader2, Zap, ShieldAlert, Eye, EyeOff, CheckCircle2 } from 'lucide-react';
import { AuthLayout } from '../components/AuthLayout.js';
import { translateAuthError } from '../utils/authErrors.js';
export function LoginPage({ supabase, branding, enableMagicLink = true, defaultMode = 'password', magicLinkRedirectTo, magicLinkCooldownSeconds = 60, onForgotPasswordClick, onSuccess, onNotify, }) {
    const [authMode, setAuthMode] = useState(enableMagicLink ? defaultMode : 'password');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [magicSent, setMagicSent] = useState(false);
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
        if (!cleanEmail)
            return;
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
                if (error)
                    throw error;
                setMagicSent(true);
                setCooldown(magicLinkCooldownSeconds);
                onNotify?.(texts.magicLinkSuccessMessage || 'Link mágico enviado! Verifique sua caixa de e-mail.', 'success');
            }
            else {
                const { error } = await supabase.auth.signInWithPassword({
                    email: cleanEmail,
                    password,
                });
                if (error)
                    throw error;
                onNotify?.(texts.loginSuccessMessage || 'Login realizado com sucesso!', 'success');
                onSuccess?.();
            }
        }
        catch (error) {
            onNotify?.(translateAuthError(error, 'Não foi possível entrar. Verifique seus dados e tente novamente.'), 'error');
        }
        finally {
            setLoading(false);
        }
    };
    const subtitle = authMode === 'magic' ? (_jsxs(_Fragment, { children: [_jsx(Zap, { size: 14 }), " ", texts.loginSubtitleMagic || 'Acesso Expresso'] })) : (_jsxs(_Fragment, { children: [_jsx(ShieldAlert, { size: 14 }), " ", texts.loginSubtitlePassword || 'Acesso Restrito'] }));
    const mascotSlot = branding.renderMascot?.({
        isPasswordVisible: showPassword,
        togglePasswordVisibility: () => setShowPassword((v) => !v),
    });
    return (_jsxs(AuthLayout, { branding: branding, subtitle: subtitle, mascotSlot: mascotSlot, children: [enableMagicLink && (_jsxs("div", { className: "flex bg-cosmic-void/60 p-1.5 rounded-xl mb-6 border border-cosmic-light/10", children: [_jsxs("button", { type: "button", onClick: () => {
                            setAuthMode('password');
                            setMagicSent(false);
                        }, className: `flex-1 py-2.5 text-sm font-bold rounded-lg transition-all flex items-center justify-center gap-2 cursor-pointer ${authMode === 'password'
                            ? 'bg-brand-primary text-brand-contrast shadow-neon-brand'
                            : 'text-cosmic-light hover:text-surface-light'}`, children: [_jsx(Lock, { size: 16 }), " Com Senha"] }), _jsxs("button", { type: "button", onClick: () => setAuthMode('magic'), className: `flex-1 py-2.5 text-sm font-bold rounded-lg transition-all flex items-center justify-center gap-2 cursor-pointer ${authMode === 'magic'
                            ? 'bg-brand-primary text-brand-contrast shadow-neon-brand'
                            : 'text-cosmic-light hover:text-surface-light'}`, children: [_jsx(Zap, { size: 16 }), " Link M\u00E1gico"] })] })), authMode === 'magic' && magicSent ? (_jsxs("div", { className: "text-center space-y-4 py-2", children: [_jsx("div", { className: "w-14 h-14 mx-auto rounded-2xl bg-brand-primary/15 border border-brand-primary/30 flex items-center justify-center text-brand-primary", children: _jsx(CheckCircle2, { size: 28 }) }), _jsx("h2", { className: "text-lg font-bold text-surface-light", children: texts.magicLinkSentTitle || 'Verifique seu e-mail' }), _jsx("p", { className: "text-sm text-cosmic-light leading-relaxed", children: texts.magicLinkSentMessage || (_jsxs(_Fragment, { children: ["Enviamos um link de acesso instant\u00E2neo para", ' ', _jsx("strong", { className: "text-surface-light", children: email }), ". Clique no link para entrar automaticamente."] })) }), _jsxs("div", { className: "pt-2 flex flex-col gap-2", children: [_jsx("button", { type: "button", disabled: cooldown > 0 || loading, onClick: handleSubmit, className: "w-full py-3 rounded-xl bg-brand-primary/15 text-brand-primary border border-brand-primary/30 font-bold text-sm hover:bg-brand-primary hover:text-brand-contrast disabled:opacity-50 transition-all cursor-pointer", children: cooldown > 0 ? `Reenviar em ${cooldown}s` : 'Reenviar Link Mágico' }), _jsx("button", { type: "button", onClick: () => setMagicSent(false), className: "text-xs text-cosmic-light hover:text-surface-light py-1.5 transition-colors cursor-pointer", children: "Usar outro e-mail" })] })] })) : (_jsxs("form", { onSubmit: handleSubmit, className: "space-y-5", children: [_jsxs("div", { children: [_jsx("label", { className: "block text-sm font-bold text-cosmic-light mb-1.5", children: texts.emailLabel || 'E-mail' }), _jsxs("div", { className: "relative group", children: [_jsx("div", { className: "absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none", children: _jsx(Mail, { className: "text-cosmic-light group-focus-within:text-brand-primary transition-colors", size: 18 }) }), _jsx("input", { type: "email", required: true, autoComplete: "email", value: email, onChange: (e) => setEmail(e.target.value), placeholder: texts.emailPlaceholder || 'seu@email.com', className: "w-full bg-cosmic-void/80 border border-cosmic-light/20 rounded-xl py-3.5 pl-11 pr-4 text-surface-light placeholder-cosmic-light/40 focus:border-brand-primary transition-all outline-none" })] })] }), authMode === 'password' && (_jsxs("div", { children: [_jsxs("div", { className: "flex justify-between items-center mb-1.5", children: [_jsx("label", { className: "block text-sm font-bold text-cosmic-light", children: texts.passwordLabel || 'Senha' }), onForgotPasswordClick && (_jsx("button", { type: "button", onClick: onForgotPasswordClick, className: "text-xs text-brand-primary hover:underline transition-colors cursor-pointer", children: texts.forgotPasswordLink || 'Esqueceu a senha?' }))] }), _jsxs("div", { className: "relative group", children: [_jsx("div", { className: "absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none", children: _jsx(Lock, { className: "text-cosmic-light group-focus-within:text-brand-primary transition-colors", size: 18 }) }), _jsx("input", { type: showPassword ? 'text' : 'password', required: true, autoComplete: "current-password", value: password, onChange: (e) => setPassword(e.target.value), placeholder: texts.passwordPlaceholder || 'Sua senha', className: "w-full bg-cosmic-void/80 border border-cosmic-light/20 rounded-xl py-3.5 pl-11 pr-12 text-surface-light placeholder-cosmic-light/40 focus:border-brand-primary transition-all outline-none" }), _jsx("button", { type: "button", onClick: () => setShowPassword((v) => !v), className: "absolute inset-y-0 right-0 pr-4 flex items-center text-cosmic-light hover:text-brand-primary transition-colors cursor-pointer", title: showPassword ? 'Ocultar senha' : 'Exibir senha', children: showPassword ? _jsx(EyeOff, { size: 18 }) : _jsx(Eye, { size: 18 }) })] })] })), _jsx("button", { type: "submit", disabled: loading || (authMode === 'magic' && cooldown > 0), className: "mt-2 w-full font-bold py-3.5 rounded-xl bg-brand-primary text-brand-contrast shadow-neon-brand hover:opacity-90 disabled:opacity-60 flex items-center justify-center gap-2 transition-all active:scale-[0.99] cursor-pointer", children: loading ? (_jsx(Loader2, { className: "animate-spin", size: 20 })) : authMode === 'magic' ? (_jsxs(_Fragment, { children: [texts.submitMagicLabel || 'Enviar Link Mágico', " ", _jsx(Zap, { size: 18 })] })) : (_jsxs(_Fragment, { children: [texts.submitPasswordLabel || 'Entrar', " ", _jsx(ArrowRight, { size: 18 })] })) })] }))] }));
}
//# sourceMappingURL=LoginPage.js.map