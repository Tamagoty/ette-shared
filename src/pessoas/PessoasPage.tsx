// src/pessoas/PessoasPage.tsx
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { AnimatePresence } from 'framer-motion';
import {
  Loader2,
  UserPlus,
  Users,
  LayoutGrid,
  Table2,
  X,
} from 'lucide-react';
import { clsx } from 'clsx';
import toast from 'react-hot-toast';
import { SearchInput } from '../ui/SearchInput.js';
import { Button } from '../ui/Button.js';
import { ConfirmModal } from '../ui/ConfirmModal.js';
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
  /** Slot para ações extras na barra superior (ex: botão Google Sync, Exportar) */
  renderHeaderActions?: (ctx: { recarregar: () => void }) => React.ReactNode;
  /** Slot para ações em lote quando cards/linhas estão selecionados via Avatar */
  renderSelectionActions?: (ctx: {
    selectedIds: string[];
    selectedPessoas: PessoaCanonica[];
    clearSelection: () => void;
    recarregar: () => void;
  }) => React.ReactNode;
  /** Badges extras no PessoaCard */
  renderExtraBadges?: (pessoa: PessoaCanonica) => React.ReactNode;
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
  renderHeaderActions,
  renderSelectionActions,
  renderExtraBadges,
  renderExtraFormSections,
  detalhesExtraTabs = [],
  renderExtraDetalhesSections,
  renderDetalhesDrawer,
}) => {
  const [pessoas, setPessoas] = useState<PessoaCanonica[]>([]);
  const [tagsDisponiveis, setTagsDisponiveis] = useState<TagCanonica[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFiltro, setStatusFiltro] = useState<PessoaStatus | 'todos'>('ativo');
  const [tipoFiltro, setTipoFiltro] = useState<PessoaTipo | 'todos'>('todos');
  const [tagFiltroId, setTagFiltroId] = useState<string>('');
  const [viewMode, setViewMode] = useState<'cards' | 'table'>('cards');

  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(true);

  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  const [formAberto, setFormAberto] = useState(false);
  const [pessoaEditando, setPessoaEditando] = useState<PessoaCanonica | null>(null);
  const [pessoaDetalhes, setPessoaDetalhes] = useState<PessoaCanonica | null>(null);
  const [pessoaParaExcluir, setPessoaParaExcluir] = useState<PessoaCanonica | null>(null);
  const [isExcluindo, setIsExcluindo] = useState(false);

  const suportarSelecao = Boolean(renderSelectionActions);

  useEffect(() => {
    if (provider.listarTags) {
      provider
        .listarTags()
        .then((tags) => setTagsDisponiveis(tags || []))
        .catch(() => {});
    }
  }, [provider]);

  const carregarDados = useCallback(
    async (paginaAtual: number, limparLista: boolean) => {
      if (paginaAtual === 0) setIsLoading(true);
      else setIsLoadingMore(true);

      try {
        const res = await provider.listarPessoas({
          pagina: paginaAtual,
          termoBusca: searchTerm,
          itensPorPagina,
          status: statusFiltro,
          tipo: tipoFiltro,
          tagIds: tagFiltroId ? [tagFiltroId] : undefined,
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
    [provider, searchTerm, itensPorPagina, statusFiltro, tipoFiltro, tagFiltroId]
  );

  const recarregar = useCallback(() => {
    setPage(0);
    carregarDados(0, true);
  }, [carregarDados]);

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

  const statusOpcoes: Array<{ value: PessoaStatus | 'todos'; label: string }> = [
    { value: 'ativo', label: 'Ativos' },
    { value: 'inativo', label: 'Inativos' },
    ...(features.suportarStatusRemocao
      ? [{ value: 'pediu_remocao' as const, label: 'Remoção' }]
      : []),
    ...(features.suportarStatusBloqueado
      ? [{ value: 'bloqueado' as const, label: 'Bloqueados' }]
      : []),
    { value: 'todos', label: 'Todos' },
  ];

  const selectedPessoas = pessoas.filter((p) => p.id && selectedIds.has(p.id));

  return (
    <div className="space-y-5 animate-in fade-in slide-in-from-bottom-4 duration-500 min-w-0">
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
              onClick={() => {
                setPessoaEditando(null);
                setFormAberto(true);
              }}
            >
              {novoLabel}
            </Button>
          </div>
        </div>

        {/* Linha de Filtros */}
        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-cosmic-light/10">
          <div className="flex bg-cosmic-void/70 border border-cosmic-light/15 rounded-xl p-1">
            {statusOpcoes.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => setStatusFiltro(opt.value)}
                className={clsx(
                  'px-3 py-1 text-[11px] font-bold rounded-lg transition-all',
                  statusFiltro === opt.value
                    ? 'bg-brand-primary text-white shadow-sm'
                    : 'text-cosmic-light hover:text-surface-light'
                )}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {features.suportarPJ !== false && (
            <div className="flex bg-cosmic-void/70 border border-cosmic-light/15 rounded-xl p-1">
              {(['todos', 'pf', 'pj'] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setTipoFiltro(t)}
                  className={clsx(
                    'px-2.5 py-1 text-[11px] font-bold rounded-lg uppercase transition-all',
                    tipoFiltro === t
                      ? 'bg-brand-primary text-white shadow-sm'
                      : 'text-cosmic-light hover:text-surface-light'
                  )}
                >
                  {t === 'todos' ? 'PF/PJ' : t}
                </button>
              ))}
            </div>
          )}

          {tagsDisponiveis.length > 0 && (
            <select
              value={tagFiltroId}
              onChange={(e) => setTagFiltroId(e.target.value)}
              className="bg-cosmic-void/70 border border-cosmic-light/15 rounded-xl px-3 py-1.5 text-xs text-surface-light focus:outline-none focus:border-brand-primary"
            >
              <option value="">Todas as tags</option>
              {tagsDisponiveis.map((tag) => (
                <option key={tag.id} value={tag.id}>
                  {tag.emoji ? `${tag.emoji} ` : ''}
                  {tag.nome}
                </option>
              ))}
            </select>
          )}
        </div>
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
            />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 min-w-0">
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
                        renderExtraBadges={renderExtraBadges}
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
    </div>
  );
};

export default PessoasPage;
