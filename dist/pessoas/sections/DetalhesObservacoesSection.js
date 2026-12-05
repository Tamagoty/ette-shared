import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
// src/pessoas/sections/DetalhesObservacoesSection.tsx
import { useState, useEffect } from 'react';
import { StickyNote, ChevronUp } from 'lucide-react';
export const DetalhesObservacoesSection = ({ value, onChange, label = 'Detalhes e Anotações', buttonLabel = 'Adicionar detalhes / anotações', placeholder = 'Anotações livres sobre esta pessoa (preferências, referências, observações internas)...', maxLength = 1000, disabled = false, }) => {
    const [aberto, setAberto] = useState(Boolean(value?.trim()));
    // Se carregar uma pessoa que já possui observações, abre automaticamente
    useEffect(() => {
        if (value?.trim()) {
            setAberto(true);
        }
    }, [value]);
    if (!aberto) {
        return (_jsx("div", { className: "pt-1", children: _jsxs("button", { type: "button", disabled: disabled, onClick: () => setAberto(true), className: "inline-flex items-center gap-1.5 text-xs font-medium text-cosmic-light/70 hover:text-brand-primary bg-cosmic-void/30 hover:bg-brand-primary/10 border border-dashed border-cosmic-light/20 hover:border-brand-primary/40 px-3 py-1.5 rounded-xl transition-all disabled:opacity-50", children: [_jsx(StickyNote, { className: "w-3.5 h-3.5" }), _jsxs("span", { children: ["+ ", buttonLabel] })] }) }));
    }
    return (_jsxs("div", { className: "space-y-2 rounded-2xl border border-cosmic-light/15 bg-cosmic-void/30 p-3.5", children: [_jsxs("div", { className: "flex items-center justify-between", children: [_jsxs("label", { className: "text-xs font-bold uppercase tracking-wider text-cosmic-light flex items-center gap-1.5", children: [_jsx(StickyNote, { className: "w-3.5 h-3.5 text-brand-primary" }), label] }), !value?.trim() && (_jsxs("button", { type: "button", onClick: () => setAberto(false), className: "text-[11px] text-cosmic-light/60 hover:text-surface-light flex items-center gap-1 transition-colors", children: ["Ocultar ", _jsx(ChevronUp, { className: "w-3.5 h-3.5" })] }))] }), _jsx("textarea", { value: value, disabled: disabled, maxLength: maxLength, rows: 3, onChange: (e) => onChange(e.target.value), placeholder: placeholder, className: "w-full bg-surface-dark/70 border border-cosmic-light/20 rounded-xl px-3.5 py-2.5 text-sm text-surface-light focus:outline-none focus:border-brand-primary resize-y min-h-[80px] transition-all" }), _jsx("div", { className: "flex justify-end", children: _jsxs("span", { className: "text-[10px] font-mono text-cosmic-light/50", children: [value.length, "/", maxLength] }) })] }));
};
export default DetalhesObservacoesSection;
//# sourceMappingURL=DetalhesObservacoesSection.js.map