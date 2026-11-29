import React from 'react';
import { type LucideIcon } from 'lucide-react';
export type ConfirmModalVariant = 'danger' | 'warning' | 'info' | 'success';
export interface ConfirmModalProps {
    isOpen: boolean;
    onClose: () => void;
    onConfirm: () => void | Promise<void>;
    title: string;
    message: React.ReactNode;
    confirmText?: string;
    cancelText?: string;
    actionLabel?: string;
    cancelLabel?: string;
    variant?: ConfirmModalVariant;
    actionVariant?: ConfirmModalVariant;
    isLoading?: boolean;
    icon?: LucideIcon | React.ComponentType<{
        className?: string;
    }>;
}
export declare const ConfirmModal: React.FC<ConfirmModalProps>;
export default ConfirmModal;
//# sourceMappingURL=ConfirmModal.d.ts.map