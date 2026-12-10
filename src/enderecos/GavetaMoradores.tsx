// src/enderecos/GavetaMoradores.tsx
import React, { useState, useEffect, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  Users,
  Loader2,
  Phone,
  Power,
  PowerOff,
  ShieldAlert,
  CheckSquare,
  Square,
  Megaphone,
  Link as LinkIcon,
  ArrowDownAZ,
  ArrowUp01,
  Trash2,
  AlertTriangle,
  PhoneOff,
  MessageCircle,
} from 'lucide-react';

const InstagramIcon = ({ size = 15, className = '' }: { size?: number; className?: string }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
  >
    <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
    <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
  </svg>
);
import { clsx } from 'clsx';
import toast from 'react-hot-toast';
import type { EnderecoBase, MoradorBase } from '../adapters/enderecoAdapter.js';
import { Avatar } from '../ui/Avatar.js';
import { ConfirmModal, useConfirmModal } from '../ui/ConfirmModal.js';
import { formatPhone } from '../utils/formatters.js';

type StatusFiltro = 'ativos' | 'inativos' | 'removidos' | 'todos';
type TelefoneFiltro = 'com_tel' | 'sem_tel' | 'todos';
type Ordenacao = 'nome' | 'numero';

export interface GavetaMoradoresProps {
  isOpen: boolean;
  onClose: () => void;
  endereco: EnderecoBase | null;
  listarMoradores: (enderecoId: string) => Promise<MoradorBase[]>;
  /** Exibe o filtro de "removidos" (usado quando o app possui flag solicitouRemocao) */
  suportarRemovidos?: boolean;
  /** Exibe filtros de telefone e seleção focada em notificação via WhatsApp */
  suportarFiltroTelefone?: boolean;
  /** Callback ao clicar no nome do morador para abrir ficha/edição */
  onAbrirPerfil?: (morador: MoradorBase) => void | Promise<void>;
  /** Callback opcional para ativar/inativar morador */
  onToggleStatus?: (morador: MoradorBase, novoStatusAtivo: boolean) => Promise<void>;
  /** Callback opcional para excluir morador */
  onExcluirMorador?: (morador: MoradorBase) => Promise<void>;
  /** Callback opcional ao clicar em "Notificar (N)" */
  onNotificar?: (moradoresSelecionados: MoradorBase[], endereco: EnderecoBase) => void;
  /** Slot opcional para renderizar gaveta/modal de notificação filho */
  renderNotificacao?: (params: {
    isOpen: boolean;
    onClose: () => void;
    moradoresSelecionados: MoradorBase[];
    endereco: EnderecoBase;
  }) => React.ReactNode;
  /** Incrementar para forçar recarregamento da lista de moradores */
  refreshKey?: number;
}

const obterContatoNotificacao = (m: MoradorBase) => {
  if (!m || m.solicitouRemocao) return null;

  const temTelProprio = m.ativo !== false && !!m.telefone;
  if (temTelProprio && m.telefone) {
    return { telefone: m.telefone, tipo: 'Próprio', nome: m.nome };
  }

  const alt = m.contatoAlternativo;
  if (alt && alt.ativo !== false && !alt.solicitouRemocao && alt.telefone) {
    return {
      telefone: alt.telefone,
      tipo: alt.tipo || 'Contato',
      nome: alt.nome,
    };
  }

  return null;
};

export const GavetaMoradores: React.FC<GavetaMoradoresProps> = ({
  isOpen,
  onClose,
  endereco,
  listarMoradores,
  suportarRemovidos = false,
  suportarFiltroTelefone = true,
  onAbrirPerfil,
  onToggleStatus,
  onExcluirMorador,
  onNotificar,
  renderNotificacao,
  refreshKey = 0,
}) => {
  const [moradores, setMoradores] = useState<MoradorBase[]>([]);
  const [loading, setLoading] = useState(false);

  const [statusFiltro, setStatusFiltro] = useState<StatusFiltro>('ativos');
  const [telefoneFiltro, setTelefoneFiltro] = useState<TelefoneFiltro>('todos');
  const [criterioOrdenacao, setCriterioOrdenacao] = useState<Ordenacao>('numero');

  const [selecionados, setSelecionados] = useState<string[]>([]);
  const [gavetaNotificacaoAberta, setGavetaNotificacaoAberta] = useState(false);

  const [carregandoPerfilId, setCarregandoPerfilId] = useState<string | null>(null);
  const [excluindoId, setExcluindoId] = useState<string | null>(null);
  const [processandoStatusId, setProcessandoStatusId] = useState<string | null>(null);

  const { confirm, close: fecharConfirmModal, confirmModalProps } = useConfirmModal();

  const carregarMoradores = useCallback(async () => {
    if (!endereco?.id) return;
    setLoading(true);
    setSelecionados([]);
    try {
      const dados = await listarMoradores(endereco.id);
      setMoradores(dados || []);
    } catch {
      toast.error('Erro ao carregar moradores.');
    } finally {
      setLoading(false);
    }
  }, [endereco?.id, listarMoradores]);

  useEffect(() => {
    if (isOpen && endereco?.id) {
      carregarMoradores();
    }
  }, [isOpen, endereco?.id, refreshKey, carregarMoradores]);

  const statusOpcoes: StatusFiltro[] = suportarRemovidos
    ? ['ativos', 'inativos', 'removidos', 'todos']
    : ['ativos', 'inativos', 'todos'];

  const moradoresFiltrados = moradores.filter((m) => {
    const isAtivo = m.ativo !== false;
    const isRemovido = !!m.solicitouRemocao;

    if (statusFiltro === 'ativos' && (!isAtivo || isRemovido)) return false;
    if (statusFiltro === 'inativos' && (isAtivo || isRemovido)) return false;
    if (statusFiltro === 'removidos' && !isRemovido) return false;

    if (suportarFiltroTelefone) {
      const temTel = !!obterContatoNotificacao(m);
      if (telefoneFiltro === 'com_tel' && !temTel) return false;
      if (telefoneFiltro === 'sem_tel' && temTel) return false;
    }

    return true;
  });

  const moradoresOrdenados = [...moradoresFiltrados].sort((a, b) => {
    if (criterioOrdenacao === 'nome') {
      return (a.nome || '').localeCompare(b.nome || '');
    }

    const numA = a.numero || '';
    const numB = b.numero || '';
    const intA = parseInt(numA.replace(/\D/g, ''), 10) || 0;
    const intB = parseInt(numB.replace(/\D/g, ''), 10) || 0;

    if (intA !== intB) return intA - intB;
    const numComp = numA.localeCompare(numB);
    if (numComp !== 0) return numComp;

    const compA = a.complemento || '';
    const compB = b.complemento || '';
    const compDiff = compA.localeCompare(compB);
    if (compDiff !== 0) return compDiff;

    return (a.nome || '').localeCompare(b.nome || '');
  });

  const isMoradorSelecionavel = (m: MoradorBase) => {
    if (m.ativo === false || m.solicitouRemocao) return false;
    if (suportarFiltroTelefone) {
      return !!obterContatoNotificacao(m);
    }
    return true;
  };

  const handleToggleSelect = (id: string) => {
    setSelecionados((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  const handleSelectTodosVisiveis = () => {
    const validos = moradoresOrdenados.filter(isMoradorSelecionavel);
    if (validos.length === 0) {
      toast.error('Nenhum morador válido nos filtros atuais.');
      return;
    }

    const todosSelecionados = validos.every((m) => selecionados.includes(m.id));
    if (todosSelecionados) setSelecionados([]);
    else setSelecionados(validos.map((m) => m.id));
  };

  const handleAbrirNotificacao = () => {
    if (!endereco || selecionados.length === 0) {
      toast.error('Selecione ao menos um morador primeiro.');
      return;
    }
    const lista = moradores.filter((m) => selecionados.includes(m.id));
    if (renderNotificacao) {
      setGavetaNotificacaoAberta(true);
    } else if (onNotificar) {
      onNotificar(lista, endereco);
    }
  };

  const handleAbrirPerfilClick = async (m: MoradorBase) => {
    if (!onAbrirPerfil) return;
    setCarregandoPerfilId(m.id);
    try {
      await onAbrirPerfil(m);
    } finally {
      setCarregandoPerfilId(null);
    }
  };

  const handleToggleStatusClick = async (e: React.MouseEvent, m: MoradorBase) => {
    e.stopPropagation();
    if (!onToggleStatus) return;
    const ativoAtual = m.ativo !== false;
    setProcessandoStatusId(m.id);
    try {
      await onToggleStatus(m, !ativoAtual);
      setMoradores((prev) =>
        prev.map((item) => (item.id === m.id ? { ...item, ativo: !ativoAtual } : item))
      );
      if (ativoAtual) {
        setSelecionados((prev) => prev.filter((selId) => selId !== m.id));
      }
    } finally {
      setProcessandoStatusId(null);
    }
  };

  const handleExcluirClick = (e: React.MouseEvent, m: MoradorBase) => {
    e.stopPropagation();
    if (!onExcluirMorador) return;
    confirm({
      title: 'Excluir Cadastro',
      message: `Tem certeza absoluta que deseja excluir o cadastro de "${m.nome}"?\n\nEsta ação apagará permanentemente os dados desta pessoa e não pode ser desfeita.`,
      actionLabel: 'Excluir Morador',
      actionVariant: 'danger',
      icon: Trash2,
      onConfirm: async () => {
        fecharConfirmModal();
        setExcluindoId(m.id);
        try {
          await onExcluirMorador(m);
          setMoradores((prev) => prev.filter((item) => item.id !== m.id));
          setSelecionados((prev) => prev.filter((selId) => selId !== m.id));
        } finally {
          setExcluindoId(null);
        }
      },
    });
  };

  const podeNotificar = Boolean(renderNotificacao || onNotificar);
  const moradoresSelecionadosLista = moradores.filter((m) => selecionados.includes(m.id));

  return createPortal(
    <AnimatePresence>
      {isOpen && endereco && (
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
            {/* Header */}
            <div className="p-6 border-b border-cosmic-light/10 bg-cosmic-void flex justify-between items-center shrink-0">
              <div className="min-w-0 pr-4">
                <h2 className="text-xl font-bold text-surface-light flex items-center gap-2">
                  <Users className="text-brand-primary shrink-0" /> Moradores da Rua
                </h2>
                <p className="text-xs text-cosmic-light mt-1 truncate">
                  {endereco.logradouro}
                  {endereco.bairro ? ` - ${endereco.bairro}` : ''}
                  {endereco.cidade ? ` (${endereco.cidade})` : ''}
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="text-cosmic-light hover:text-red-400 p-2 bg-white/5 rounded-full transition-colors shrink-0"
              >
                <X size={20} />
              </button>
            </div>

            {/* Filtros e Ações */}
            <div className="p-5 bg-surface-dark/80 border-b border-cosmic-light/10 shrink-0 space-y-4">
              <div className="flex flex-wrap gap-2">
                <div className="flex bg-cosmic-void/80 border border-cosmic-light/20 rounded-lg p-1">
                  {statusOpcoes.map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setStatusFiltro(s)}
                      className={clsx(
                        'px-3 py-1.5 text-[10px] font-bold rounded-md uppercase transition-all',
                        statusFiltro === s
                          ? 'bg-brand-primary text-white shadow-sm'
                          : 'text-cosmic-light hover:text-surface-light'
                      )}
                    >
                      {s}
                    </button>
                  ))}
                </div>

                {suportarFiltroTelefone && (
                  <div className="flex bg-cosmic-void/80 border border-cosmic-light/20 rounded-lg p-1">
                    {(['com_tel', 'sem_tel', 'todos'] as const).map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => setTelefoneFiltro(s)}
                        className={clsx(
                          'px-3 py-1.5 text-[10px] font-bold rounded-md uppercase transition-all flex items-center gap-1',
                          telefoneFiltro === s
                            ? 'bg-[var(--color-stellar-yellow,#F6C045)] text-[var(--color-surface-dark,#052A36)] shadow-sm'
                            : 'text-cosmic-light hover:text-surface-light'
                        )}
                      >
                        {s === 'com_tel' ? 'Com Tel' : s === 'sem_tel' ? 'Sem Tel' : 'Todos'}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-cosmic-light/10 mt-2 flex-wrap gap-2">
                <div className="flex items-center gap-1 bg-cosmic-void/80 border border-cosmic-light/20 rounded-lg p-1">
                  <button
                    type="button"
                    onClick={() => setCriterioOrdenacao('numero')}
                    className={clsx(
                      'px-2 py-1.5 text-[10px] font-bold rounded-md uppercase transition-all flex items-center gap-1',
                      criterioOrdenacao === 'numero'
                        ? 'bg-brand-primary text-white shadow-sm'
                        : 'text-cosmic-light hover:text-surface-light'
                    )}
                  >
                    <ArrowUp01 size={14} /> Número
                  </button>
                  <button
                    type="button"
                    onClick={() => setCriterioOrdenacao('nome')}
                    className={clsx(
                      'px-2 py-1.5 text-[10px] font-bold rounded-md uppercase transition-all flex items-center gap-1',
                      criterioOrdenacao === 'nome'
                        ? 'bg-brand-primary text-white shadow-sm'
                        : 'text-cosmic-light hover:text-surface-light'
                    )}
                  >
                    <ArrowDownAZ size={14} /> Nome
                  </button>
                </div>

                {podeNotificar && (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleSelectTodosVisiveis}
                      className="flex items-center gap-2 text-xs font-bold text-brand-primary hover:text-white transition-colors bg-brand-primary/10 px-3 py-2 rounded-lg border border-brand-primary/30"
                    >
                      {selecionados.length > 0 && moradoresOrdenados.length > 0 ? (
                        <CheckSquare size={14} />
                      ) : (
                        <Square size={14} />
                      )}{' '}
                      Visíveis
                    </button>

                    <button
                      type="button"
                      onClick={handleAbrirNotificacao}
                      disabled={selecionados.length === 0}
                      className="px-4 py-2 rounded-lg bg-[var(--color-stellar-yellow,#F6C045)] text-[var(--color-surface-dark,#052A36)] font-extrabold text-xs flex items-center gap-2 hover:scale-105 transition-all disabled:opacity-30 disabled:scale-100 shadow-[0_0_15px_rgba(251,191,36,0.3)]"
                    >
                      <Megaphone size={14} /> Notificar ({selecionados.length})
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Lista de Moradores */}
            <div className="flex-1 overflow-y-auto custom-scrollbar p-6 bg-surface-dark/50">
              {loading ? (
                <div className="flex justify-center p-10">
                  <Loader2 className="animate-spin text-brand-primary" />
                </div>
              ) : moradoresOrdenados.length === 0 ? (
                <div className="text-center py-10 opacity-50">
                  <Users size={48} className="mx-auto mb-3" />
                  <p className="text-sm font-bold">Nenhum morador encontrado para os filtros.</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {moradoresOrdenados.map((m) => {
                    const contatoNotif = obterContatoNotificacao(m);
                    const isInativo = m.ativo === false;
                    const isRemocao = !!m.solicitouRemocao;
                    const temTelProprio = !isInativo && !isRemocao && !!m.telefone;
                    const temFamiliarComTel = !temTelProprio && !!contatoNotif;
                    const isValido = isMoradorSelecionavel(m);
                    const isSelected = selecionados.includes(m.id);
                    const isCarregando = carregandoPerfilId === m.id;
                    const isExcluindo = excluindoId === m.id;
                    const isProcessandoStatus = processandoStatusId === m.id;

                    let corNome = 'text-surface-light hover:text-brand-primary';
                    if (isInativo || isRemocao) {
                      corNome = 'text-red-400 hover:text-red-300 font-extrabold';
                    } else if (suportarFiltroTelefone && !temTelProprio) {
                      corNome = temFamiliarComTel
                        ? 'text-amber-400 hover:text-amber-300 font-extrabold'
                        : 'text-red-400 hover:text-red-300 font-extrabold';
                    }

                    return (
                      <div
                        key={m.id}
                        onClick={() => podeNotificar && isValido && handleToggleSelect(m.id)}
                        className={clsx(
                          'group flex flex-col sm:flex-row items-start sm:items-center gap-4 p-4 rounded-2xl border transition-all',
                          podeNotificar && isValido
                            ? 'cursor-pointer hover:bg-white/5'
                            : !isValido && suportarFiltroTelefone
                            ? 'opacity-60 grayscale hover:grayscale-0'
                            : 'hover:bg-white/5',
                          isSelected
                            ? 'bg-brand-primary/10 border-brand-primary/40 shadow-[var(--shadow-neon-brand)]'
                            : 'bg-cosmic-void border-cosmic-light/10'
                        )}
                      >
                        {podeNotificar && (
                          <div
                            className={clsx(
                              'w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-colors mt-1 sm:mt-0',
                              isSelected
                                ? 'bg-brand-primary border-brand-primary text-white'
                                : isValido
                                ? 'border-cosmic-light/30'
                                : 'border-cosmic-light/10 text-transparent'
                            )}
                          >
                            {isSelected && <CheckSquare size={14} />}
                          </div>
                        )}

                        <Avatar
                          src={m.avatarUrl}
                          fallback={m.nome}
                          size="sm"
                        />

                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            {onAbrirPerfil ? (
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleAbrirPerfilClick(m);
                                }}
                                disabled={isCarregando || isExcluindo}
                                className={clsx(
                                  'text-sm font-bold truncate transition-colors text-left flex items-center gap-2',
                                  isCarregando
                                    ? 'text-brand-primary opacity-80 cursor-wait'
                                    : `${corNome} hover:underline`
                                )}
                                title="Ver Ficha Completa"
                              >
                                {isCarregando && (
                                  <Loader2 size={14} className="animate-spin shrink-0" />
                                )}
                                {m.nome}
                              </button>
                            ) : (
                              <span className={clsx('text-sm font-bold truncate', corNome)}>
                                {m.nome}
                              </span>
                            )}

                            {m.apelido && (
                              <span className="text-xs text-cosmic-light font-normal">
                                ({m.apelido})
                              </span>
                            )}

                            <span className="text-[10px] font-mono text-brand-primary bg-brand-primary/10 px-1.5 rounded border border-brand-primary/20">
                              Nº {m.numero || 'S/N'}
                            </span>

                            {m.complemento && (
                              <span
                                className="text-[10px] text-surface-light/90 bg-white/5 px-2 py-0.5 rounded-md border border-cosmic-light/20 flex items-center gap-1 font-medium truncate max-w-[220px]"
                                title={`Complemento: ${m.complemento}`}
                              >
                                <span className="text-stellar-yellow text-[9px]">✦</span>{' '}
                                {m.complemento}
                              </span>
                            )}

                            {isInativo && (
                              <span className="text-[9px] bg-red-500/20 text-red-400 border border-red-500/40 px-1.5 py-0.5 rounded font-bold uppercase shrink-0 flex items-center gap-1">
                                <AlertTriangle size={10} /> (INATIVO)
                              </span>
                            )}

                            {isRemocao && (
                              <span className="text-[9px] bg-red-500/20 text-red-400 border border-red-500/40 px-1.5 py-0.5 rounded font-bold uppercase shrink-0 flex items-center gap-1">
                                <ShieldAlert size={10} /> (REMOÇÃO)
                              </span>
                            )}

                            {suportarFiltroTelefone &&
                              !isInativo &&
                              !isRemocao &&
                              !temTelProprio &&
                              !temFamiliarComTel && (
                                <span className="text-[9px] bg-red-500/10 text-red-400 border border-red-500/30 px-1.5 py-0.5 rounded font-bold uppercase shrink-0">
                                  📵 Sem Telefone
                                </span>
                              )}
                          </div>

                          {suportarFiltroTelefone && (
                            <div className="flex items-center gap-3 mt-1.5">
                              {temTelProprio && m.telefone ? (
                                <span className="text-xs text-cosmic-light flex items-center gap-1">
                                  <Phone size={10} /> {formatPhone(m.telefone)}
                                </span>
                              ) : contatoNotif ? (
                                <span
                                  className="text-xs text-amber-400 flex items-center gap-1"
                                  title="Notificação direcionada para familiar/responsável"
                                >
                                  <LinkIcon size={10} /> {contatoNotif.tipo}: {contatoNotif.nome} (
                                  {formatPhone(contatoNotif.telefone)})
                                </span>
                              ) : (
                                <span className="text-xs text-red-400/50 italic flex items-center gap-1">
                                  <PhoneOff size={10} /> Sem contato ativo
                                </span>
                              )}
                            </div>
                          )}
                        </div>

                        <div className="flex items-center gap-1.5 mt-3 sm:mt-0 self-end sm:self-auto shrink-0">
                          {m.telefone && (
                            <a
                              href={`https://wa.me/55${m.telefone.replace(/\D/g, '')}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={(e) => e.stopPropagation()}
                              className="p-2 rounded-lg text-emerald-400 bg-emerald-500/10 hover:bg-emerald-500 hover:text-white border border-emerald-500/30 transition-all"
                              title="Enviar mensagem no WhatsApp"
                            >
                              <MessageCircle size={15} />
                            </a>
                          )}

                          {m.instagram && (
                            <button
                              type="button"
                              onClick={async (e) => {
                                e.stopPropagation();
                                const handle = m.instagram!
                                  .trim()
                                  .replace(/^https?:\/\/(www\.)?instagram\.com\//i, '')
                                  .replace(/^@/, '')
                                  .replace(/\/.*$/, '');
                                if (!handle) return;
                                const primeiroNome = (m.nome || '').trim().split(' ')[0];
                                const saudacao = primeiroNome ? `Olá, ${primeiroNome}! ` : 'Olá! ';
                                try {
                                  await navigator.clipboard.writeText(saudacao);
                                  toast.success('Saudação copiada! Cole no Direct do Instagram.');
                                } catch {
                                  toast('Abrindo Direct do Instagram...');
                                }
                                window.open(`https://ig.me/m/${handle}`, '_blank', 'noopener,noreferrer');
                              }}
                              className="p-2 rounded-lg text-pink-400 bg-pink-500/10 hover:bg-pink-500 hover:text-white border border-pink-500/30 transition-all cursor-pointer"
                              title={`Abrir Direct no Instagram (${m.instagram})`}
                            >
                              <InstagramIcon size={15} />
                            </button>
                          )}

                          {(onToggleStatus || onExcluirMorador) && (
                            <div className="flex items-center gap-1.5 opacity-100 sm:opacity-0 group-hover:opacity-100 transition-opacity">
                              {onToggleStatus && (
                                <button
                                  type="button"
                                  onClick={(e) => handleToggleStatusClick(e, m)}
                                  disabled={isProcessandoStatus}
                                  className={clsx(
                                    'p-2 rounded-lg transition-colors border border-transparent disabled:opacity-50',
                                    !isInativo
                                      ? 'text-cosmic-light hover:text-amber-400 hover:bg-amber-400/10 hover:border-amber-400/30'
                                      : 'text-red-400 hover:text-brand-primary hover:bg-brand-primary/10 hover:border-brand-primary/30'
                                  )}
                                  title={!isInativo ? 'Inativar Morador' : 'Reativar Morador'}
                                >
                                  {isProcessandoStatus ? (
                                    <Loader2 size={16} className="animate-spin" />
                                  ) : !isInativo ? (
                                    <PowerOff size={16} />
                                  ) : (
                                    <Power size={16} className="animate-pulse" />
                                  )}
                                </button>
                              )}

                              {onExcluirMorador && (
                                <button
                                  type="button"
                                  onClick={(e) => handleExcluirClick(e, m)}
                                  disabled={isExcluindo}
                                  className="p-2 text-cosmic-light hover:text-red-400 hover:bg-red-400/10 rounded-lg transition-colors border border-transparent hover:border-red-400/30 disabled:opacity-50"
                                  title="Excluir Cadastro Definitivamente"
                                >
                                  {isExcluindo ? (
                                    <Loader2 size={16} className="animate-spin text-red-400" />
                                  ) : (
                                    <Trash2 size={16} />
                                  )}
                                </button>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <ConfirmModal {...confirmModalProps} />
          </motion.div>

          {renderNotificacao?.({
            isOpen: gavetaNotificacaoAberta,
            onClose: () => setGavetaNotificacaoAberta(false),
            moradoresSelecionados: moradoresSelecionadosLista,
            endereco,
          })}
        </div>
      )}
    </AnimatePresence>,
    document.body
  );
};

export default GavetaMoradores;
