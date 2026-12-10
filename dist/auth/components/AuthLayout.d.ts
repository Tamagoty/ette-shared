import type { ReactNode } from 'react';
import type { AuthBranding } from '../types.js';
export interface AuthLayoutProps {
    branding: AuthBranding;
    subtitle?: ReactNode;
    mascotSlot?: ReactNode;
    children: ReactNode;
    className?: string;
}
export declare function AuthLayout({ branding, subtitle, mascotSlot, children, className, }: AuthLayoutProps): import("react").JSX.Element;
//# sourceMappingURL=AuthLayout.d.ts.map