import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
// src/ui/SearchInput.tsx
import { forwardRef } from 'react';
import { Search, X, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { twMerge } from 'tailwind-merge';
export const SearchInput = forwardRef(({ value, onChange, isLoading, loading, placeholder = 'Buscar...', selectOnFocus = true, className, onFocus, ...props }, ref) => {
    const isSearching = Boolean(isLoading || loading);
    return (_jsxs("div", { className: twMerge('relative w-full group', className), children: [_jsx("div", { className: "absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none", children: isSearching ? (_jsx(Loader2, { className: "w-5 h-5 text-[var(--color-brand-primary,#3BAA51)] animate-spin" })) : (_jsx(Search, { className: "w-5 h-5 text-[var(--color-cosmic-light,#8EAEBD)]/60 group-focus-within:text-[var(--color-brand-primary,#3BAA51)] transition-colors" })) }), _jsx("input", { ref: ref, type: "text", value: value, onChange: (e) => onChange(e.target.value), onFocus: (e) => {
                    if (selectOnFocus)
                        e.target.select();
                    onFocus?.(e);
                }, placeholder: placeholder, className: "w-full bg-[var(--color-cosmic-void,#040F1A)]/70 border border-[var(--color-cosmic-light,#3BBDD9)]/20 rounded-xl py-2.5 pl-11 pr-11 text-[var(--color-surface-light,#F0F9FF)] placeholder-[var(--color-cosmic-light,#8EAEBD)]/50 focus:border-[var(--color-brand-primary,#3BAA51)] focus:ring-1 focus:ring-[var(--color-brand-primary,#3BAA51)] outline-none transition-all text-sm", ...props }), _jsx(AnimatePresence, { children: value && value.length > 0 && (_jsx(motion.button, { initial: { opacity: 0, scale: 0.8 }, animate: { opacity: 1, scale: 1 }, exit: { opacity: 0, scale: 0.8 }, type: "button", onClick: () => onChange(''), className: "absolute inset-y-0 right-0 pr-3.5 flex items-center text-[var(--color-cosmic-light,#8EAEBD)]/70 hover:text-red-400 transition-colors cursor-pointer", title: "Limpar busca", children: _jsx(X, { className: "w-4 h-4" }) })) })] }));
});
SearchInput.displayName = 'SearchInput';
export default SearchInput;
//# sourceMappingURL=SearchInput.js.map