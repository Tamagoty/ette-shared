// src/ui/SearchInput.tsx
import React, { forwardRef } from 'react';
import { Search, X, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { twMerge } from 'tailwind-merge';

export interface SearchInputProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'onChange'> {
  value: string;
  onChange: (value: string) => void;
  isLoading?: boolean;
  loading?: boolean; // Alias
  selectOnFocus?: boolean;
}

export const SearchInput = forwardRef<HTMLInputElement, SearchInputProps>(
  (
    {
      value,
      onChange,
      isLoading,
      loading,
      placeholder = 'Buscar...',
      selectOnFocus = true,
      className,
      onFocus,
      ...props
    },
    ref
  ) => {
    const isSearching = Boolean(isLoading || loading);

    return (
      <div className={twMerge('relative w-full group', className)}>
        {/* Ícone da Esquerda (Busca ou Loading) */}
        <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
          {isSearching ? (
            <Loader2 className="w-5 h-5 text-[var(--color-brand-primary,#3BAA51)] animate-spin" />
          ) : (
            <Search className="w-5 h-5 text-[var(--color-cosmic-light,#8EAEBD)]/60 group-focus-within:text-[var(--color-brand-primary,#3BAA51)] transition-colors" />
          )}
        </div>

        {/* Campo de Input */}
        <input
          ref={ref}
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onFocus={(e) => {
            if (selectOnFocus) e.target.select();
            onFocus?.(e);
          }}
          placeholder={placeholder}
          className="w-full bg-[var(--color-cosmic-void,#040F1A)]/70 border border-[var(--color-cosmic-light,#3BBDD9)]/20 rounded-xl py-2.5 pl-11 pr-11 text-[var(--color-surface-light,#F0F9FF)] placeholder-[var(--color-cosmic-light,#8EAEBD)]/50 focus:border-[var(--color-brand-primary,#3BAA51)] focus:ring-1 focus:ring-[var(--color-brand-primary,#3BAA51)] outline-none transition-all text-sm"
          {...props}
        />

        {/* Botão de Limpar com Animação */}
        <AnimatePresence>
          {value && value.length > 0 && (
            <motion.button
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              type="button"
              onClick={() => onChange('')}
              className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-[var(--color-cosmic-light,#8EAEBD)]/70 hover:text-red-400 transition-colors cursor-pointer"
              title="Limpar busca"
            >
              <X className="w-4 h-4" />
            </motion.button>
          )}
        </AnimatePresence>
      </div>
    );
  }
);

SearchInput.displayName = 'SearchInput';
export default SearchInput;
