import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
// src/ui/ConfirmModal.tsx
import { useEffect, useState, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertTriangle, CheckCircle2, Info, AlertOctagon } from 'lucide-react';
import { clsx } from 'clsx';
import Button from './Button.js';
export const ConfirmModal = ({ isOpen, onClose, onConfirm, title, message, confirmText, cancelText, actionLabel = 'Confirmar', cancelLabel = 'Cancelar', variant, actionVariant = 'danger', isLoading = false, icon: CustomIcon, }) => {
    const [internalLoading, setInternalLoading] = useState(false);
    const activeVariant = variant || actionVariant;
    const labelConfirm = confirmText || actionLabel;
    const labelCancel = cancelText || cancelLabel;
    const isBusy = isLoading || internalLoading;
    // Fechamento no ESC
    useEffect(() => {
        if (!isOpen)
            return;
        const handleKeyDown = (e) => {
            if (e.key === 'Escape' && !isBusy) {
                e.preventDefault();
                onClose();
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [isOpen, isBusy, onClose]);
    const handleConfirm = async () => {
        try {
            setInternalLoading(true);
            await onConfirm();
        }
        finally {
            setInternalLoading(false);
        }
    };
    const variantStyles = {
        danger: {
            badge: 'bg-red-500/10 text-red-400 border-red-500/30 shadow-[0_0_15px_rgba(239,68,68,0.2)]',
            icon: AlertOctagon,
        },
        warning: {
            badge: 'bg-yellow-500/10 text-yellow-400 border-yellow-500/30 shadow-[0_0_15px_rgba(234,179,8,0.2)]',
            icon: AlertTriangle,
        },
        info: {
            badge: 'bg-[var(--color-brand-primary,#3BAA51)]/10 text-[var(--color-brand-primary,#3BAA51)] border-[var(--color-brand-primary,#3BAA51)]/30',
            icon: Info,
        },
        success: {
            badge: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30 shadow-[0_0_15px_rgba(16,185,129,0.2)]',
            icon: CheckCircle2,
        },
    };
    const currentVariant = variantStyles[activeVariant] || variantStyles.danger;
    const IconToRender = CustomIcon || currentVariant.icon;
    const modalContent = (_jsx(AnimatePresence, { children: isOpen && (_jsxs("div", { className: "fixed inset-0 z-[99999] flex items-center justify-center p-4", children: [_jsx(motion.div, { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 }, onClick: isBusy ? undefined : onClose, className: "absolute inset-0 bg-[var(--color-cosmic-void,#040F1A)]/80 backdrop-blur-sm" }), _jsx(motion.div, { initial: { opacity: 0, scale: 0.95, y: 15 }, animate: { opacity: 1, scale: 1, y: 0 }, exit: { opacity: 0, scale: 0.95, y: 15 }, className: "relative w-full max-w-sm bg-[var(--color-surface-dark,#071A2B)] border border-[var(--color-cosmic-light,#3BBDD9)]/20 rounded-3xl shadow-2xl overflow-hidden p-6 text-center", children: _jsxs("div", { className: "flex flex-col items-center", children: [_jsx("div", { className: clsx('p-4 rounded-full border mb-4 flex items-center justify-center', currentVariant.badge), children: _jsx(IconToRender, { className: "w-8 h-8" }) }), _jsx("h3", { className: "text-xl font-bold text-[var(--color-surface-light,#F0F9FF)] mb-2", children: title }), _jsx("div", { className: "text-sm text-[var(--color-cosmic-light,#8EAEBD)] mb-6", children: message }), _jsxs("div", { className: "grid grid-cols-2 gap-3 w-full", children: [_jsx(Button, { variant: "outline", onClick: onClose, disabled: isBusy, className: "w-full", children: labelCancel }), _jsx(Button, { variant: activeVariant === 'danger' ? 'danger' : 'primary', onClick: handleConfirm, isLoading: isBusy, className: "w-full", children: labelConfirm })] })] }) })] })) }));
    if (typeof document !== 'undefined') {
        return createPortal(modalContent, document.body);
    }
    return modalContent;
};
export function useConfirmModal() {
    const [state, setState] = useState({
        isOpen: false,
        title: '',
        message: '',
        actionLabel: 'Confirmar',
        cancelLabel: 'Cancelar',
        actionVariant: 'info',
        icon: null,
        onConfirm: () => { },
    });
    const confirm = useCallback((options) => {
        setState({
            isOpen: true,
            title: options.title,
            message: options.message,
            actionLabel: options.actionLabel || 'Confirmar',
            cancelLabel: options.cancelLabel || 'Cancelar',
            actionVariant: options.actionVariant || 'info',
            icon: options.icon || null,
            onConfirm: options.onConfirm,
        });
    }, []);
    const close = useCallback(() => {
        setState((prev) => ({ ...prev, isOpen: false }));
    }, []);
    return {
        confirmModalProps: {
            ...state,
            onClose: close,
        },
        confirm,
        close,
    };
}
export default ConfirmModal;
//# sourceMappingURL=ConfirmModal.js.map