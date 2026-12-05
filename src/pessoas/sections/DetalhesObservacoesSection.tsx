// src/pessoas/sections/DetalhesObservacoesSection.tsx
import React, { useState, useEffect } from 'react';
import { StickyNote, ChevronUp } from 'lucide-react';

export interface DetalhesObservacoesSectionProps {
  value: string;
  onChange: (value: string) => void;
  label?: string;
  buttonLabel?: string;
  placeholder?: string;
  maxLength?: number;
  disabled?: boolean;
}

export const DetalhesObservacoesSection: React.FC<DetalhesObservacoesSectionProps> = ({
  value,
  onChange,
  label = 'Detalhes e Anotações',
  buttonLabel = 'Adicionar detalhes / anotações',
  placeholder = 'Anotações livres sobre esta pessoa (preferências, referências, observações internas)...',
  maxLength = 1000,
  disabled = false,
}) => {
  const [aberto, setAberto] = useState(Boolean(value?.trim()));

  // Se carregar uma pessoa que já possui observações, abre automaticamente
  useEffect(() => {
    if (value?.trim()) {
      setAberto(true);
    }
  }, [value]);

  if (!aberto) {
    return (
      <div className="pt-1">
        <button
          type="button"
          disabled={disabled}
          onClick={() => setAberto(true)}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-cosmic-light/70 hover:text-brand-primary bg-cosmic-void/30 hover:bg-brand-primary/10 border border-dashed border-cosmic-light/20 hover:border-brand-primary/40 px-3 py-1.5 rounded-xl transition-all disabled:opacity-50"
        >
          <StickyNote className="w-3.5 h-3.5" />
          <span>+ {buttonLabel}</span>
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-2 rounded-2xl border border-cosmic-light/15 bg-cosmic-void/30 p-3.5">
      <div className="flex items-center justify-between">
        <label className="text-xs font-bold uppercase tracking-wider text-cosmic-light flex items-center gap-1.5">
          <StickyNote className="w-3.5 h-3.5 text-brand-primary" />
          {label}
        </label>
        {!value?.trim() && (
          <button
            type="button"
            onClick={() => setAberto(false)}
            className="text-[11px] text-cosmic-light/60 hover:text-surface-light flex items-center gap-1 transition-colors"
          >
            Ocultar <ChevronUp className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      <textarea
        value={value}
        disabled={disabled}
        maxLength={maxLength}
        rows={3}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full bg-surface-dark/70 border border-cosmic-light/20 rounded-xl px-3.5 py-2.5 text-sm text-surface-light focus:outline-none focus:border-brand-primary resize-y min-h-[80px] transition-all"
      />

      <div className="flex justify-end">
        <span className="text-[10px] font-mono text-cosmic-light/50">
          {value.length}/{maxLength}
        </span>
      </div>
    </div>
  );
};

export default DetalhesObservacoesSection;
