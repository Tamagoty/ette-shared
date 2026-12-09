// src/pessoas/sections/ProfissionalSection.tsx
import React, { useState, useEffect } from 'react';
import { Briefcase, Building2, Loader2, X } from 'lucide-react';
import type { PessoaCanonica } from '../types.js';

export interface EmpresaPjSugestao {
  id: string;
  nome: string;
  apelido?: string | null;
  isEmpresaPropria?: boolean;
}

export interface ProfissionalSectionProps {
  pessoa: PessoaCanonica;
  onChange: (patch: Partial<PessoaCanonica>) => void;
  onBuscarEmpresas?: (termo: string) => Promise<EmpresaPjSugestao[]>;
  disabled?: boolean;
}

export const ProfissionalSection: React.FC<ProfissionalSectionProps> = ({
  pessoa,
  onChange,
  onBuscarEmpresas,
  disabled = false,
}) => {
  const [sugestoes, setSugestoes] = useState<EmpresaPjSugestao[]>([]);
  const [buscando, setBuscando] = useState(false);
  const [aberto, setAberto] = useState(false);

  useEffect(() => {
    if (!onBuscarEmpresas || !aberto) return;
    let ativo = true;
    const timer = setTimeout(async () => {
      setBuscando(true);
      try {
        const res = await onBuscarEmpresas((pessoa.empresa || '').trim());
        if (ativo) setSugestoes(res || []);
      } catch {
        if (ativo) setSugestoes([]);
      } finally {
        if (ativo) setBuscando(false);
      }
    }, 250);

    return () => {
      ativo = false;
      clearTimeout(timer);
    };
  }, [pessoa.empresa, aberto, onBuscarEmpresas]);

  const handleSelecionarEmpresa = (emp: EmpresaPjSugestao) => {
    onChange({
      empresa: emp.apelido || emp.nome,
      empresaPjId: emp.id,
    });
    setAberto(false);
  };

  return (
    <div className="space-y-3">
      <h3 className="text-xs font-bold uppercase tracking-wider text-cosmic-light flex items-center gap-2">
        <Briefcase className="w-4 h-4 text-brand-primary" /> Dados Profissionais
      </h3>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="space-y-1 relative">
          <label className="text-xs font-medium text-cosmic-light ml-1 flex items-center gap-1.5">
            <span>Empresa</span>
            {pessoa.empresaPjId && (
              <span className="inline-flex items-center gap-0.5 text-[10px] font-bold px-1.5 py-0.2 rounded bg-brand-primary/15 text-brand-primary border border-brand-primary/30">
                <Building2 className="w-2.5 h-2.5" /> PJ vinculada
              </span>
            )}
          </label>
          <div className="relative">
            <input
              type="text"
              autoComplete="off"
              disabled={disabled}
              value={pessoa.empresa || ''}
              onFocus={() => onBuscarEmpresas && setAberto(true)}
              onBlur={() => setTimeout(() => setAberto(false), 200)}
              onChange={(e) => {
                onChange({
                  empresa: e.target.value || null,
                  empresaPjId: null,
                });
                if (onBuscarEmpresas) setAberto(true);
              }}
              placeholder={onBuscarEmpresas ? 'Buscar PJ ou digitar...' : 'Local de trabalho...'}
              className="w-full bg-surface-dark/70 border border-cosmic-light/20 rounded-xl px-3.5 py-2.5 pr-8 text-sm text-surface-light focus:outline-none focus:border-brand-primary transition-all"
            />
            {buscando ? (
              <Loader2 className="w-3.5 h-3.5 text-brand-primary animate-spin absolute right-2.5 top-3" />
            ) : pessoa.empresaPjId && !disabled ? (
              <button
                type="button"
                onClick={() => onChange({ empresa: null, empresaPjId: null })}
                title="Desvincular empresa"
                className="absolute right-2 top-2.5 p-0.5 rounded text-cosmic-light/60 hover:text-red-400 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            ) : null}
          </div>

          {aberto && sugestoes.length > 0 && (
            <div className="absolute z-50 mt-1 w-full min-w-[220px] bg-surface-dark border border-brand-primary/30 rounded-xl shadow-2xl overflow-hidden max-h-52 overflow-y-auto">
              <div className="px-3 py-1.5 text-[10px] font-bold text-brand-primary uppercase tracking-wider border-b border-cosmic-light/10 bg-brand-primary/5">
                Empresas (PJ) Cadastradas
              </div>
              {sugestoes.map((emp) => (
                <button
                  key={emp.id}
                  type="button"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    handleSelecionarEmpresa(emp);
                  }}
                  className="w-full text-left px-3 py-2 hover:bg-brand-primary/15 transition-colors flex items-center justify-between gap-2 border-b border-cosmic-light/10 last:border-0 cursor-pointer"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-surface-light truncate">
                      {emp.apelido || emp.nome}
                    </p>
                    {emp.apelido && emp.apelido !== emp.nome && (
                      <p className="text-[10px] text-cosmic-light/70 truncate">{emp.nome}</p>
                    )}
                  </div>
                  {emp.isEmpresaPropria && (
                    <span className="shrink-0 inline-flex items-center gap-0.5 text-[9px] font-extrabold px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/40">
                      <Building2 className="w-2.5 h-2.5" /> Matriz
                    </span>
                  )}
                </button>
              ))}
            </div>
          )}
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
