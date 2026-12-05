// src/pessoas/sections/PixSection.tsx
import React, { useMemo } from 'react';
import { Plus, Trash2, Star, KeyRound, Sparkles } from 'lucide-react';
import { clsx } from 'clsx';
import { formatarCPF, mascaraCNPJ, formatPhone } from '../../utils/formatters.js';
import type { ChavePixCanonica, ChavePixTipo } from '../types.js';

export interface PixSugestoesFormulario {
  cpfCnpj?: string | null;
  telefones?: string[];
  emails?: string[];
}

export interface PixSectionProps {
  chaves: ChavePixCanonica[];
  onChange: (chaves: ChavePixCanonica[]) => void;
  /** 'unico' permite no máximo 1 chave; 'multiplos' permite várias chaves */
  modo?: 'unico' | 'multiplos';
  /** Dados já informados no formulário de pessoa para cadastro em 1 clique */
  sugestoes?: PixSugestoesFormulario;
  titulo?: string;
  disabled?: boolean;
}

const LABELS_PIX: Record<ChavePixTipo, string> = {
  cpf: 'CPF',
  cnpj: 'CNPJ',
  telefone: 'Telefone',
  email: 'E-mail',
  aleatoria: 'Chave Aleatória',
};

const PLACEHOLDERS_PIX: Record<ChavePixTipo, string> = {
  cpf: '000.000.000-00',
  cnpj: '00.000.000/0000-00',
  telefone: '(00) 90000-0000',
  email: 'nome@exemplo.com',
  aleatoria: 'Cole a chave aleatória (EVP)...',
};

export const formatarChavePix = (tipo: ChavePixTipo, valor: string): string => {
  switch (tipo) {
    case 'cpf':
      return formatarCPF(valor);
    case 'cnpj':
      return mascaraCNPJ(valor);
    case 'telefone':
      return formatPhone(valor);
    case 'email':
      return valor.trim().toLowerCase();
    case 'aleatoria':
    default:
      return valor.trim();
  }
};

const normalizarChaveComparacao = (tipo: ChavePixTipo, valor: string): string => {
  if (tipo === 'cpf' || tipo === 'cnpj' || tipo === 'telefone') {
    return valor.replace(/\D/g, '');
  }
  return valor.trim().toLowerCase();
};

export const PixSection: React.FC<PixSectionProps> = ({
  chaves,
  onChange,
  modo = 'multiplos',
  sugestoes,
  titulo = 'Chaves PIX',
  disabled = false,
}) => {
  const podeAdicionarMais = modo === 'multiplos' || chaves.length === 0;

  // Monta lista de atalhos inteligentes a partir dos dados já preenchidos no formulário
  const atalhosDisponiveis = useMemo(() => {
    const itens: Array<{ label: string; tipo: ChavePixTipo; valor: string }> = [];

    const docLimpo = String(sugestoes?.cpfCnpj || '').replace(/\D/g, '');
    if (docLimpo.length === 11) {
      itens.push({
        label: `Usar CPF (${formatarCPF(docLimpo)})`,
        tipo: 'cpf',
        valor: formatarCPF(docLimpo),
      });
    } else if (docLimpo.length === 14) {
      itens.push({
        label: `Usar CNPJ (${mascaraCNPJ(docLimpo)})`,
        tipo: 'cnpj',
        valor: mascaraCNPJ(docLimpo),
      });
    }

    const telsUnicos = new Set<string>();
    (sugestoes?.telefones || []).forEach((tel) => {
      const limpo = String(tel || '').replace(/\D/g, '');
      if (limpo.length >= 10 && !telsUnicos.has(limpo)) {
        telsUnicos.add(limpo);
        const fmt = formatPhone(limpo);
        itens.push({ label: `Usar Tel (${fmt})`, tipo: 'telefone', valor: fmt });
      }
    });

    const emailsUnicos = new Set<string>();
    (sugestoes?.emails || []).forEach((em) => {
      const limpo = String(em || '').trim().toLowerCase();
      if (limpo.includes('@') && !emailsUnicos.has(limpo)) {
        emailsUnicos.add(limpo);
        itens.push({ label: `Usar E-mail (${limpo})`, tipo: 'email', valor: limpo });
      }
    });

    // Filtra atalhos que já estão cadastrados na lista de chaves PIX
    return itens.filter((atalho) => {
      const alvo = normalizarChaveComparacao(atalho.tipo, atalho.valor);
      return !chaves.some(
        (c) => c.tipo === atalho.tipo && normalizarChaveComparacao(c.tipo, c.chave) === alvo
      );
    });
  }, [sugestoes, chaves]);

  const handleAdicionar = (tipo: ChavePixTipo = 'cpf', valor: string = '') => {
    const nova: ChavePixCanonica = {
      tipo,
      chave: valor ? formatarChavePix(tipo, valor) : '',
      rotulo: '',
      principal: chaves.length === 0,
    };

    if (modo === 'unico') {
      onChange([{ ...nova, principal: true }]);
    } else {
      onChange([...chaves, nova]);
    }
  };

  const handleAtualizar = (index: number, patch: Partial<ChavePixCanonica>) => {
    const proximas = chaves.map((item, idx) => {
      if (idx !== index) return item;
      const tipoFinal = patch.tipo ?? item.tipo;
      const valorBruto = patch.chave !== undefined ? patch.chave : item.chave;
      const valorFormatado =
        patch.chave !== undefined || patch.tipo !== undefined
          ? formatarChavePix(tipoFinal, valorBruto)
          : valorBruto;
      return {
        ...item,
        ...patch,
        tipo: tipoFinal,
        chave: valorFormatado,
      };
    });
    onChange(proximas);
  };

  const handleDefinirPrincipal = (index: number) => {
    onChange(chaves.map((item, idx) => ({ ...item, principal: idx === index })));
  };

  const handleRemover = (index: number) => {
    const proximas = chaves.filter((_, idx) => idx !== index);
    if (proximas.length > 0 && !proximas.some((c) => c.principal)) {
      proximas[0] = { ...proximas[0], principal: true };
    }
    onChange(proximas);
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <h3 className="text-xs font-bold uppercase tracking-wider text-cosmic-light flex items-center gap-2">
          <KeyRound className="w-4 h-4 text-emerald-400" /> {titulo}
        </h3>
        {podeAdicionarMais && (
          <button
            type="button"
            onClick={() => handleAdicionar()}
            disabled={disabled}
            className="text-xs font-bold text-emerald-400 hover:text-white bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-all disabled:opacity-50"
          >
            <Plus className="w-3.5 h-3.5" /> Adicionar Chave PIX
          </button>
        )}
      </div>

      {/* Atalhos inteligentes com dados já informados no formulário */}
      {atalhosDisponiveis.length > 0 && !disabled && (
        <div className="flex flex-wrap items-center gap-1.5 bg-emerald-500/5 border border-emerald-500/20 rounded-xl p-2.5">
          <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-400/90 flex items-center gap-1 mr-1">
            <Sparkles className="w-3 h-3" /> Preencher rápido:
          </span>
          {atalhosDisponiveis.map((atalho) => (
            <button
              key={`${atalho.tipo}-${atalho.valor}`}
              type="button"
              onClick={() => handleAdicionar(atalho.tipo, atalho.valor)}
              className="text-[11px] font-medium text-surface-light bg-surface-dark/80 hover:bg-emerald-500/20 hover:text-emerald-300 border border-cosmic-light/20 hover:border-emerald-500/40 px-2.5 py-1 rounded-lg transition-all"
            >
              + {atalho.label}
            </button>
          ))}
        </div>
      )}

      {chaves.length === 0 ? (
        <div className="text-center py-4 px-4 rounded-2xl border border-dashed border-cosmic-light/20 bg-cosmic-void/20 text-xs text-cosmic-light/60">
          Nenhuma chave PIX cadastrada.
        </div>
      ) : (
        <div className="space-y-2.5">
          {chaves.map((item, index) => (
            <div
              key={item.id || `pix-${index}`}
              className={clsx(
                'p-3 rounded-2xl border bg-cosmic-void/40 transition-all flex flex-col sm:flex-row gap-2 items-stretch sm:items-center',
                item.principal
                  ? 'border-emerald-500/40 bg-emerald-500/5'
                  : 'border-cosmic-light/15'
              )}
            >
              <select
                value={item.tipo}
                disabled={disabled}
                onChange={(e) =>
                  handleAtualizar(index, { tipo: e.target.value as ChavePixTipo })
                }
                className="sm:w-36 bg-surface-dark border border-cosmic-light/20 rounded-xl px-2.5 py-2 text-xs text-surface-light focus:outline-none focus:border-emerald-400 shrink-0"
              >
                {(Object.keys(LABELS_PIX) as ChavePixTipo[]).map((t) => (
                  <option key={t} value={t}>
                    {LABELS_PIX[t]}
                  </option>
                ))}
              </select>

              <input
                type="text"
                value={item.chave}
                disabled={disabled}
                onChange={(e) => handleAtualizar(index, { chave: e.target.value })}
                placeholder={PLACEHOLDERS_PIX[item.tipo]}
                className="flex-1 bg-surface-dark border border-cosmic-light/20 rounded-xl px-3 py-2 text-sm font-mono text-surface-light focus:outline-none focus:border-emerald-400"
              />

              {modo === 'multiplos' && (
                <input
                  type="text"
                  value={item.rotulo || ''}
                  disabled={disabled}
                  onChange={(e) => handleAtualizar(index, { rotulo: e.target.value })}
                  placeholder="Banco / Rótulo"
                  className="sm:w-32 bg-surface-dark border border-cosmic-light/20 rounded-xl px-3 py-2 text-xs text-cosmic-light focus:outline-none focus:border-emerald-400"
                />
              )}

              <div className="flex items-center gap-1 justify-end shrink-0">
                {modo === 'multiplos' && (
                  <button
                    type="button"
                    disabled={disabled}
                    onClick={() => handleDefinirPrincipal(index)}
                    title={item.principal ? 'Chave PIX principal' : 'Marcar como principal'}
                    className={clsx(
                      'p-2 rounded-lg transition-colors border',
                      item.principal
                        ? 'text-stellar-yellow bg-stellar-yellow/10 border-stellar-yellow/30'
                        : 'text-cosmic-light/50 border-transparent hover:text-stellar-yellow hover:bg-white/5'
                    )}
                  >
                    <Star className={clsx('w-4 h-4', item.principal && 'fill-stellar-yellow')} />
                  </button>
                )}

                <button
                  type="button"
                  disabled={disabled}
                  onClick={() => handleRemover(index)}
                  title="Remover chave PIX"
                  className="p-2 rounded-lg text-cosmic-light/60 hover:text-red-400 hover:bg-red-400/10 transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default PixSection;
