import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useEffect, useState } from 'react';
import { Lock, Eye, EyeOff, Loader2, CheckCircle2, AlertTriangle, KeyRound } from 'lucide-react';
import { AuthLayout } from '../components/AuthLayout.js';
import { translateAuthError } from '../utils/authErrors.js';
export function ResetPasswordPage({ supabase, branding, minLength = 6, onSuccess, onRequestNewLink, onNotify, }) {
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
                const { data: { session }, } = await supabase.auth.getSession();
                if (mounted) {
                    setHasValidSession(!!session);
                    setCheckingSession(false);
                }
            }
            catch {
                if (mounted) {
                    setHasValidSession(false);
                    setCheckingSession(false);
                }
            }
        };
        verify();
        const { data: { subscription }, } = supabase.auth.onAuthStateChange((event, session) => {
            if (!mounted)
                return;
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
    const handleSubmit = async (e) => {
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
            if (error)
                throw error;
            setDone(true);
            onNotify?.(texts.resetSuccessMessage || 'Senha redefinida com sucesso!', 'success');
            setTimeout(() => {
                onSuccess?.();
            }, 1200);
        }
        catch (error) {
            onNotify?.(translateAuthError(error, 'Não foi possível redefinir a senha.'), 'error');
        }
        finally {
            setLoading(false);
        }
    };
    return (_jsx(AuthLayout, { branding: branding, subtitle: _jsxs(_Fragment, { children: [_jsx(KeyRound, { size: 14 }), " ", texts.resetTitle || 'Redefinir Senha'] }), children: checkingSession ? (_jsxs("div", { className: "py-8 flex flex-col items-center justify-center gap-3 text-cosmic-light", children: [_jsx(Loader2, { className: "w-7 h-7 animate-spin text-brand-primary" }), _jsx("span", { className: "text-sm", children: "Validando link de recupera\u00E7\u00E3o..." })] })) : done ? (_jsxs("div", { className: "text-center space-y-4 py-2", children: [_jsx("div", { className: "w-14 h-14 mx-auto rounded-2xl bg-brand-primary/15 border border-brand-primary/30 flex items-center justify-center text-brand-primary", children: _jsx(CheckCircle2, { size: 28 }) }), _jsx("h2", { className: "text-lg font-bold text-surface-light", children: "Senha atualizada!" }), _jsx("p", { className: "text-sm text-cosmic-light", children: "Sua nova senha foi salva. Redirecionando..." })] })) : !hasValidSession ? (_jsxs("div", { className: "text-center space-y-4 py-2", children: [_jsx("div", { className: "w-14 h-14 mx-auto rounded-2xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400", children: _jsx(AlertTriangle, { size: 28 }) }), _jsx("h2", { className: "text-lg font-bold text-surface-light", children: "Link inv\u00E1lido ou expirado" }), _jsx("p", { className: "text-sm text-cosmic-light leading-relaxed", children: "Este link de recupera\u00E7\u00E3o j\u00E1 foi utilizado ou expirou. Solicite um novo link para redefinir sua senha." }), onRequestNewLink && (_jsx("button", { type: "button", onClick: onRequestNewLink, className: "w-full py-3 rounded-xl bg-brand-primary text-brand-contrast font-bold shadow-neon-brand hover:opacity-90 transition-all cursor-pointer", children: "Solicitar novo link" }))] })) : (_jsxs("form", { onSubmit: handleSubmit, className: "space-y-5", children: [_jsx("p", { className: "text-sm text-cosmic-light leading-relaxed", children: texts.resetSubtitle || 'Crie uma nova senha forte para acessar sua conta.' }), _jsxs("div", { children: [_jsx("label", { className: "block text-sm font-bold text-cosmic-light mb-1.5", children: "Nova Senha" }), _jsxs("div", { className: "relative group", children: [_jsx("div", { className: "absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none", children: _jsx(Lock, { className: "text-cosmic-light group-focus-within:text-brand-primary transition-colors", size: 18 }) }), _jsx("input", { type: showPassword ? 'text' : 'password', required: true, minLength: minLength, value: password, onChange: (e) => setPassword(e.target.value), placeholder: `Mínimo ${minLength} caracteres`, className: "w-full bg-cosmic-void/80 border border-cosmic-light/20 rounded-xl py-3.5 pl-11 pr-12 text-surface-light placeholder-cosmic-light/40 focus:border-brand-primary transition-all outline-none" }), _jsx("button", { type: "button", onClick: () => setShowPassword((v) => !v), className: "absolute inset-y-0 right-0 pr-4 flex items-center text-cosmic-light hover:text-brand-primary transition-colors cursor-pointer", children: showPassword ? _jsx(EyeOff, { size: 18 }) : _jsx(Eye, { size: 18 }) })] })] }), _jsxs("div", { children: [_jsx("label", { className: "block text-sm font-bold text-cosmic-light mb-1.5", children: "Confirmar Nova Senha" }), _jsxs("div", { className: "relative group", children: [_jsx("div", { className: "absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none", children: _jsx(Lock, { className: "text-cosmic-light group-focus-within:text-brand-primary transition-colors", size: 18 }) }), _jsx("input", { type: showPassword ? 'text' : 'password', required: true, minLength: minLength, value: confirmPassword, onChange: (e) => setConfirmPassword(e.target.value), placeholder: "Repita a nova senha", className: "w-full bg-cosmic-void/80 border border-cosmic-light/20 rounded-xl py-3.5 pl-11 pr-4 text-surface-light placeholder-cosmic-light/40 focus:border-brand-primary transition-all outline-none" })] })] }), _jsx("button", { type: "submit", disabled: loading, className: "w-full font-bold py-3.5 rounded-xl bg-brand-primary text-brand-contrast shadow-neon-brand hover:opacity-90 disabled:opacity-60 flex items-center justify-center gap-2 transition-all cursor-pointer", children: loading ? (_jsx(Loader2, { className: "animate-spin", size: 20 })) : (texts.resetSubmitLabel || 'Salvar Nova Senha') })] })) }));
}
//# sourceMappingURL=ResetPasswordPage.js.map