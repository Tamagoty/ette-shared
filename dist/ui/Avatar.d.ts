import React from 'react';
export type AvatarSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';
export interface AvatarProps {
    src?: string | null;
    url?: string | null;
    fallback?: string;
    name?: string;
    size?: AvatarSize;
    className?: string;
    glow?: boolean;
    variant?: string;
}
export declare const Avatar: React.FC<AvatarProps>;
export default Avatar;
//# sourceMappingURL=Avatar.d.ts.map