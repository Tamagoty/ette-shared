import type { ReactNode } from 'react';
import type { AuthBranding } from '../types.js';

export interface AuthLayoutProps {
  branding: AuthBranding;
  subtitle?: ReactNode;
  mascotSlot?: ReactNode;
  children: ReactNode;
  className?: string;
}

export function AuthLayout({
  branding,
  subtitle,
  mascotSlot,
  children,
  className = '',
}: AuthLayoutProps) {
  return (
    <div
      className={`min-h-screen bg-cosmic-void flex flex-col justify-center items-center p-4 relative overflow-hidden ${className}`}
    >
      {/* Nebulosas de fundo usando tokens semânticos */}
      <div
        aria-hidden="true"
        className="absolute top-[-15%] left-[-10%] w-[460px] h-[460px] bg-brand-primary/10 rounded-full blur-[120px] pointer-events-none"
      />
      <div
        aria-hidden="true"
        className="absolute bottom-[-10%] right-[-10%] w-[380px] h-[380px] bg-cosmic-light/10 rounded-full blur-[100px] pointer-events-none"
      />

      <div className="w-full max-w-md z-10">
        <div className="flex flex-col items-center mb-6">
          {mascotSlot}

          {branding.logo ? (
            <div className={mascotSlot ? 'mt-5' : ''}>{branding.logo}</div>
          ) : branding.logoUrl ? (
            <img
              src={branding.logoUrl}
              alt={branding.logoAlt || branding.appName}
              className={`${mascotSlot ? 'mt-5' : ''} h-14 object-contain drop-shadow-[0_0_15px_rgba(59,170,81,0.35)] transition-transform hover:scale-105`}
            />
          ) : (
            <h1 className={`${mascotSlot ? 'mt-4' : ''} text-2xl font-bold text-surface-light tracking-tight`}>
              {branding.appName}
            </h1>
          )}

          {subtitle && (
            <div className="text-cosmic-light mt-3 text-sm font-medium tracking-wide flex items-center gap-1.5 text-center">
              {subtitle}
            </div>
          )}
        </div>

        <div className="bg-surface-dark/70 backdrop-blur-xl border border-cosmic-light/15 rounded-3xl p-6 sm:p-8 shadow-2xl">
          {children}
        </div>

        <p className="mt-8 text-center text-xs text-cosmic-light/50 leading-relaxed">
          {branding.texts?.footerText ?? (
            <>
              &copy; {new Date().getFullYear()} {branding.appName}
            </>
          )}
        </p>
      </div>
    </div>
  );
}
