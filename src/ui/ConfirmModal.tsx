// src/ui/ConfirmModal.tsx
import React, { useEffect, useState, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertTriangle, CheckCircle2, Info, AlertOctagon, type LucideIcon } from 'lucide-react';
import { clsx } from 'clsx';
import Button from './Button.js';

export type ConfirmModalVariant = 'danger' | 'warning' | 'info' | 'success';

export interface ConfirmModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void | Promise<void>;
  title: string;
  message: React.ReactNode;
  confirmText?: string;
  cancelText?: string;
  actionLabel?: string; // Alias para compatibilidade
  cancelLabel?: string; // Alias para compatibilidade
  variant?: ConfirmModalVariant;
  actionVariant?: ConfirmModalVariant; // Alias
  isLoading?: boolean;
  icon?: LucideIcon | React.ComponentType<{ className?: string }>;
}

export const ConfirmModal: React.FC<ConfirmModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  confirmText,
  cancelText,
  actionLabel = 'Confirmar',
  cancelLabel = 'Cancelar',
  variant,
  actionVariant = 'danger',
  isLoading = false,
  icon: CustomIcon,
}) => {
  const [internalLoading, setInternalLoading] = useState(false);
  const activeVariant = variant || actionVariant;
  const labelConfirm = confirmText || actionLabel;
  const labelCancel = cancelText || cancelLabel;
  const isBusy = isLoading || internalLoading;

  // Fechamento no ESC
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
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
    } finally {
      setInternalLoading(false);
    }
  };

  const variantStyles: Record<
    ConfirmModalVariant,
    { badge: string; icon: LucideIcon }
  > = {
    danger: {
      badge: 'bg-red-500/10 text-red-400 border-red-500/30 shadow-[0_0_15px_rgba(239,68,68,0.2)]',
      icon: AlertOctagon,
    },
    warning: {
      badge:
        'bg-yellow-500/10 text-yellow-400 border-yellow-500/30 shadow-[0_0_15px_rgba(234,179,8,0.2)]',
      icon: AlertTriangle,
    },
    info: {
      badge:
        'bg-[var(--color-brand-primary,#3BAA51)]/10 text-[var(--color-brand-primary,#3BAA51)] border-[var(--color-brand-primary,#3BAA51)]/30',
      icon: Info,
    },
    success: {
      badge:
        'bg-emerald-500/10 text-emerald-400 border-emerald-500/30 shadow-[0_0_15px_rgba(16,185,129,0.2)]',
      icon: CheckCircle2,
    },
  };

  const currentVariant = variantStyles[activeVariant] || variantStyles.danger;
  const IconToRender = CustomIcon || currentVariant.icon;

  const modalContent = (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[99999] flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={isBusy ? undefined : onClose}
            className="absolute inset-0 bg-[var(--color-cosmic-void,#040F1A)]/80 backdrop-blur-sm"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 15 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 15 }}
            className="relative w-full max-w-sm bg-[var(--color-surface-dark,#071A2B)] border border-[var(--color-cosmic-light,#3BBDD9)]/20 rounded-3xl shadow-2xl overflow-hidden p-6 text-center"
          >
            <div className="flex flex-col items-center">
              <div
                className={clsx(
                  'p-4 rounded-full border mb-4 flex items-center justify-center',
                  currentVariant.badge
                )}
              >
                <IconToRender className="w-8 h-8" />
              </div>

              <h3 className="text-xl font-bold text-[var(--color-surface-light,#F0F9FF)] mb-2">
                {title}
              </h3>

              <div className="text-sm text-[var(--color-cosmic-light,#8EAEBD)] mb-6">
                {message}
              </div>

              <div className="grid grid-cols-2 gap-3 w-full">
                <Button
                  variant="outline"
                  onClick={onClose}
                  disabled={isBusy}
                  className="w-full"
                >
                  {labelCancel}
                </Button>
                <Button
                  variant={activeVariant === 'danger' ? 'danger' : 'primary'}
                  onClick={handleConfirm}
                  isLoading={isBusy}
                  className="w-full"
                >
                  {labelConfirm}
                </Button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );

  if (typeof document !== 'undefined') {
    return createPortal(modalContent, document.body);
  }
  return modalContent;
};

export interface ConfirmOptions {
  title: string;
  message: React.ReactNode;
  actionLabel?: string;
  cancelLabel?: string;
  actionVariant?: ConfirmModalVariant;
  icon?: LucideIcon | React.ComponentType<{ size?: number; className?: string }>;
  onConfirm: () => void | Promise<void>;
}

export function useConfirmModal() {
  const [state, setState] = useState<{
    isOpen: boolean;
    title: string;
    message: React.ReactNode;
    actionLabel: string;
    cancelLabel: string;
    actionVariant: ConfirmModalVariant;
    icon: any;
    onConfirm: () => void | Promise<void>;
  }>({
    isOpen: false,
    title: '',
    message: '',
    actionLabel: 'Confirmar',
    cancelLabel: 'Cancelar',
    actionVariant: 'info',
    icon: null,
    onConfirm: () => {},
  });

  const confirm = useCallback((options: ConfirmOptions) => {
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
