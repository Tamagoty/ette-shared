// src/pessoas/sections/ProfissionalSection.tsx
import React from 'react';
import { Briefcase } from 'lucide-react';
import type { PessoaCanonica } from '../types.js';

export interface ProfissionalSectionProps {
  pessoa: PessoaCanonica;
  onChange: (patch: Partial<PessoaCanonica>) => void;
  disabled?: boolean;
}

export const ProfissionalSection: React.FC<ProfissionalSectionProps> = ({
  pessoa,
  onChange,
  disabled = false,
}) => {
  return (
    <div className="space-y-3">
      <h3 className="text-xs font-bold uppercase tracking-wider text-cosmic-light flex items-center gap-2">
        <Briefcase className="w-4 h-4 text-brand-primary" /> Dados Profissionais
      </h3>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="space-y-1">
          <label className="text-xs font-medium text-cosmic-light ml-1">Empresa</label>
          <input
            type="text"
            disabled={disabled}
            value={pessoa.empresa || ''}
            onChange={(e) => onChange({ empresa: e.target.value || null })}
            placeholder="Local de trabalho..."
            className="w-full bg-surface-dark/70 border border-cosmic-light/20 rounded-xl px-3.5 py-2.5 text-sm text-surface-light focus:outline-none focus:border-brand-primary transition-all"
          />
        </div>

        <div className="space-y-1">
          <label className="text-xs font-medium text-cosmic-light ml-1">Departamento</label>
          <input
            type="text"
            disabled={disabled}
            value={pessoa.departamento || ''}
            onChange={(e) => onChange({ departamento: e.target.value || null })}
            placeholder="Setor / Área..."
            className="w-full bg-surface-dark/70 border border-cosmic-light/20 rounded-xl px-3.5 py-2.5 text-sm text-surface-light focus:outline-none focus:border-brand-primary transition-all"
          />
        </div>

        <div className="space-y-1">
          <label className="text-xs font-medium text-cosmic-light ml-1">Função / Cargo</label>
          <input
            type="text"
            disabled={disabled}
            value={pessoa.funcao || ''}
            onChange={(e) => onChange({ funcao: e.target.value || null })}
            placeholder="Cargo..."
            className="w-full bg-surface-dark/70 border border-cosmic-light/20 rounded-xl px-3.5 py-2.5 text-sm text-surface-light focus:outline-none focus:border-brand-primary transition-all"
          />
        </div>
      </div>
    </div>
  );
};

export default ProfissionalSection;
