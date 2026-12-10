// src/ui/Button.tsx
import React, { forwardRef } from 'react';
import { motion, type HTMLMotionProps } from 'framer-motion';
import { Loader2 } from 'lucide-react';
import { clsx } from 'clsx';

export type ButtonVariant = 'primary' | 'brand' | 'secondary' | 'outline' | 'danger' | 'ghost';
export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps extends Omit<HTMLMotionProps<'button'>, 'children' | 'ref'> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  isLoading?: boolean;
  icon?: React.ReactNode;
  iconPosition?: 'left' | 'right';
  fullWidth?: boolean;
  children?: React.ReactNode;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      children,
      variant = 'primary',
      size = 'md',
      isLoading = false,
      icon,
      iconPosition = 'left',
      fullWidth = false,
      disabled = false,
      className,
      ...props
    },
    ref
  ) => {
    const baseStyles =
      'inline-flex items-center justify-center gap-2 font-bold rounded-xl transition-all whitespace-nowrap outline-none cursor-pointer select-none';

    // Variantes semânticas que respeitam as variáveis cósmicas e brand de cada app
    const variants: Record<ButtonVariant, string> = {
      primary:
        'bg-[var(--color-brand-primary,#3BAA51)] hover:brightness-110 text-[var(--color-brand-contrast,#ffffff)] shadow-[var(--shadow-neon-brand,0_0_15px_rgba(59,170,81,0.3))]',
      brand:
        'bg-[var(--color-brand-primary,#3BAA51)] hover:brightness-110 text-[var(--color-brand-contrast,#ffffff)] shadow-[var(--shadow-neon-brand,0_0_15px_rgba(59,170,81,0.3))]',
      secondary:
        'bg-[var(--color-surface-dark,#071A2B)]/90 hover:bg-[var(--color-surface-dark,#071A2B)] border border-[var(--color-brand-primary,#3BAA51)]/40 text-[var(--color-surface-light,#F0F9FF)] shadow-sm',
      outline:
        'border border-[var(--color-cosmic-light,#3BBDD9)]/20 text-[var(--color-cosmic-light,#3BBDD9)] hover:text-[var(--color-surface-light,#F0F9FF)] hover:bg-[var(--color-cosmic-light,#3BBDD9)]/10',
      danger:
        'bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/30 shadow-[0_0_15px_rgba(239,68,68,0.2)]',
      ghost:
        'text-[var(--color-cosmic-light,#8EAEBD)] hover:text-[var(--color-surface-light,#F0F9FF)] hover:bg-[var(--color-cosmic-light,#3BBDD9)]/10',
    };

    const sizes: Record<ButtonSize, string> = {
      sm: 'px-3 py-1.5 text-xs',
      md: 'px-5 py-2.5 text-sm',
      lg: 'px-7 py-3 text-base',
    };

    const isDisabled = disabled || isLoading;
    const isBrand = variant === 'primary' || variant === 'brand';
    const computedStyle = isBrand
      ? {
          backgroundColor: 'var(--color-brand-primary, #3BAA51)',
          color: 'var(--color-brand-contrast, #ffffff)',
          ...props.style,
        }
      : props.style;

    return (
      <motion.button
        ref={ref}
        whileHover={isDisabled ? undefined : { scale: 1.02 }}
        whileTap={isDisabled ? undefined : { scale: 0.97 }}
        disabled={isDisabled}
        style={computedStyle}
        className={clsx(
          baseStyles,
          variants[variant],
          sizes[size],
          fullWidth && 'w-full',
          isDisabled && 'opacity-50 cursor-not-allowed pointer-events-none',
          className
        )}
        {...props}
      >
        {isLoading ? (
          <Loader2 className="w-4 h-4 animate-spin shrink-0" />
        ) : (
          icon && iconPosition === 'left' && <span className="shrink-0">{icon}</span>
        )}
        {children}
        {!isLoading && icon && iconPosition === 'right' && (
          <span className="shrink-0">{icon}</span>
        )}
      </motion.button>
    );
  }
);

Button.displayName = 'Button';
export default Button;
