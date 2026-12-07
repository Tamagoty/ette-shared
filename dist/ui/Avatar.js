import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
// src/ui/Avatar.tsx
import { useState, useEffect, useRef } from 'react';
import { Camera, Loader2, Trash2 } from 'lucide-react';
import { clsx } from 'clsx';
const THEME_STYLES = {
    default: {
        glow: 'bg-[var(--color-brand-primary,#3BAA51)]/40 group-hover:bg-[var(--color-brand-primary,#3BAA51)]/70',
        border: 'border-[var(--color-brand-primary,#3BAA51)]/50',
        bg: 'bg-gradient-to-br from-[var(--color-brand-primary,#3BAA51)] to-[var(--color-cosmic-light,#3BBDD9)]',
        text: 'text-[var(--color-brand-primary,#3BAA51)]',
    },
    tripulante: {
        glow: 'bg-[var(--color-brand-primary,#3BAA51)]/40 group-hover:bg-[var(--color-brand-primary,#3BAA51)]/70',
        border: 'border-[var(--color-brand-primary,#3BAA51)]/50',
        bg: 'bg-gradient-to-br from-[var(--color-brand-primary,#3BAA51)] to-[var(--color-cosmic-light,#3BBDD9)]',
        text: 'text-[var(--color-brand-primary,#3BAA51)]',
    },
    comandante: {
        glow: 'bg-purple-500/50 group-hover:bg-pink-500/70',
        border: 'border-purple-400/60',
        bg: 'bg-gradient-to-br from-purple-500 to-pink-500',
        text: 'text-purple-400',
    },
    dependente: {
        glow: 'bg-[var(--color-cosmic-light,#3BBDD9)]/40 group-hover:bg-[var(--color-cosmic-light,#3BBDD9)]/70',
        border: 'border-[var(--color-cosmic-light,#3BBDD9)]/50',
        bg: 'bg-gradient-to-br from-[var(--color-cosmic-light,#3BBDD9)] to-[var(--color-cosmic-blue,#073B4C)]',
        text: 'text-[var(--color-cosmic-light,#3BBDD9)]',
    },
    inativo: {
        glow: 'bg-red-500/45 group-hover:bg-red-500/70',
        border: 'border-transparent',
        bg: 'bg-gradient-to-br from-red-400 to-red-600',
        text: 'text-red-400',
    },
    bloqueado: {
        glow: 'bg-orange-500/50 group-hover:bg-orange-400/75',
        border: 'border-transparent',
        bg: 'bg-gradient-to-br from-orange-400 to-amber-600',
        text: 'text-orange-400',
    },
};
export const Avatar = ({ src, url, fallback = '?', name, size = 'md', className, glow = true, variant = 'tripulante', editable = false, isCompressing = false, onImageChange, onImageRemove, }) => {
    const imageSrc = src || url;
    const fileInputRef = useRef(null);
    const [hasError, setHasError] = useState(false);
    useEffect(() => {
        setHasError(false);
    }, [imageSrc]);
    const sizes = {
        xs: { box: 'w-6 h-6', text: 'text-[10px]' },
        sm: { box: 'w-10 h-10', text: 'text-base' },
        md: { box: 'w-16 h-16', text: 'text-xl' },
        lg: { box: 'w-24 h-24 sm:w-28 sm:h-28', text: 'text-4xl' },
        xl: { box: 'w-32 h-32 sm:w-40 sm:h-40', text: 'text-5xl' },
    };
    const getInitials = (text) => {
        if (!text)
            return '?';
        const trimmed = text.trim();
        if (!trimmed)
            return '?';
        const words = trimmed.split(/\s+/);
        if (words.length === 1)
            return words[0].charAt(0).toUpperCase();
        return (words[0][0] + words[words.length - 1][0]).toUpperCase();
    };
    const resolvedVariant = variant && variant in THEME_STYLES ? variant : 'default';
    const theme = THEME_STYLES[resolvedVariant];
    const label = name || fallback || 'Avatar';
    const initials = getInitials(name || fallback);
    const showImage = Boolean(imageSrc && !hasError);
    const handleFileChange = (e) => {
        if (e.target.files && e.target.files[0] && onImageChange) {
            onImageChange(e.target.files[0]);
        }
    };
    return (_jsxs("div", { className: clsx('relative group shrink-0 inline-flex items-center justify-center rounded-full', sizes[size].box, editable && !isCompressing && 'cursor-pointer', className), title: label, children: [glow && (_jsx("div", { className: clsx('absolute -inset-1 rounded-full blur-[6px] transition-all duration-500 pointer-events-none', theme.glow) })), _jsx("div", { className: clsx('w-full h-full rounded-full p-[2px] relative z-10 overflow-hidden flex items-center justify-center transition-all duration-300 shadow-inner select-none', theme.bg), children: _jsxs("div", { className: "w-full h-full rounded-full overflow-hidden bg-[var(--color-cosmic-void,#040F1A)] relative flex items-center justify-center", children: [showImage ? (_jsx("img", { src: imageSrc || undefined, alt: label, loading: "lazy", decoding: "async", onError: () => setHasError(true), className: "w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" })) : (_jsx("span", { className: clsx('font-heading uppercase font-bold tracking-wider', sizes[size].text, theme.text), children: initials })), isCompressing && (_jsx("div", { className: "absolute inset-0 bg-[var(--color-cosmic-void,#040F1A)]/80 backdrop-blur-sm flex items-center justify-center rounded-full z-10", children: _jsx(Loader2, { className: clsx('w-1/3 h-1/3 animate-spin', theme.text) }) }))] }) }), editable && !isCompressing && (_jsxs("label", { className: "absolute inset-0 z-20 rounded-full bg-[var(--color-cosmic-void,#040F1A)]/60 flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer backdrop-blur-sm border border-dashed border-white/40", children: [_jsx(Camera, { className: "w-1/3 h-1/3 text-white mb-1 drop-shadow-md" }), _jsx("span", { className: "text-[10px] sm:text-xs text-white font-bold drop-shadow-md", children: "Alterar" }), _jsx("input", { type: "file", accept: "image/*", className: "hidden", onChange: handleFileChange, ref: fileInputRef, disabled: isCompressing })] })), editable && showImage && onImageRemove && !isCompressing && (_jsx("button", { type: "button", onClick: (e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    if (fileInputRef.current)
                        fileInputRef.current.value = '';
                    onImageRemove();
                }, title: "Remover foto", className: "absolute -bottom-1 -right-1 z-30 p-1.5 rounded-full bg-red-500 hover:bg-red-600 text-white shadow-lg border-2 border-[var(--color-surface-dark,#094559)] transition-transform hover:scale-110", children: _jsx(Trash2, { className: "w-3.5 h-3.5" }) }))] }));
};
export default Avatar;
//# sourceMappingURL=Avatar.js.map