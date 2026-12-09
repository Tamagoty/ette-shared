// src/pessoas/sections/IdentificacaoSection.tsx
import React from 'react';
import { User, Building2, Calendar, FileText } from 'lucide-react';
import { clsx } from 'clsx';
import { Avatar } from '../../ui/Avatar.js';
import { mascaraCPFouCNPJ, formatarCPF } from '../../utils/formatters.js';
import type { PessoaCanonica, PessoaStatus, PessoaTipo } from '../types.js';

export interface IdentificacaoSectionProps {
  pessoa: PessoaCanonica;
  onChange: (patch: Partial<PessoaCanonica>) => void;
  suportarPJ?: boolean;
  suportarRG?: boolean;
  suportarStatusBloqueado?: boolean;
  ocultarTogglesHeader?: boolean;
  onImageChange?: (file: File) => void;
  onImageRemove?: () => void;
  isCompressingAvatar?: boolean;
  disabled?: boolean;
}

export const IdentificacaoSection: React.FC<IdentificacaoSectionProps> = ({
  pessoa,
  onChange,
  suportarPJ = true,
  suportarRG = false,
  suportarStatusBloqueado = false,
  ocultarTogglesHeader = false,
  onImageChange,
  onImageRemove,
  isCompressingAvatar = false,
  disabled = false,
}) => {
  const isPJ = suportarPJ && pessoa.tipo === 'pj';

  const handleStatusChange = (novoStatus: PessoaStatus) => {
    onChange({
      status: novoStatus,
      ativo: novoStatus === 'ativo',
    });
  };

  const handleDocumentoChange = (valor: string) => {
    const formatado = suportarPJ ? mascaraCPFouCNPJ(valor) : formatarCPF(valor);
    onChange({ documento: formatado });
  };

  const handleTipoChange = (novoTipo: PessoaTipo) => {
    onChange({ tipo: novoTipo });
  };

  return (
    <div className="space-y-4">
      {/* Cabeçalho com Avatar + Toggle PF/PJ */}
      <div className="flex flex-col sm:flex-row items-center gap-4 bg-cosmic-void/30 p-4 rounded-2xl border border-cosmic-light/15">
        <Avatar
          src={pessoa.avatarUrl}
          fallback={pessoa.nome || '?'}
          size="lg"
          editable={Boolean(onImageChange) && !disabled}
          isCompressing={isCompressingAvatar}
          onImageChange={onImageChange}
          onImageRemove={onImageRemove}
        />

        <div className="flex-1 w-full space-y-3">
          {!ocultarTogglesHeader && (suportarPJ || suportarStatusBloqueado) && (
            <div className="flex flex-wrap items-center justify-between gap-2">
              {suportarPJ && (
                <div className="inline-flex bg-surface-dark border border-cosmic-light/20 rounded-xl p-1">
                  <button
                    type="button"
                    disabled={disabled}
                    onClick={() => handleTipoChange('pf')}
                    className={clsx(
                      'px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all',
                      !isPJ
                        ? 'bg-brand-primary text-white shadow-sm'
                        : 'text-cosmic-light hover:text-surface-light'
                    )}
                  >
                    <User className="w-3.5 h-3.5" /> Pessoa Física
                  </button>
                  <button
                    type="button"
                    disabled={disabled}
                    onClick={() => handleTipoChange('pj')}
                    className={clsx(
                      'px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all',
                      isPJ
                        ? 'bg-brand-primary text-white shadow-sm'
                        : 'text-cosmic-light hover:text-surface-light'
                    )}
                  >
                    <Building2 className="w-3.5 h-3.5" /> Pessoa Jurídica
                  </button>
                </div>
              )}

              {suportarStatusBloqueado && (
                <div className="inline-flex bg-surface-dark border border-cosmic-light/20 rounded-xl p-1">
                  {([
                    { value: 'ativo', label: 'Ativo', activeCls: 'bg-emerald-500 text-white' },
                    { value: 'inativo', label: 'Inativo', activeCls: 'bg-slate-600 text-white' },
                    { value: 'bloqueado', label: 'Bloqueado', activeCls: 'bg-red-500 text-white' },
                  ] as const).map((st) => (
                    <button
                      key={st.value}
                      type="button"
                      disabled={disabled}
                      onClick={() => handleStatusChange(st.value)}
                      className={clsx(
                        'px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all',
                        pessoa.status === st.value
                          ? st.activeCls
                          : 'text-cosmic-light hover:text-surface-light'
                      )}
                    >
                      {st.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-medium text-cosmic-light ml-1">
                {isPJ ? 'Razão Social *' : 'Nome Completo *'}
              </label>
              <input
                type="text"
                required
                disabled={disabled}
                value={pessoa.nome}
                onChange={(e) => onChange({ nome: e.target.value })}
                placeholder={isPJ ? 'Nome empresarial...' : 'Nome completo...'}
                className="w-full bg-surface-dark border border-cosmic-light/20 rounded-xl px-3.5 py-2.5 text-sm text-surface-light focus:outline-none focus:border-brand-primary transition-all"
              />
            </div>

            <div className="space-y-1">
              <label className="text-xs font-medium text-cosmic-light ml-1">
                {isPJ ? 'Nome Fantasia' : 'Apelido'}
              </label>
              <input
                type="text"
                disabled={disabled}
                value={pessoa.apelido || ''}
                onChange={(e) => onChange({ apelido: e.target.value || null })}
                placeholder={isPJ ? 'Nome fantasia...' : 'Como prefere ser chamado...'}
                className="w-full bg-surface-dark border border-cosmic-light/20 rounded-xl px-3.5 py-2.5 text-sm text-surface-light focus:outline-none focus:border-brand-primary transition-all"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Documento + Nascimento (+ IE para PJ) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="space-y-1">
          <label className="text-xs font-medium text-cosmic-light ml-1 flex items-center gap-1">
            <FileText className="w-3.5 h-3.5 text-brand-primary" />
            {isPJ ? 'CNPJ' : suportarPJ ? 'CPF / CNPJ' : 'CPF'}
          </label>
          <input
            type="text"
            disabled={disabled}
            value={pessoa.documento || ''}
            onChange={(e) => handleDocumentoChange(e.target.value)}
            placeholder={isPJ ? '00.000.000/0000-00' : '000.000.000-00'}
            className="w-full bg-surface-dark/70 border border-cosmic-light/20 rounded-xl px-3.5 py-2.5 text-sm font-mono text-surface-light focus:outline-none focus:border-brand-primary transition-all"
          />
        </div>

        <div className="space-y-1">
          <label className="text-xs font-medium text-cosmic-light ml-1 flex items-center gap-1">
            <Calendar className="w-3.5 h-3.5 text-brand-primary" />
            {isPJ ? 'Data de Fundação' : 'Data de Nascimento'}
          </label>
          <input
            type="date"
            disabled={disabled}
            value={pessoa.dataNascimento || ''}
            onChange={(e) => onChange({ dataNascimento: e.target.value || null })}
            className="w-full bg-surface-dark/70 border border-cosmic-light/20 rounded-xl px-3.5 py-2.5 text-sm text-surface-light focus:outline-none focus:border-brand-primary transition-all"
          />
        </div>

        {suportarRG && isPJ && (
          <div className="space-y-1">
            <label className="text-xs font-medium text-cosmic-light ml-1">
              Inscrição Estadual
            </label>
            <input
              type="text"
              disabled={disabled}
              value={pessoa.rgIe || ''}
              onChange={(e) => onChange({ rgIe: e.target.value || null })}
              placeholder="IE..."
              className="w-full bg-surface-dark/70 border border-cosmic-light/20 rounded-xl px-3.5 py-2.5 text-sm font-mono text-surface-light focus:outline-none focus:border-brand-primary transition-all"
            />
          </div>
        )}
      </div>
    </div>
  );
};

export default IdentificacaoSection;
