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
export interface ConfirmOptions {
    title: string;
    message: React.ReactNode;
    actionLabel?: string;
    cancelLabel?: string;
    actionVariant?: ConfirmModalVariant;
    icon?: LucideIcon | React.ComponentType<{
        size?: number;
        className?: string;
    }>;
    onConfirm: () => void | Promise<void>;
}
export declare function useConfirmModal(): {
    confirmModalProps: {
        onClose: () => void;
        isOpen: boolean;
        title: string;
        message: React.ReactNode;
        actionLabel: string;
        cancelLabel: string;
        actionVariant: ConfirmModalVariant;
        icon: any;
        onConfirm: () => void | Promise<void>;
    };
    confirm: (options: ConfirmOptions) => void;
    close: () => void;
};
export default ConfirmModal;
//# sourceMappingURL=ConfirmModal.d.ts.map