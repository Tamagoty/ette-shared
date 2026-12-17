// src/pessoas/components/PessoasTable.tsx
import React from 'react';
import { Edit2, Trash2, Power, PowerOff, Check, KeyRound, Tag as TagIcon } from 'lucide-react';
import { clsx } from 'clsx';
import { Avatar } from '../../ui/Avatar.js';
import { formatPhone, mascaraCPFouCNPJ } from '../../utils/formatters.js';
import type { PessoaCanonica } from '../types.js';

export interface PessoasTableProps {
  pessoas: PessoaCanonica[];
  onClickDetalhes?: (pessoa: PessoaCanonica) => void;
  onEditar?: (pessoa: PessoaCanonica) => void;
  onToggleStatus?: (pessoa: PessoaCanonica, novoAtivo: boolean) => void | Promise<void>;
  onExcluir?: (pessoa: PessoaCanonica) => void;
  selectedIds?: Set<string>;
  onToggleSelect?: (pessoa: PessoaCanonica) => void;
  mostrarColunaPix?: boolean;
  renderExtraActions?: (pessoa: PessoaCanonica) => React.ReactNode;
}

export const PessoasTable: React.FC<PessoasTableProps> = ({
  pessoas,
  onClickDetalhes,
  onEditar,
  onToggleStatus,
  onExcluir,
  selectedIds,
  onToggleSelect,
  mostrarColunaPix = false,
  renderExtraActions,
}) => {
  return (
    <div className="w-full overflow-x-auto rounded-2xl border border-cosmic-light/15 bg-surface-dark/60">
      <table className="w-full text-left border-collapse text-xs">
        <thead>
          <tr className="border-b border-cosmic-light/15 bg-cosmic-void/60 text-[10px] font-bold uppercase tracking-wider text-cosmic-light/70">
            <th className="py-3 px-4">Pessoa</th>
            <th className="py-3 px-3">Documento</th>
            <th className="py-3 px-3">Contato Principal</th>
            {mostrarColunaPix && <th className="py-3 px-3">PIX</th>}
            <th className="py-3 px-3">Tags</th>
            <th className="py-3 px-3">Status</th>
            {(onToggleStatus || onEditar || onExcluir) && (
              <th className="py-3 px-4 text-right">Ações</th>
            )}
          </tr>
        </thead>
        <tbody className="divide-y divide-cosmic-light/10">
          {pessoas.map((p) => {
            const isSelected = Boolean(p.id && selectedIds?.has(p.id));
            const telPrincipal =
              p.contatos.find(
                (c) => c.principal && ['whatsapp', 'celular', 'telefone'].includes(c.tipo)
              ) || p.contatos.find((c) => ['whatsapp', 'celular', 'telefone'].includes(c.tipo));
            const emailPrincipal = p.contatos.find((c) => c.tipo === 'email');
            const pixPrincipal = p.chavesPix.find((c) => c.principal) || p.chavesPix[0];

            return (
              <tr
                key={p.id || p.nome}
                onClick={() => onClickDetalhes?.(p)}
                className={clsx(
                  'group transition-colors',
                  onClickDetalhes && 'cursor-pointer',
                  isSelected
                    ? 'bg-brand-primary/10'
                    : 'hover:bg-white/5'
                )}
              >
                <td className="py-2.5 px-4">
                  <div className="flex items-center gap-2.5">
                    <div
                      onClick={(e) => {
                        if (!onToggleSelect) return;
                        e.stopPropagation();
                        onToggleSelect(p);
                      }}
                      className={clsx('relative shrink-0', onToggleSelect && 'cursor-pointer')}
                    >
                      <Avatar src={p.avatarUrl} fallback={p.nome} size="xs" />
                      {onToggleSelect && (
                        <div
                          className={clsx(
                            'absolute inset-0 rounded-full flex items-center justify-center transition-all',
                            isSelected
                              ? 'bg-brand-primary text-white opacity-100'
                              : 'bg-cosmic-void/60 text-white opacity-0 hover:opacity-100'
                          )}
                        >
                          <Check className="w-3 h-3 stroke-[3]" />
                        </div>
                      )}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="text-[9px] font-extrabold uppercase px-1 py-0.2 rounded bg-brand-primary/15 text-brand-primary border border-brand-primary/25">
                          {p.tipo.toUpperCase()}
                        </span>
                        <span className="font-bold text-surface-light group-hover:text-brand-primary transition-colors">
                          {p.nome}
                        </span>
                        {p.apelido && (
                          <span className="text-cosmic-light/70">({p.apelido})</span>
                        )}
                      </div>
                    </div>
                  </div>
                </td>

                <td className="py-2.5 px-3 font-mono text-cosmic-light/80 whitespace-nowrap">
                  {p.documento ? mascaraCPFouCNPJ(p.documento) : '—'}
                </td>

                <td className="py-2.5 px-3 text-cosmic-light/85 whitespace-nowrap">
                  {telPrincipal
                    ? formatPhone(telPrincipal.valor)
                    : emailPrincipal?.valor || '—'}
                </td>

                {mostrarColunaPix && (
                  <td className="py-2.5 px-3 font-mono text-emerald-400/90 whitespace-nowrap">
                    {pixPrincipal ? (
                      <span className="inline-flex items-center gap-1">
                        <KeyRound className="w-3 h-3" /> {pixPrincipal.chave}
                      </span>
                    ) : (
                      <span className="text-cosmic-light/40">—</span>
                    )}
                  </td>
                )}

                <td className="py-2.5 px-3">
                  <div className="flex flex-wrap gap-1 max-w-[220px]">
                    {p.tags.slice(0, 3).map((t) => {
                      const iconeTag = t.emoji || t.icone;
                      return (
                        <span
                          key={t.id}
                          style={
                            t.cor
                              ? {
                                  borderColor: `${t.cor}80`,
                                  backgroundColor: `${t.cor}24`,
                                  color: t.cor,
                                }
                              : undefined
                          }
                          className="inline-flex items-center gap-1 text-[10px] font-bold px-1.5 py-0.5 rounded-md border border-cosmic-light/20 bg-cosmic-void/60 text-cosmic-light"
                        >
                          {iconeTag ? (
                            <span>{iconeTag}</span>
                          ) : (
                            <TagIcon className="w-2.5 h-2.5 shrink-0 opacity-80" />
                          )}
                          <span>{t.nome}</span>
                        </span>
                      );
                    })}
                    {p.tags.length > 3 && (
                      <span className="text-[10px] text-cosmic-light/60 self-center">+{p.tags.length - 3}</span>
                    )}
                  </div>
                </td>

                <td className="py-2.5 px-3 whitespace-nowrap">
                  <span
                    className={clsx(
                      'inline-flex px-2 py-0.5 rounded-full text-[10px] font-bold uppercase',
                      p.ativo
                        ? 'bg-emerald-500/15 text-emerald-400'
                        : 'bg-red-500/15 text-red-400'
                    )}
                  >
                    {p.status === 'pediu_remocao' ? 'Remoção' : p.ativo ? 'Ativo' : 'Inativo'}
                  </span>
                </td>

                {(onToggleStatus || onEditar || onExcluir || renderExtraActions) && (
                  <td
                    className="py-2.5 px-4 text-right whitespace-nowrap"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div className="inline-flex items-center gap-1 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
                      {renderExtraActions?.(p)}
                      {onToggleStatus && (
                        <button
                          type="button"
                          onClick={() => onToggleStatus(p, !p.ativo)}
                          title={p.ativo ? 'Inativar' : 'Reativar'}
                          className="p-1.5 rounded-lg text-cosmic-light/70 hover:text-stellar-yellow hover:bg-stellar-yellow/10"
                        >
                          {p.ativo ? <PowerOff className="w-3.5 h-3.5" /> : <Power className="w-3.5 h-3.5" />}
                        </button>
                      )}
                      {onEditar && (
                        <button
                          type="button"
                          onClick={() => onEditar(p)}
                          title="Editar"
                          className="p-1.5 rounded-lg text-cosmic-light/70 hover:text-brand-primary hover:bg-brand-primary/10"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                      {onExcluir && (
                        <button
                          type="button"
                          onClick={() => onExcluir(p)}
                          title="Excluir"
                          className="p-1.5 rounded-lg text-cosmic-light/70 hover:text-red-400 hover:bg-red-400/10"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </td>
                )}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};

export default PessoasTable;
