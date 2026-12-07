// src/pessoas/components/PessoaDetalhesDrawer.tsx
import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  Edit2,
  Trash2,
  Power,
  PowerOff,
  Phone,
  Mail,
  MapPin,
  Briefcase,
  KeyRound,
  Copy,
  Check,
  StickyNote,
  Calendar,
  FileText,
  ExternalLink,
  User,
} from 'lucide-react';
import { clsx } from 'clsx';
import toast from 'react-hot-toast';
import { Avatar } from '../../ui/Avatar.js';
import { formatPhone } from '../../utils/formatters.js';
import { formatarEnderecoLinha } from '../../adapters/enderecoAdapter.js';
import type { PessoaCanonica } from '../types.js';

export interface PessoaDetalhesTab {
  id: string;
  label: string;
  icon?: React.ReactNode;
  badge?: number | string;
  render: (pessoa: PessoaCanonica) => React.ReactNode;
}

export interface PessoaDetalhesDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  pessoa: PessoaCanonica | null;
  onEditar?: (pessoa: PessoaCanonica) => void;
  onToggleStatus?: (pessoa: PessoaCanonica, novoAtivo: boolean) => void | Promise<void>;
  onExcluir?: (pessoa: PessoaCanonica) => void;
  /** Abas extras específicas de cada app (ex: Faturas no VV, Pacotes no PC) */
  extraTabs?: PessoaDetalhesTab[];
  /** Seções extras renderizadas logo abaixo dos dados cadastrais na aba Cadastro */
  renderExtraSections?: (pessoa: PessoaCanonica) => React.ReactNode;
}

export const PessoaDetalhesDrawer: React.FC<PessoaDetalhesDrawerProps> = ({
  isOpen,
  onClose,
  pessoa,
  onEditar,
  onToggleStatus,
  onExcluir,
  extraTabs = [],
  renderExtraSections,
}) => {
  const [abaAtiva, setAbaAtiva] = useState<string>('cadastro');
  const [copiadoKey, setCopiadoKey] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setAbaAtiva('cadastro');
    }
  }, [isOpen, pessoa?.id]);

  const handleCopiar = (texto: string, label: string) => {
    navigator.clipboard.writeText(texto);
    setCopiadoKey(texto);
    toast.success(`${label} copiado!`);
    setTimeout(() => setCopiadoKey(null), 2000);
  };

  const abrirWhatsApp = (numero: string) => {
    const limpo = numero.replace(/\D/g, '');
    const comDdi = limpo.length === 10 || limpo.length === 11 ? `55${limpo}` : limpo;
    window.open(`https://wa.me/${comDdi}`, '_blank');
  };

  const abaExtraSelecionada = extraTabs.find((t) => t.id === abaAtiva);

  return createPortal(
    <AnimatePresence>
      {isOpen && pessoa && (
        <div className="fixed inset-0 z-[9998] flex justify-end">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/60 backdrop-blur-sm cursor-pointer"
          />

          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="relative w-full max-w-2xl bg-surface-dark border-l border-cosmic-light/20 h-full flex flex-col shadow-2xl"
          >
            {/* Header Padronizado */}
            <div className="p-6 border-b border-cosmic-light/10 bg-cosmic-void shrink-0 space-y-4">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-4 min-w-0">
                  <Avatar src={pessoa.avatarUrl} fallback={pessoa.nome} size="lg" />
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-[10px] font-extrabold uppercase px-1.5 py-0.5 rounded bg-brand-primary/15 text-brand-primary border border-brand-primary/30">
                        {pessoa.tipo.toUpperCase()}
                      </span>
                      <h2 className="text-lg font-bold text-surface-light break-words">
                        {pessoa.nome}
                      </h2>
                      {pessoa.apelido && (
                        <span className="text-sm text-cosmic-light/75">({pessoa.apelido})</span>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5 mt-1.5">
                      <span
                        className={clsx(
                          'text-[10px] font-bold uppercase px-2 py-0.5 rounded-full',
                          pessoa.status === 'bloqueado'
                            ? 'bg-amber-500/15 text-amber-400 border border-amber-500/30'
                            : pessoa.ativo
                            ? 'bg-emerald-500/15 text-emerald-400'
                            : 'bg-red-500/15 text-red-400'
                        )}
                      >
                        {pessoa.status === 'pediu_remocao'
                          ? 'Solicitou Remoção'
                          : pessoa.status === 'bloqueado'
                          ? 'Bloqueado'
                          : pessoa.ativo
                          ? 'Ativo'
                          : 'Inativo'}
                      </span>

                      {pessoa.tags.map((tag) => (
                        <span
                          key={tag.id}
                          style={
                            tag.cor
                              ? {
                                  borderColor: `${tag.cor}55`,
                                  backgroundColor: `${tag.cor}18`,
                                  color: tag.cor,
                                }
                              : undefined
                          }
                          className="text-[10px] font-semibold px-1.5 py-0.5 rounded-md border border-cosmic-light/20 bg-surface-dark text-cosmic-light"
                        >
                          {tag.emoji ? `${tag.emoji} ` : ''}
                          {tag.nome}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  {onEditar && (
                    <button
                      type="button"
                      onClick={() => onEditar(pessoa)}
                      title="Editar Cadastro"
                      className="p-2 rounded-xl bg-brand-primary/15 text-brand-primary hover:bg-brand-primary hover:text-white transition-colors"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                  )}
                  {onToggleStatus && (
                    <button
                      type="button"
                      onClick={() => onToggleStatus(pessoa, !pessoa.ativo)}
                      title={pessoa.ativo ? 'Inativar' : 'Reativar'}
                      className="p-2 rounded-xl bg-white/5 text-cosmic-light hover:text-stellar-yellow hover:bg-stellar-yellow/10 transition-colors"
                    >
                      {pessoa.ativo ? <PowerOff className="w-4 h-4" /> : <Power className="w-4 h-4" />}
                    </button>
                  )}
                  {onExcluir && (
                    <button
                      type="button"
                      onClick={() => onExcluir(pessoa)}
                      title="Excluir"
                      className="p-2 rounded-xl bg-white/5 text-cosmic-light hover:text-red-400 hover:bg-red-400/10 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={onClose}
                    className="p-2 rounded-xl bg-white/5 text-cosmic-light hover:text-red-400 transition-colors"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {/* Barra de Abas (quando o app injeta extraTabs) */}
              {extraTabs.length > 0 && (
                <div className="flex items-center gap-1.5 overflow-x-auto pt-1">
                  <button
                    type="button"
                    onClick={() => setAbaAtiva('cadastro')}
                    className={clsx(
                      'px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all whitespace-nowrap',
                      abaAtiva === 'cadastro'
                        ? 'bg-brand-primary text-white shadow-sm'
                        : 'bg-surface-dark/70 text-cosmic-light hover:text-surface-light'
                    )}
                  >
                    <User className="w-3.5 h-3.5" /> Cadastro
                  </button>
                  {extraTabs.map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setAbaAtiva(tab.id)}
                      className={clsx(
                        'px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all whitespace-nowrap',
                        abaAtiva === tab.id
                          ? 'bg-brand-primary text-white shadow-sm'
                          : 'bg-surface-dark/70 text-cosmic-light hover:text-surface-light'
                      )}
                    >
                      {tab.icon}
                      <span>{tab.label}</span>
                      {tab.badge !== undefined && (
                        <span className="px-1.5 py-0.2 rounded-full bg-black/25 text-[10px]">
                          {tab.badge}
                        </span>
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Conteúdo */}
            <div className="flex-1 overflow-y-auto custom-scrollbar p-6 space-y-5 bg-surface-dark/50">
              {abaExtraSelecionada ? (
                abaExtraSelecionada.render(pessoa)
              ) : (
                <>
                  {/* Documentos e Datas */}
                  {(pessoa.documento || pessoa.rgIe || pessoa.dataNascimento) && (
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      {pessoa.documento && (
                        <div className="p-3 rounded-2xl bg-cosmic-void/40 border border-cosmic-light/10">
                          <span className="text-[10px] uppercase font-bold text-cosmic-light/60 flex items-center gap-1">
                            <FileText className="w-3 h-3" /> {pessoa.tipo === 'pj' ? 'CNPJ' : 'CPF'}
                          </span>
                          <p className="text-sm font-mono font-bold text-surface-light mt-1">
                            {pessoa.documento}
                          </p>
                        </div>
                      )}
                      {pessoa.rgIe && (
                        <div className="p-3 rounded-2xl bg-cosmic-void/40 border border-cosmic-light/10">
                          <span className="text-[10px] uppercase font-bold text-cosmic-light/60">
                            {pessoa.tipo === 'pj' ? 'IE' : 'RG'}
                          </span>
                          <p className="text-sm font-mono font-bold text-surface-light mt-1">
                            {pessoa.rgIe}
                          </p>
                        </div>
                      )}
                      {pessoa.dataNascimento && (
                        <div className="p-3 rounded-2xl bg-cosmic-void/40 border border-cosmic-light/10">
                          <span className="text-[10px] uppercase font-bold text-cosmic-light/60 flex items-center gap-1">
                            <Calendar className="w-3 h-3" />{' '}
                            {pessoa.tipo === 'pj' ? 'Fundação' : 'Nascimento'}
                          </span>
                          <p className="text-sm font-bold text-surface-light mt-1">
                            {/^\d{4}-\d{2}-\d{2}/.test(pessoa.dataNascimento)
                              ? pessoa.dataNascimento.slice(0, 10).split('-').reverse().join('/')
                              : pessoa.dataNascimento}
                          </p>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Contatos */}
                  {pessoa.contatos.length > 0 && (
                    <div className="space-y-2">
                      <h3 className="text-xs font-bold uppercase tracking-wider text-cosmic-light/70 flex items-center gap-1.5">
                        <Phone className="w-3.5 h-3.5 text-brand-primary" /> Contatos
                      </h3>
                      <div className="space-y-2">
                        {pessoa.contatos.map((c, idx) => {
                          const isTel = ['whatsapp', 'celular', 'telefone'].includes(c.tipo);
                          const isEmail = c.tipo === 'email';
                          return (
                            <div
                              key={c.id || idx}
                              className="flex items-center justify-between gap-3 p-3 rounded-xl bg-cosmic-void/40 border border-cosmic-light/10"
                            >
                              <div className="min-w-0">
                                <span className="text-[10px] uppercase font-bold text-brand-primary">
                                  {c.tipo} {c.rotulo ? `• ${c.rotulo}` : ''}
                                  {c.principal ? ' ★' : ''}
                                </span>
                                <p className="text-sm font-medium text-surface-light truncate">
                                  {isTel ? formatPhone(c.valor) : c.valor}
                                </p>
                              </div>
                              <div className="flex items-center gap-1 shrink-0">
                                {isTel && (
                                  <button
                                    type="button"
                                    onClick={() => abrirWhatsApp(c.valor)}
                                    title="Abrir no WhatsApp"
                                    className="p-2 rounded-lg text-emerald-400 hover:bg-emerald-500/15 transition-colors"
                                  >
                                    <ExternalLink className="w-4 h-4" />
                                  </button>
                                )}
                                {isEmail && (
                                  <a
                                    href={`mailto:${c.valor}`}
                                    title="Enviar e-mail"
                                    className="p-2 rounded-lg text-sky-400 hover:bg-sky-500/15 transition-colors"
                                  >
                                    <Mail className="w-4 h-4" />
                                  </a>
                                )}
                                <button
                                  type="button"
                                  onClick={() => handleCopiar(c.valor, 'Contato')}
                                  title="Copiar"
                                  className="p-2 rounded-lg text-cosmic-light/70 hover:text-surface-light hover:bg-white/5 transition-colors"
                                >
                                  {copiadoKey === c.valor ? (
                                    <Check className="w-4 h-4 text-emerald-400" />
                                  ) : (
                                    <Copy className="w-4 h-4" />
                                  )}
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {/* Chaves PIX */}
                  {pessoa.chavesPix.length > 0 && (
                    <div className="space-y-2">
                      <h3 className="text-xs font-bold uppercase tracking-wider text-cosmic-light/70 flex items-center gap-1.5">
                        <KeyRound className="w-3.5 h-3.5 text-emerald-400" /> Chaves PIX
                      </h3>
                      <div className="space-y-2">
                        {pessoa.chavesPix.map((pix, idx) => (
                          <div
                            key={pix.id || idx}
                            className="flex items-center justify-between gap-3 p-3 rounded-xl bg-emerald-500/5 border border-emerald-500/20"
                          >
                            <div className="min-w-0">
                              <span className="text-[10px] uppercase font-bold text-emerald-400">
                                {pix.tipo} {pix.rotulo ? `• ${pix.rotulo}` : ''}
                                {pix.principal ? ' ★' : ''}
                              </span>
                              <p className="text-sm font-mono font-bold text-surface-light truncate">
                                {pix.chave}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => handleCopiar(pix.chave, 'Chave PIX')}
                              className="px-3 py-1.5 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-300 text-xs font-bold flex items-center gap-1.5 shrink-0 transition-colors"
                            >
                              {copiadoKey === pix.chave ? (
                                <>
                                  <Check className="w-3.5 h-3.5" /> Copiado
                                </>
                              ) : (
                                <>
                                  <Copy className="w-3.5 h-3.5" /> Copiar
                                </>
                              )}
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Endereço(s) */}
                  {pessoa.enderecos.length > 0 && (
                    <div className="space-y-2">
                      <h3 className="text-xs font-bold uppercase tracking-wider text-cosmic-light/70 flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-brand-primary" /> Endereço
                      </h3>
                      <div className="space-y-2">
                        {pessoa.enderecos.map((end, idx) => (
                          <div
                            key={end.id || idx}
                            className="p-3 rounded-xl bg-cosmic-void/40 border border-cosmic-light/10 text-sm text-surface-light space-y-0.5"
                          >
                            {(end.tipo || end.principal) && (
                              <span className="text-[10px] uppercase font-bold text-brand-primary block">
                                {end.tipo || 'Endereço'}
                                {end.principal ? ' ★' : ''}
                              </span>
                            )}
                            <div>{formatarEnderecoLinha(end) || 'Endereço sem logradouro'}</div>
                            {end.cep && (
                              <span className="block text-xs font-mono text-cosmic-light/60">
                                CEP: {end.cep}
                              </span>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Dados Profissionais */}
                  {(pessoa.empresa || pessoa.departamento || pessoa.funcao) && (
                    <div className="space-y-2">
                      <h3 className="text-xs font-bold uppercase tracking-wider text-cosmic-light/70 flex items-center gap-1.5">
                        <Briefcase className="w-3.5 h-3.5 text-brand-primary" /> Profissional
                      </h3>
                      <div className="p-3 rounded-xl bg-cosmic-void/40 border border-cosmic-light/10 text-sm text-surface-light space-y-0.5">
                        {pessoa.empresa && <p className="font-bold">{pessoa.empresa}</p>}
                        {(pessoa.funcao || pessoa.departamento) && (
                          <p className="text-xs text-cosmic-light/80">
                            {[pessoa.funcao, pessoa.departamento].filter(Boolean).join(' • ')}
                          </p>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Detalhes / Observações */}
                  {pessoa.observacoes && (
                    <div className="space-y-2">
                      <h3 className="text-xs font-bold uppercase tracking-wider text-cosmic-light/70 flex items-center gap-1.5">
                        <StickyNote className="w-3.5 h-3.5 text-brand-primary" /> Detalhes e Anotações
                      </h3>
                      <div className="p-3.5 rounded-xl bg-cosmic-void/40 border border-cosmic-light/10 text-sm text-surface-light whitespace-pre-wrap">
                        {pessoa.observacoes}
                      </div>
                    </div>
                  )}

                  {/* Seções extras de domínio injetadas pelo app */}
                  {renderExtraSections?.(pessoa)}
                </>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body
  );
};

export default PessoaDetalhesDrawer;
