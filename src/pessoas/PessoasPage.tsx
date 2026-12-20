// src/pessoas/PessoasPage.tsx
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Loader2,
  UserPlus,
  Users,
  LayoutGrid,
  Table2,
  X,
  ArrowUp,
} from 'lucide-react';
import { clsx } from 'clsx';
import toast from 'react-hot-toast';
import { SearchInput } from '../ui/SearchInput.js';
import { Button } from '../ui/Button.js';
import { ConfirmModal } from '../ui/ConfirmModal.js';
import { IndiceAlfabetico } from '../ui/IndiceAlfabetico.js';
import type { EnderecoBase } from '../adapters/enderecoAdapter.js';
import { PessoaCard } from './components/PessoaCard.js';
import { PessoasTable } from './components/PessoasTable.js';
import { PessoaFormDrawer } from './components/PessoaFormDrawer.js';
import {
  PessoaDetalhesDrawer,
  type PessoaDetalhesTab,
} from './components/PessoaDetalhesDrawer.js';
import type {
  PessoaCanonica,
  PessoaStatus,
  PessoaTipo,
  PessoasDataProvider,
  PessoasFeatureFlags,
  TagCanonica,
} from './types.js';

export interface PessoasPageProps {
  provider: PessoasDataProvider;
  features?: PessoasFeatureFlags;
  itensPorPagina?: number;
  searchPlaceholder?: string;
  novoLabel?: string;
  loadingText?: string;
  emptyText?: string;
  /** Busca sugestões de logradouros para o FormEndereco interno */
  onBuscarSugestoesEndereco?: (termo: string) => Promise<EnderecoBase[]>;
  /** Busca empresas (PJ) cadastradas para vínculo profissional */
  onBuscarEmpresas?: (termo: string) => Promise<Array<{ id: string; nome: string; apelido?: string | null; isEmpresaPropria?: boolean }>>;
  /** Slot para ações extras na barra superior (ex: botão Google Sync, Exportar) */
  renderHeaderActions?: (ctx: { recarregar: () => void }) => React.ReactNode;
  /** Slot para filtros extras na mesma linha das Tags (ex: filtros de patente) */
  renderExtraFilters?: () => React.ReactNode;
  /** Slot para ações em lote quando cards/linhas estão selecionados via Avatar */
  renderSelectionActions?: (ctx: {
    selectedIds: string[];
    selectedPessoas: PessoaCanonica[];
    clearSelection: () => void;
    recarregar: () => void;
  }) => React.ReactNode;
  /** Badges antes do nome no PessoaCard (ex: patente) */
  renderBeforeName?: (pessoa: PessoaCanonica) => React.ReactNode;
  /** Badges extras no PessoaCard */
  renderExtraBadges?: (pessoa: PessoaCanonica) => React.ReactNode;
  /** Conteúdo exibido logo abaixo do Avatar no PessoaCard (ex: badge de perfil) */
  renderAfterAvatar?: (pessoa: PessoaCanonica) => React.ReactNode;
  /** Botões extras de ação no PessoaCard (hover) e na última coluna da PessoasTable */
  renderExtraActions?: (pessoa: PessoaCanonica) => React.ReactNode;
  /** Customização de borda/glow do PessoaCard */
  getCardBorderClass?: (pessoa: PessoaCanonica) => string | undefined;
  /** Customização da variante do Avatar no PessoaCard */
  getAvatarVariant?: (
    pessoa: PessoaCanonica
  ) => 'tripulante' | 'comandante' | 'dependente' | 'inativo' | 'bloqueado' | 'default' | undefined;
  /** Seções extras no PessoaFormDrawer */
  renderExtraFormSections?: (ctx: {
    pessoa: PessoaCanonica;
    onChange: (patch: Partial<PessoaCanonica>) => void;
  }) => React.ReactNode;
  /** Abas extras na PessoaDetalhesDrawer compartilhada */
  detalhesExtraTabs?: PessoaDetalhesTab[];
  /** Seções extras na aba Cadastro da PessoaDetalhesDrawer compartilhada */
  renderExtraDetalhesSections?: (pessoa: PessoaCanonica) => React.ReactNode;
  /** Válvula de escape: substitui a PessoaDetalhesDrawer padrão por uma gaveta customizada */
  renderDetalhesDrawer?: (ctx: {
    isOpen: boolean;
    pessoa: PessoaCanonica | null;
    onClose: () => void;
    onEditar: (pessoa: PessoaCanonica) => void;
    recarregar: () => void;
  }) => React.ReactNode;
  /** Permite abrir a ficha de detalhes de um ID específico vindo de outra rota (ex: EnderecosPage) */
  abrirDetalhesId?: string | null;
  onLimparAbrirDetalhesId?: () => void;
  /** Chave incremental opcional para forçar recarregamento externo de tags e pessoas */
  refreshKey?: number;
  /** Contadores opcionais exibidos no canto superior direito de cada botão de status */
  statusCounts?: Partial<Record<PessoaStatus, number>>;
  /** Letras iniciais disponíveis para destaque na régua alfabética A–Z */
  letrasDisponiveis?: string[];
}

export const PessoasPage: React.FC<PessoasPageProps> = ({
  provider,
  features = {},
  itensPorPagina = 24,
  searchPlaceholder = 'Buscar por nome, apelido, CPF/CNPJ, telefone ou e-mail...',
  novoLabel = 'Nova Pessoa',
  loadingText = 'Carregando cadastros...',
  emptyText = 'Nenhuma pessoa encontrada para os filtros informados.',
  onBuscarSugestoesEndereco,
  onBuscarEmpresas,
  renderHeaderActions,
  renderExtraFilters,
  renderSelectionActions,
  renderBeforeName,
  renderExtraBadges,
  renderAfterAvatar,
  renderExtraActions,
  getCardBorderClass,
  getAvatarVariant,
  renderExtraFormSections,
  detalhesExtraTabs = [],
  renderExtraDetalhesSections,
  renderDetalhesDrawer,
  abrirDetalhesId,
  onLimparAbrirDetalhesId,
  refreshKey = 0,
  statusCounts,
  letrasDisponiveis,
}) => {
  const [pessoas, setPessoas] = useState<PessoaCanonica[]>([]);
  const [tagsDisponiveis, setTagsDisponiveis] = useState<TagCanonica[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);

  const statusDisponiveis: PessoaStatus[] = [
    'ativo',
    'inativo',
    ...(features.suportarStatusBloqueado ? (['bloqueado'] as const) : []),
    ...(features.suportarStatusRemocao ? (['pediu_remocao'] as const) : []),
  ];

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFiltros, setStatusFiltros] = useState<PessoaStatus[]>(() => [...statusDisponiveis]);
  const [tiposFiltro, setTiposFiltro] = useState<PessoaTipo[]>(['pf', 'pj']);
  const [tagsFiltroIds, setTagsFiltroIds] = useState<string[]>([]);
  const [letraInicial, setLetraInicial] = useState<string | null>(null);
  const [mostrarTopo, setMostrarTopo] = useState(false);
  const [viewMode, setViewMode] = useState<'cards' | 'table'>('cards');

  // Monitora scroll do container principal (#conteudo-principal) ou window para exibir botão "voltar ao topo"
  useEffect(() => {
    const mainEl = document.getElementById('conteudo-principal');
    const getScrollTop = () => (mainEl ? mainEl.scrollTop : window.scrollY);
    const onScroll = () => setMostrarTopo(getScrollTop() > 300);

    onScroll();
    if (mainEl) {
      mainEl.addEventListener('scroll', onScroll, { passive: true });
      return () => mainEl.removeEventListener('scroll', onScroll);
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleVoltarAoTopo = useCallback(() => {
    const mainEl = document.getElementById('conteudo-principal');
    if (mainEl) {
      mainEl.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  const handleSelecionarLetra = useCallback(
    (letra: string | null) => {
      setLetraInicial(letra);
      setPage(0);
      handleVoltarAoTopo();
    },
    [handleVoltarAoTopo]
  );

  const toggleStatusFiltro = (s: PessoaStatus) => {
    setStatusFiltros((prev) => {
      if (prev.includes(s)) {
        if (prev.length === 1) return prev;
        return prev.filter((item) => item !== s);
      }
      return [...prev, s];
    });
  };

  const toggleTipoFiltro = (t: PessoaTipo) => {
    setTiposFiltro((prev) => {
      if (prev.includes(t)) {
        if (prev.length === 1) return prev;
        return prev.filter((item) => item !== t);
      }
      return [...prev, t];
    });
  };

  const toggleTagFiltro = (tagId: string) => {
    setTagsFiltroIds((prev) =>
      prev.includes(tagId) ? prev.filter((id) => id !== tagId) : [...prev, tagId]
    );
  };

  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(true);

  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  const [formAberto, setFormAberto] = useState(false);
  const [pessoaEditando, setPessoaEditando] = useState<PessoaCanonica | null>(null);
  const [pessoaDetalhes, setPessoaDetalhes] = useState<PessoaCanonica | null>(null);
  const [pessoaParaExcluir, setPessoaParaExcluir] = useState<PessoaCanonica | null>(null);
  const [isExcluindo, setIsExcluindo] = useState(false);

  const suportarSelecao = Boolean(renderSelectionActions);

  const recarregarTags = useCallback(() => {
    if (provider.listarTags) {
      provider
        .listarTags()
        .then((tags) => setTagsDisponiveis(tags || []))
        .catch(() => {});
    }
  }, [provider]);

  useEffect(() => {
    recarregarTags();
  }, [recarregarTags, refreshKey]);

  const carregarDados = useCallback(
    async (paginaAtual: number, limparLista: boolean) => {
      if (paginaAtual === 0) setIsLoading(true);
      else setIsLoadingMore(true);

      try {
        const tipoParam: PessoaTipo | 'todos' =
          tiposFiltro.length === 1 ? tiposFiltro[0] : 'todos';

        const res = await provider.listarPessoas({
          pagina: paginaAtual,
          termoBusca: searchTerm,
          itensPorPagina,
          status: statusFiltros,
          tipo: tipoParam,
          tagIds: tagsFiltroIds.length > 0 ? tagsFiltroIds : undefined,
          letraInicial,
        });

        if (limparLista) {
          setPessoas(res.data || []);
        } else {
          setPessoas((prev) => {
            const ids = new Set(prev.map((p) => p.id));
            return [...prev, ...(res.data || []).filter((p) => !ids.has(p.id))];
          });
        }
        setHasMore(res.hasMore);
      } catch (err: any) {
        toast.error(err?.message || 'Erro ao carregar cadastros.');
      } finally {
        setIsLoading(false);
        setIsLoadingMore(false);
      }
    },
    [provider, searchTerm, itensPorPagina, statusFiltros.join(','), tiposFiltro.join(','), tagsFiltroIds.join(','), letraInicial]
  );

  const recarregar = useCallback(() => {
    setPage(0);
    recarregarTags();
    carregarDados(0, true);
  }, [carregarDados, recarregarTags]);

  useEffect(() => {
    if (refreshKey > 0) {
      recarregar();
    }
  }, [refreshKey]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (abrirDetalhesId && provider.obterPessoaPorId) {
      provider
        .obterPessoaPorId(abrirDetalhesId)
        .then((p) => {
          if (p) setPessoaDetalhes(p);
        })
        .finally(() => {
          onLimparAbrirDetalhesId?.();
        });
    }
  }, [abrirDetalhesId, provider, onLimparAbrirDetalhesId]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setPage(0);
      carregarDados(0, true);
    }, 400);
    return () => clearTimeout(timer);
  }, [carregarDados]);

  useEffect(() => {
    if (page > 0) {
      carregarDados(page, false);
    }
  }, [page]); // eslint-disable-line react-hooks/exhaustive-deps

  const observer = useRef<IntersectionObserver | null>(null);
  const lastElementRef = useCallback(
    (node: HTMLDivElement | null) => {
      if (isLoading || isLoadingMore) return;
      if (observer.current) observer.current.disconnect();
      observer.current = new IntersectionObserver(
        (entries) => {
          if (entries[0].isIntersecting && hasMore) {
            setPage((prev) => prev + 1);
          }
        },
        { rootMargin: '200px' }
      );
      if (node) observer.current.observe(node);
    },
    [isLoading, isLoadingMore, hasMore]
  );

  const handleToggleSelect = (p: PessoaCanonica) => {
    if (!p.id) return;
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(p.id!)) next.delete(p.id!);
      else next.add(p.id!);
      return next;
    });
  };

  const handleToggleStatus = async (p: PessoaCanonica, novoAtivo: boolean) => {
    if (!p.id || !provider.toggleStatusPessoa) return;
    try {
      await provider.toggleStatusPessoa(p.id, novoAtivo);
      setPessoas((prev) =>
        prev.map((item) =>
          item.id === p.id
            ? { ...item, ativo: novoAtivo, status: novoAtivo ? 'ativo' : 'inativo' }
            : item
        )
      );
      if (pessoaDetalhes?.id === p.id) {
        setPessoaDetalhes((prev) =>
          prev
            ? { ...prev, ativo: novoAtivo, status: novoAtivo ? 'ativo' : 'inativo' }
            : null
        );
      }
    } catch (err: any) {
      toast.error(err?.message || 'Erro ao alterar status.');
    }
  };

  const handleAbrirEditar = async (p: PessoaCanonica) => {
    setPessoaDetalhes(null);
    if (p.id && provider.obterPessoaPorId) {
      try {
        const completa = await provider.obterPessoaPorId(p.id);
        setPessoaEditando(completa || p);
      } catch {
        setPessoaEditando(p);
      }
    } else {
      setPessoaEditando(p);
    }
    setFormAberto(true);
  };

  const handleAbrirDetalhes = async (p: PessoaCanonica) => {
    if (p.id && provider.obterPessoaPorId) {
      setPessoaDetalhes(p);
      try {
        const completa = await provider.obterPessoaPorId(p.id);
        if (completa) setPessoaDetalhes(completa);
      } catch {
        // mantém dados parciais já abertos
      }
    } else {
      setPessoaDetalhes(p);
    }
  };

  const handleSalvar = async (dados: PessoaCanonica) => {
    await provider.salvarPessoa(dados);
    toast.success(dados.id ? 'Cadastro atualizado!' : 'Cadastro criado com sucesso!');
    recarregar();
  };

  const confirmarExclusao = async () => {
    if (!pessoaParaExcluir?.id || !provider.excluirPessoa) return;
    setIsExcluindo(true);
    try {
      await provider.excluirPessoa(pessoaParaExcluir.id);
      toast.success('Cadastro excluído com sucesso.');
      setPessoas((prev) => prev.filter((p) => p.id !== pessoaParaExcluir.id));
      if (pessoaDetalhes?.id === pessoaParaExcluir.id) setPessoaDetalhes(null);
      setPessoaParaExcluir(null);
    } catch (err: any) {
      toast.error(err?.message || 'Erro ao excluir cadastro.');
    } finally {
      setIsExcluindo(false);
    }
  };

  const statusOpcoes: Array<{
    value: PessoaStatus;
    label: string;
    activeClass: string;
    badgeActiveClass: string;
  }> = [
    {
      value: 'ativo',
      label: 'Ativos',
      activeClass:
        'bg-emerald-500/20 text-emerald-300 border-emerald-500/60 shadow-[0_0_10px_rgba(16,185,129,0.25)]',
      badgeActiveClass: 'bg-cosmic-void border-emerald-500/60 text-emerald-300',
    },
    {
      value: 'inativo',
      label: 'Inativos',
      activeClass:
        'bg-red-500/20 text-red-300 border-red-500/60 shadow-[0_0_10px_rgba(239,68,68,0.25)]',
      badgeActiveClass: 'bg-cosmic-void border-red-500/60 text-red-300',
    },
    ...(features.suportarStatusBloqueado
      ? [
          {
            value: 'bloqueado' as const,
            label: 'Bloqueados',
            activeClass:
              'bg-orange-500/20 text-orange-300 border-orange-500/70 animate-pulse shadow-[0_0_12px_rgba(249,115,22,0.35)]',
            badgeActiveClass: 'bg-cosmic-void border-orange-500/70 text-orange-300',
          },
        ]
      : []),
    ...(features.suportarStatusRemocao
      ? [
          {
            value: 'pediu_remocao' as const,
            label: 'Remoção',
            activeClass:
              'bg-amber-500/20 text-amber-300 border-amber-500/60 shadow-[0_0_10px_rgba(245,158,11,0.25)]',
            badgeActiveClass: 'bg-cosmic-void border-amber-500/60 text-amber-300',
          },
        ]
      : []),
  ];

  const selectedPessoas = pessoas.filter((p) => p.id && selectedIds.has(p.id));

  return (
    <div
      className={clsx(
        'space-y-5 animate-in fade-in slide-in-from-bottom-4 duration-500 min-w-0',
        features.suportarIndiceAlfabetico && 'pr-9 sm:pr-12'
      )}
    >
      {/* Toolbar Principal */}
      <div className="bg-surface-dark/50 p-4 rounded-3xl border border-cosmic-light/10 shadow-sm space-y-3">
        <div className="flex flex-col md:flex-row gap-3 justify-between items-stretch md:items-center">
          <SearchInput
            value={searchTerm}
            onChange={setSearchTerm}
            placeholder={searchPlaceholder}
            isLoading={isLoading && page === 0}
            className="w-full md:w-[420px]"
          />

          <div className="flex flex-wrap items-center gap-2 justify-end">
            {/* Filtros de Status (Ativos / Inativos) na mesma linha */}
            <div
              className={clsx(
                'flex flex-wrap items-center bg-cosmic-void/70 border border-cosmic-light/15 rounded-xl',
                statusCounts ? 'gap-2.5 p-1.5 pt-2 pr-2.5' : 'gap-1 p-1'
              )}
            >
              {statusOpcoes.map((opt) => {
                const ativo = statusFiltros.includes(opt.value);
                const count = statusCounts?.[opt.value];
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => toggleStatusFiltro(opt.value)}
                    className={clsx(
                      'relative px-2.5 py-1 text-[11px] font-bold rounded-lg border transition-all cursor-pointer',
                      ativo
                        ? opt.activeClass
                        : 'border-transparent text-cosmic-light/60 hover:text-surface-light'
                    )}
                  >
                    {opt.label}
                    {typeof count === 'number' && (
                      <span
                        className={clsx(
                          'absolute -top-2 -right-2 min-w-[18px] h-[16px] px-1 rounded-full flex items-center justify-center text-[9px] font-bold font-mono border leading-none shadow-sm',
                          ativo
                            ? opt.badgeActiveClass
                            : 'bg-surface-dark border-cosmic-light/20 text-cosmic-light/70'
                        )}
                      >
                        {count}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {features.suportarPJ !== false && (
              <div className="flex items-center gap-1 bg-cosmic-void/70 border border-cosmic-light/15 rounded-xl p-1">
                {(['pf', 'pj'] as const).map((t) => {
                  const ativo = tiposFiltro.includes(t);
                  return (
                    <button
                      key={t}
                      type="button"
                      onClick={() => toggleTipoFiltro(t)}
                      className={clsx(
                        'px-2.5 py-1 text-[11px] font-bold rounded-lg uppercase border transition-all cursor-pointer',
                        ativo
                          ? t === 'pj'
                            ? 'bg-indigo-500/20 text-indigo-300 border-indigo-500/60 shadow-sm'
                            : 'bg-brand-primary/20 text-brand-primary border-brand-primary/60 shadow-sm'
                          : 'border-transparent text-cosmic-light/60 hover:text-surface-light'
                      )}
                    >
                      {t}
                    </button>
                  );
                })}
              </div>
            )}

            {renderHeaderActions?.({ recarregar })}

            {features.suportarModoTabela && (
              <div className="flex bg-cosmic-void/70 border border-cosmic-light/15 rounded-xl p-1">
                <button
                  type="button"
                  onClick={() => setViewMode('cards')}
                  title="Visualização em Cards"
                  className={clsx(
                    'p-2 rounded-lg transition-all',
                    viewMode === 'cards'
                      ? 'bg-brand-primary text-white shadow-sm'
                      : 'text-cosmic-light hover:text-surface-light'
                  )}
                >
                  <LayoutGrid className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('table')}
                  title="Visualização em Tabela (Excel)"
                  className={clsx(
                    'p-2 rounded-lg transition-all',
                    viewMode === 'table'
                      ? 'bg-brand-primary text-white shadow-sm'
                      : 'text-cosmic-light hover:text-surface-light'
                  )}
                >
                  <Table2 className="w-4 h-4" />
                </button>
              </div>
            )}

            <Button
              variant="brand"
              icon={<UserPlus className="w-4 h-4" />}
              title={novoLabel || 'Novo cadastro'}
              className={!novoLabel ? '!px-3' : undefined}
              onClick={() => {
                setPessoaEditando(null);
                setFormAberto(true);
              }}
            >
              {novoLabel || null}
            </Button>
          </div>
        </div>

        {/* Linha de Filtros Extras (ex: Patentes) + Carrossel Horizontal de Tags */}
        {(tagsDisponiveis.length > 0 || renderExtraFilters || letraInicial) && (
          <div
            className="flex items-center gap-1.5 overflow-x-auto pt-2 pb-1.5 border-t border-cosmic-light/10 scroll-smooth touch-pan-x [scrollbar-width:thin] [scrollbar-color:rgba(59,189,217,0.28)_transparent] [&::-webkit-scrollbar]:h-1.5 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:bg-cosmic-light/25 [&::-webkit-scrollbar-thumb]:rounded-full"
          >
            {renderExtraFilters?.()}
            {letraInicial && (
              <button
                type="button"
                onClick={() => handleSelecionarLetra(null)}
                className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1 rounded-xl text-[11px] font-bold border border-brand-primary/50 bg-brand-primary/20 text-brand-primary hover:bg-brand-primary/30 transition-all cursor-pointer whitespace-nowrap"
                title="Limpar filtro de letra inicial"
              >
                <span>Letra: {letraInicial}</span>
                <X className="w-3 h-3" />
              </button>
            )}
            {tagsFiltroIds.length > 0 && (
              <button
                type="button"
                onClick={() => setTagsFiltroIds([])}
                className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1 rounded-xl text-[11px] font-bold border border-red-500/40 bg-red-500/10 text-red-300 hover:bg-red-500/20 transition-all cursor-pointer"
              >
                <X className="w-3 h-3" /> Limpar ({tagsFiltroIds.length})
              </button>
            )}
            {tagsDisponiveis.map((tag) => {
              const ativa = tagsFiltroIds.includes(tag.id);
              const corHex = (tag.cor || '').trim().replace('#', '');
              let isDark = false;
              if (/^[0-9a-fA-F]{3}$|^[0-9a-fA-F]{6}$/.test(corHex)) {
                const fh = corHex.length === 3 ? corHex.split('').map((c) => c + c).join('') : corHex;
                const lum =
                  0.2126 * (parseInt(fh.slice(0, 2), 16) / 255) +
                  0.7152 * (parseInt(fh.slice(2, 4), 16) / 255) +
                  0.0722 * (parseInt(fh.slice(4, 6), 16) / 255);
                isDark = lum < 0.18;
              }
              return (
                <button
                  key={tag.id}
                  type="button"
                  onClick={() => toggleTagFiltro(tag.id)}
                  style={
                    ativa && tag.cor
                      ? isDark
                        ? {
                            borderColor: 'rgba(156, 163, 175, 0.7)',
                            backgroundColor: 'rgba(255, 255, 255, 0.14)',
                            color: '#F3F4F6',
                          }
                        : {
                            borderColor: tag.cor,
                            backgroundColor: `${tag.cor}28`,
                            color: tag.cor,
                          }
                      : undefined
                  }
                  className={clsx(
                    'shrink-0 inline-flex items-center gap-1.5 px-3 py-1 rounded-xl text-[11px] font-bold border transition-all cursor-pointer whitespace-nowrap',
                    ativa
                      ? 'bg-brand-primary/20 border-brand-primary text-brand-primary shadow-sm'
                      : 'bg-cosmic-void/60 border-cosmic-light/15 text-cosmic-light/80 hover:text-surface-light hover:border-cosmic-light/35'
                  )}
                >
                  {(tag.emoji || tag.icone) && <span>{tag.emoji || tag.icone}</span>}
                  <span>{tag.nome}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Barra de Ações em Lote (Seleção via Avatar) */}
      {suportarSelecao && selectedIds.size > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 bg-brand-primary/10 border border-brand-primary/30 rounded-2xl px-4 py-3">
          <div className="flex items-center gap-2 text-sm font-bold text-surface-light">
            <span>{selectedIds.size} selecionado(s)</span>
            <button
              type="button"
              onClick={() => setSelectedIds(new Set())}
              className="text-xs text-cosmic-light hover:text-white inline-flex items-center gap-1 ml-2"
            >
              <X className="w-3.5 h-3.5" /> Limpar
            </button>
          </div>
          <div className="flex items-center gap-2">
            {renderSelectionActions?.({
              selectedIds: Array.from(selectedIds),
              selectedPessoas,
              clearSelection: () => setSelectedIds(new Set()),
              recarregar,
            })}
          </div>
        </div>
      )}

      {/* Resultados */}
      {isLoading && page === 0 ? (
        <div className="flex flex-col items-center justify-center h-64 text-brand-primary">
          <Loader2 className="w-10 h-10 animate-spin mb-4" />
          <p className="text-cosmic-light animate-pulse">{loadingText}</p>
        </div>
      ) : pessoas.length === 0 ? (
        <div className="flex flex-col items-center justify-center h-64 text-cosmic-light/60 bg-surface-dark/30 rounded-3xl border border-dashed border-cosmic-light/20 px-4 text-center">
          <Users className="w-12 h-12 mb-4 opacity-50" />
          <p className="text-lg">{emptyText}</p>
        </div>
      ) : (
        <>
          {viewMode === 'table' && features.suportarModoTabela ? (
            <PessoasTable
              pessoas={pessoas}
              onClickDetalhes={handleAbrirDetalhes}
              onEditar={handleAbrirEditar}
              onToggleStatus={provider.toggleStatusPessoa ? handleToggleStatus : undefined}
              onExcluir={provider.excluirPessoa ? setPessoaParaExcluir : undefined}
              selectedIds={suportarSelecao ? selectedIds : undefined}
              onToggleSelect={suportarSelecao ? handleToggleSelect : undefined}
              mostrarColunaPix={Boolean(features.suportarPix)}
              renderExtraActions={renderExtraActions}
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 2xl:grid-cols-3 gap-4 min-w-0">
              <AnimatePresence>
                {pessoas.map((pessoa, index) => {
                  const isLast = pessoas.length === index + 1;
                  return (
                    <div
                      ref={isLast ? lastElementRef : null}
                      key={pessoa.id || index}
                      className="h-full"
                    >
                      <PessoaCard
                        pessoa={pessoa}
                        onClickDetalhes={handleAbrirDetalhes}
                        onEditar={handleAbrirEditar}
                        onToggleStatus={
                          provider.toggleStatusPessoa ? handleToggleStatus : undefined
                        }
                        onExcluir={provider.excluirPessoa ? setPessoaParaExcluir : undefined}
                        selected={Boolean(pessoa.id && selectedIds.has(pessoa.id))}
                        onToggleSelect={suportarSelecao ? handleToggleSelect : undefined}
                        mostrarBadgeTipo={features.suportarPJ !== false}
                        renderBeforeName={renderBeforeName}
                        renderExtraBadges={renderExtraBadges}
                        renderAfterAvatar={renderAfterAvatar}
                        renderExtraActions={renderExtraActions}
                        getCardBorderClass={getCardBorderClass}
                        getAvatarVariant={getAvatarVariant}
                      />
                    </div>
                  );
                })}
              </AnimatePresence>
            </div>
          )}

          {hasMore && viewMode === 'table' && (
            <div ref={lastElementRef} className="h-8" />
          )}

          {isLoadingMore && (
            <div className="flex justify-center py-6 text-brand-primary">
              <Loader2 className="w-8 h-8 animate-spin" />
            </div>
          )}
        </>
      )}

      {/* Gaveta de Formulário */}
      <PessoaFormDrawer
        isOpen={formAberto}
        onClose={() => setFormAberto(false)}
        pessoaInicial={pessoaEditando}
        features={features}
        tagsDisponiveis={tagsDisponiveis}
        onSave={handleSalvar}
        onBuscarSugestoesEndereco={onBuscarSugestoesEndereco}
        onBuscarEmpresas={onBuscarEmpresas}
        onUploadAvatar={provider.uploadAvatar}
        onCreateTag={
          provider.criarTag
            ? async (nome) => {
                const nova = await provider.criarTag!(nome);
                setTagsDisponiveis((prev) =>
                  prev.some((t) => t.id === nova.id) ? prev : [...prev, nova]
                );
                return nova;
              }
            : undefined
        }
        renderExtraFormSections={renderExtraFormSections}
      />

      {/* Gaveta de Detalhes (Padrão Compartilhada ou Customizada via válvula de escape) */}
      {renderDetalhesDrawer ? (
        renderDetalhesDrawer({
          isOpen: Boolean(pessoaDetalhes),
          pessoa: pessoaDetalhes,
          onClose: () => setPessoaDetalhes(null),
          onEditar: handleAbrirEditar,
          recarregar,
        })
      ) : (
        <PessoaDetalhesDrawer
          isOpen={Boolean(pessoaDetalhes)}
          onClose={() => setPessoaDetalhes(null)}
          pessoa={pessoaDetalhes}
          onEditar={handleAbrirEditar}
          onToggleStatus={provider.toggleStatusPessoa ? handleToggleStatus : undefined}
          onExcluir={provider.excluirPessoa ? setPessoaParaExcluir : undefined}
          extraTabs={detalhesExtraTabs}
          renderExtraSections={renderExtraDetalhesSections}
        />
      )}

      {/* Confirmação de Exclusão */}
      <ConfirmModal
        isOpen={Boolean(pessoaParaExcluir)}
        onClose={() => setPessoaParaExcluir(null)}
        onConfirm={confirmarExclusao}
        title="Excluir Cadastro?"
        message={
          <span>
            Tem certeza que deseja excluir{' '}
            <strong>&ldquo;{pessoaParaExcluir?.nome}&rdquo;</strong>? Esta ação é irreversível.
          </span>
        }
        confirmText="Excluir"
        cancelText="Cancelar"
        variant="danger"
        isLoading={isExcluindo}
      />

      {/* Régua Alfabética A–Z estilo agenda de contatos */}
      {features.suportarIndiceAlfabetico && (
        <IndiceAlfabetico
          letraAtiva={letraInicial}
          letrasDisponiveis={letrasDisponiveis}
          onSelecionarLetra={handleSelecionarLetra}
        />
      )}

      {/* Botão flutuante discreto para voltar ao topo */}
      <AnimatePresence>
        {mostrarTopo && (
          <motion.button
            type="button"
            initial={{ opacity: 0, scale: 0.85, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.85, y: 10 }}
            transition={{ duration: 0.18 }}
            onClick={handleVoltarAoTopo}
            className={clsx(
              'fixed bottom-6 z-40 p-2.5 rounded-full bg-surface-dark/90 hover:bg-brand-primary/20 text-cosmic-light hover:text-brand-primary border border-cosmic-light/25 hover:border-brand-primary/50 backdrop-blur-md shadow-lg transition-colors cursor-pointer',
              features.suportarIndiceAlfabetico ? 'right-12 sm:right-14' : 'right-5 sm:right-6'
            )}
            title="Voltar ao início da tela"
            aria-label="Voltar ao início da tela"
          >
            <ArrowUp size={16} />
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
};

export default PessoasPage;
