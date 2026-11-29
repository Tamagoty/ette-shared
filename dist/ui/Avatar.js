import { jsx as _jsx } from "react/jsx-runtime";
// src/ui/Avatar.tsx
import { useState, useEffect } from 'react';
import { twMerge } from 'tailwind-merge';
export const Avatar = ({ src, url, fallback = 'Avatar', name, size = 'md', className, glow = false, }) => {
    const imageSrc = src || url;
    const [hasError, setHasError] = useState(false);
    useEffect(() => {
        setHasError(false);
    }, [imageSrc]);
    const sizes = {
        xs: { box: 'w-6 h-6', text: 'text-[10px]' },
        sm: { box: 'w-8 h-8 sm:w-9 sm:h-9', text: 'text-xs' },
        md: { box: 'w-10 h-10 sm:w-12 sm:h-12', text: 'text-sm' },
        lg: { box: 'w-16 h-16 sm:w-20 sm:h-20', text: 'text-xl' },
        xl: { box: 'w-24 h-24 sm:w-28 sm:h-28', text: 'text-3xl' },
    };
    // Extrai iniciais de forma limpa (ex: "Ettê Silva" -> "ES")
    const getInitials = (text) => {
        if (!text)
            return '?';
        const words = text.trim().split(/\s+/);
        if (words.length === 1)
            return words[0].slice(0, 2).toUpperCase();
        return (words[0][0] + words[words.length - 1][0]).toUpperCase();
    };
    const initials = getInitials(name || fallback);
    const showImage = Boolean(imageSrc && !hasError);
    const baseStyles = 'relative flex items-center justify-center rounded-full overflow-hidden shrink-0 select-none font-bold border border-[var(--color-brand-primary,#3BAA51)]/30 bg-[var(--color-surface-dark,#094559)] text-[var(--color-surface-light,#F0F9FF)]';
    const glowStyle = glow
        ? 'shadow-[var(--shadow-neon-brand,0_0_15px_rgba(59,170,81,0.3))]'
        : '';
    return (_jsx("div", { className: twMerge(baseStyles, sizes[size].box, sizes[size].text, glowStyle, className), title: name || fallback, children: showImage ? (_jsx("img", { src: imageSrc || undefined, alt: name || fallback, loading: "lazy", decoding: "async", className: "w-full h-full object-cover", onError: () => setHasError(true) })) : (_jsx("div", { className: "w-full h-full flex items-center justify-center bg-gradient-to-br from-[var(--color-surface-dark,#071A2B)] to-[var(--color-cosmic-void,#040F1A)] text-[var(--color-brand-primary,#3BAA51)]", children: initials })) }));
};
export default Avatar;
//# sourceMappingURL=Avatar.js.map