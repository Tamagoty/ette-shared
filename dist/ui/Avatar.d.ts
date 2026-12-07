import React from 'react';
export type AvatarSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';
export type AvatarVariant = 'tripulante' | 'comandante' | 'dependente' | 'inativo' | 'bloqueado' | 'default';
export interface AvatarProps {
    src?: string | null;
    url?: string | null;
    fallback?: string;
    name?: string;
    size?: AvatarSize;
    className?: string;
    glow?: boolean;
    variant?: AvatarVariant | string;
    editable?: boolean;
    isCompressing?: boolean;
    onImageChange?: (file: File) => void;
    onImageRemove?: () => void;
}
export declare const Avatar: React.FC<AvatarProps>;
export default Avatar;
//# sourceMappingURL=Avatar.d.ts.map