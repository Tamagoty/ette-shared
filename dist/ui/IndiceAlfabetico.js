import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
// src/ui/IndiceAlfabetico.tsx
import { useState, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';
import { clsx } from 'clsx';
const LETRAS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
/**
 * Régua alfabética vertical A–Z estilo agenda de smartphone.
 * Permite clique ou arraste contínuo (touch/mouse) com preview flutuante.
 */
export const IndiceAlfabetico = ({ letraAtiva, letrasDisponiveis, onSelecionarLetra, }) => {
    const [arrastando, setArrastando] = useState(false);
    const [letraPreview, setLetraPreview] = useState(null);
    const railRef = useRef(null);
    const temMapaDisponiveis = Array.isArray(letrasDisponiveis) && letrasDisponiveis.length > 0;
    const disponiveisSet = new Set(letrasDisponiveis || []);
    const detectarLetra = useCallback((clientX, clientY) => {
        const el = document.elementFromPoint(clientX, clientY);
        if (!el)
            return null;
        const target = el.closest('[data-letra]');
        return target?.dataset?.letra || null;
    }, []);
    const handlePointerDown = (e) => {
        const letra = detectarLetra(e.clientX, e.clientY);
        if (!letra)
            return;
        e.currentTarget.setPointerCapture(e.pointerId);
        setArrastando(true);
        setLetraPreview(letra);
    };
    const handlePointerMove = (e) => {
        if (!arrastando)
            return;
        const letra = detectarLetra(e.clientX, e.clientY);
        if (letra && letra !== letraPreview) {
            setLetraPreview(letra);
        }
    };
    const finalizarArraste = (e) => {
        if (!arrastando)
            return;
        if (e.currentTarget.hasPointerCapture(e.pointerId)) {
            e.currentTarget.releasePointerCapture(e.pointerId);
        }
        const escolhida = detectarLetra(e.clientX, e.clientY) || letraPreview;
        setArrastando(false);
        setLetraPreview(null);
        if (escolhida) {
            onSelecionarLetra(escolhida === letraAtiva ? null : escolhida);
        }
    };
    const cancelarArraste = () => {
        setArrastando(false);
        setLetraPreview(null);
    };
    const letraDestacada = arrastando ? letraPreview : letraAtiva;
    return (_jsxs(_Fragment, { children: [_jsx(AnimatePresence, { children: arrastando && letraPreview && (_jsx(motion.div, { initial: { opacity: 0, scale: 0.7, x: 10 }, animate: { opacity: 1, scale: 1, x: 0 }, exit: { opacity: 0, scale: 0.7, x: 10 }, transition: { duration: 0.12 }, className: "fixed right-14 sm:right-16 top-1/2 -translate-y-1/2 z-50 w-16 h-16 rounded-2xl bg-surface-dark/95 border border-brand-primary/50 shadow-[0_0_20px_rgba(0,0,0,0.4)] backdrop-blur-md flex items-center justify-center pointer-events-none", children: _jsx("span", { className: "text-3xl font-extrabold text-brand-primary", children: letraPreview }) })) }), _jsxs("nav", { "aria-label": "\u00CDndice alfab\u00E9tico", className: "fixed right-2 sm:right-4 top-1/2 -translate-y-1/2 z-30 flex flex-col items-center gap-0.5 select-none", children: [letraAtiva && (_jsx("button", { type: "button", onClick: () => onSelecionarLetra(null), title: "Limpar filtro de letra", "aria-label": "Limpar filtro de letra", className: "mb-1 w-5 h-5 rounded-full bg-brand-primary/20 hover:bg-brand-primary/35 text-brand-primary border border-brand-primary/40 flex items-center justify-center transition-colors cursor-pointer", children: _jsx(X, { size: 11 }) })), _jsx("div", { ref: railRef, onPointerDown: handlePointerDown, onPointerMove: handlePointerMove, onPointerUp: finalizarArraste, onPointerCancel: cancelarArraste, style: { touchAction: 'none' }, className: "flex flex-col items-center py-1 px-0.5 rounded-full bg-surface-dark/80 border border-cosmic-light/20 backdrop-blur-md shadow-lg", children: LETRAS.map((letra) => {
                            const isActive = letraDestacada === letra;
                            const temRegistros = !temMapaDisponiveis || disponiveisSet.has(letra);
                            return (_jsx("span", { "data-letra": letra, className: clsx('w-5 h-[16px] sm:h-[17px] flex items-center justify-center rounded-full text-[9px] font-bold transition-all cursor-pointer leading-none', isActive
                                    ? 'bg-brand-primary text-white scale-125 shadow-sm'
                                    : temRegistros
                                        ? 'text-cosmic-light/85 hover:text-brand-primary hover:bg-brand-primary/15'
                                        : 'text-cosmic-light/25'), children: letra }, letra));
                        }) })] })] }));
};
export default IndiceAlfabetico;
//# sourceMappingURL=IndiceAlfabetico.js.map