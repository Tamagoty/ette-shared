import { jsx as _jsx, Fragment as _Fragment, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useState } from 'react';
import { Loader2, CheckCircle2, AlertTriangle } from 'lucide-react';
import { AuthLayout } from '../components/AuthLayout.js';
import { translateAuthError } from '../utils/authErrors.js';
export function AuthCallbackPage({ supabase, branding, onComplete, onBackToLogin, }) {
    const [status, setStatus] = useState('loading');
    const [message, setMessage] = useState('Validando sua autenticação...');
    useEffect(() => {
        let mounted = true;
        const processCallback = async () => {
            try {
                const searchParams = new URLSearchParams(window.location.search);
                const hashParams = new URLSearchParams(window.location.hash.replace(/^#/, ''));
                const errorDesc = searchParams.get('error_description') || hashParams.get('error_description');
                if (errorDesc) {
                    throw new Error(errorDesc);
                }
                const type = searchParams.get('type') || hashParams.get('type');
                const code = searchParams.get('code');
                if (code) {
                    const { error } = await supabase.auth.exchangeCodeForSession(code);
                    if (error)
                        throw error;
                }
                const { data: { session }, } = await supabase.auth.getSession();
                if (!mounted)
                    return;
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
                }
                else {
                    setStatus('error');
                    setMessage('Não foi possível validar o link. Ele pode ter expirado ou já ter sido usado.');
                }
            }
            catch (err) {
                if (!mounted)
                    return;
                setStatus('error');
                setMessage(translateAuthError(err, 'Link inválido ou expirado. Tente solicitar um novo acesso.'));
            }
        };
        processCallback();
        return () => {
            mounted = false;
        };
    }, [supabase, onComplete]);
    return (_jsx(AuthLayout, { branding: branding, children: _jsxs("div", { className: "py-6 text-center space-y-4", children: [status === 'loading' && (_jsxs(_Fragment, { children: [_jsx(Loader2, { className: "w-10 h-10 mx-auto animate-spin text-brand-primary" }), _jsx("p", { className: "text-sm text-cosmic-light", children: message })] })), status === 'success' && (_jsxs(_Fragment, { children: [_jsx("div", { className: "w-14 h-14 mx-auto rounded-2xl bg-brand-primary/15 border border-brand-primary/30 flex items-center justify-center text-brand-primary", children: _jsx(CheckCircle2, { size: 28 }) }), _jsx("p", { className: "text-sm text-surface-light font-medium", children: message })] })), status === 'error' && (_jsxs(_Fragment, { children: [_jsx("div", { className: "w-14 h-14 mx-auto rounded-2xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400", children: _jsx(AlertTriangle, { size: 28 }) }), _jsx("h2", { className: "text-lg font-bold text-surface-light", children: "Falha na verifica\u00E7\u00E3o" }), _jsx("p", { className: "text-sm text-cosmic-light leading-relaxed", children: message }), _jsx("button", { type: "button", onClick: onBackToLogin, className: "w-full py-3 rounded-xl bg-brand-primary text-brand-contrast font-bold shadow-neon-brand hover:opacity-90 transition-all cursor-pointer", children: "Ir para o Login" })] }))] }) }));
}
//# sourceMappingURL=AuthCallbackPage.js.map