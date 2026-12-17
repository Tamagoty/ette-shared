// src/enderecos/EnderecosPage.tsx
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { AnimatePresence } from 'framer-motion';
import { Loader2, Search, UserX } from 'lucide-react';
import { clsx } from 'clsx';
import toast from 'react-hot-toast';
import type { EnderecoBase, MoradorBase } from '../adapters/enderecoAdapter.js';
import { SearchInput } from '../ui/SearchInput.js';
import { ConfirmModal } from '../ui/ConfirmModal.js';
import { EnderecoCard } from './EnderecoCard.js';
import { ModalEditarLogradouro } from './ModalEditarLogradouro.js';
import { GavetaMoradores } from './GavetaMoradores.js';
import type { EnderecosDataProvider } from './types.js';

export interface EnderecosPageProps {
  provider: EnderecosDataProvider;
  /** Quantidade de itens por página no scroll infinito (padrão: 24) */
  itensPorPagina?: number;
  /** Placeholder do campo de busca */
  searchPlaceholder?: string;
  /** Texto exibido durante o carregamento inicial */
  loadingText?: string;
  /** Texto exibido quando nenhum endereço é encontrado */
  emptyText?: string;
  /** Exibe filtro de "removidos" na gaveta de moradores */
  suportarRemovidos?: boolean;
  /** Exibe filtros de telefone na gaveta de moradores */
  suportarFiltroTelefone?: boolean;
  /** Callback ao clicar no nome de um morador na gaveta */
  onAbrirPerfilMorador?: (morador: MoradorBase) => void | Promise<void>;
  /** Callback ao clicar em Notificar (quando não usar renderNotificacao) */
  onNotificarMoradores?: (moradoresSelecionados: MoradorBase[], endereco: EnderecoBase) => void;
  /** Slot opcional para renderizar gaveta/modal de notificação em massa */
  renderNotificacao?: (params: {
    isOpen: boolean;
    onClose: () => void;
    moradoresSelecionados: MoradorBase[];
    endereco: EnderecoBase;
  }) => React.ReactNode;
  /** Incrementar para forçar recarregamento da gaveta de moradores */
  moradoresRefreshKey?: number;
}

export const EnderecosPage: React.FC<EnderecosPageProps> = ({
  provider,
  itensPorPagina = 24,
  searchPlaceholder = 'Buscar por rua, bairro, CEP, cidade ou morador...',
  loadingText = 'Carregando endereços...',
  emptyText = 'Nenhum endereço encontrado para os filtros informados.',
  suportarRemovidos = false,
  suportarFiltroTelefone = true,
  onAbrirPerfilMorador,
  onNotificarMoradores,
  renderNotificacao,
  moradoresRefreshKey = 0,
}) => {
  const [enderecos, setEnderecos] = useState<EnderecoBase[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filtroSemMoradores, setFiltroSemMoradores] = useState(false);

  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);

  const [enderecoSelecionado, setEnderecoSelecionado] = useState<EnderecoBase | null>(null);
  const [logradouroEmEdicao, setLogradouroEmEdicao] = useState<EnderecoBase | null>(null);
  const [enderecoParaExcluir, setEnderecoParaExcluir] = useState<EnderecoBase | null>(null);
  const [isExcluindo, setIsExcluindo] = useState(false);

  const carregarDados = useCallback(
    async (paginaAtual: number, termo: string, limparLista: boolean, semMoradores: boolean) => {
      if (paginaAtual === 0) setIsLoading(true);
      else setIsLoadingMore(true);

      try {
        const { data, hasMore: temMais } = await provider.listarEnderecos({
          pagina: paginaAtual,
          termoBusca: termo,
          semMoradores,
          itensPorPagina,
        });

        if (limparLista) {
          setEnderecos(data || []);
        } else {
          setEnderecos((prev) => {
            const ids = new Set(prev.map((e) => e.id));
            return [...prev, ...(data || []).filter((e) => !ids.has(e.id))];
          });
        }
        setHasMore(temMais);
      } catch (err: any) {
        toast.error(err?.message || 'Erro ao buscar endereços.');
      } finally {
        setIsLoading(false);
        setIsLoadingMore(false);
      }
    },
    [provider, itensPorPagina]
  );

  useEffect(() => {
    const delay = setTimeout(() => {
      setPage(0);
      carregarDados(0, searchTerm, true, filtroSemMoradores);
    }, 450);
    return () => clearTimeout(delay);
  }, [searchTerm, filtroSemMoradores, carregarDados]);

  useEffect(() => {
    if (page > 0) {
      carregarDados(page, searchTerm, false, filtroSemMoradores);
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

  const confirmarExclusao = async () => {
    if (!enderecoParaExcluir?.id) return;

    setIsExcluindo(true);
    try {
      await provider.excluirLogradouro(enderecoParaExcluir.id);
      toast.success('Logradouro excluído com sucesso.');
      setEnderecos((prev) => prev.filter((e) => e.id !== enderecoParaExcluir.id));
      setEnderecoParaExcluir(null);
    } catch (err: any) {
      toast.error(err?.message || 'Erro ao excluir o logradouro.');
    } finally {
      setIsExcluindo(false);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 min-w-0">
      {/* Barra de Busca e Filtros */}
      <div className="bg-surface-dark/50 p-4 rounded-3xl border border-cosmic-light/10 shadow-sm flex flex-col md:flex-row gap-4 justify-between items-center min-w-0">
        <SearchInput
          value={searchTerm}
          onChange={setSearchTerm}
          placeholder={searchPlaceholder}
          isLoading={isLoading && page === 0}
          className="w-full md:w-[420px]"
        />

        <div className="flex gap-3 w-full md:w-auto">
          <button
            type="button"
            onClick={() => setFiltroSemMoradores(!filtroSemMoradores)}
            className={clsx(
              'flex-1 md:flex-none flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold transition-all whitespace-nowrap border',
              filtroSemMoradores
                ? 'bg-red-500/10 text-red-400 border-red-500/30 shadow-[0_0_10px_rgba(239,68,68,0.2)]'
                : 'bg-surface-dark text-cosmic-light/70 border-cosmic-light/20 hover:border-cosmic-light/50 hover:text-surface-light'
            )}
          >
            <UserX className="w-4 h-4" />
            <span>Ruas Vazias</span>
          </button>
        </div>
      </div>

      {/* Grid de Cards */}
      {isLoading && page === 0 ? (
        <div className="flex flex-col items-center justify-center h-64 text-brand-primary">
          <Loader2 className="w-10 h-10 animate-spin mb-4" />
          <p className="text-cosmic-light animate-pulse">{loadingText}</p>
        </div>
      ) : enderecos.length === 0 ? (
        <div className="flex flex-col items-center justify-center h-64 text-cosmic-light/60 bg-surface-dark/30 rounded-3xl border border-dashed border-cosmic-light/20 px-4 text-center">
          <Search className="w-12 h-12 mb-4 opacity-50" />
          <p className="text-lg">{emptyText}</p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,340px),1fr))] gap-4 min-w-0">
            {enderecos.map((endereco, index) => {
              const isLast = enderecos.length === index + 1;
              return (
                <div ref={isLast ? lastElementRef : null} key={endereco.id || index} className="h-full">
                  <EnderecoCard
                    endereco={endereco}
                    onVerMoradores={() => setEnderecoSelecionado(endereco)}
                    onEditar={() => setLogradouroEmEdicao(endereco)}
                    onExcluir={() => setEnderecoParaExcluir(endereco)}
                  />
                </div>
              );
            })}
          </div>
          {isLoadingMore && (
            <div className="flex justify-center py-6 text-brand-primary">
              <Loader2 className="w-8 h-8 animate-spin" />
            </div>
          )}
        </>
      )}

      {/* Gaveta de Moradores */}
      <GavetaMoradores
        isOpen={Boolean(enderecoSelecionado)}
        onClose={() => setEnderecoSelecionado(null)}
        endereco={enderecoSelecionado}
        listarMoradores={provider.listarMoradores}
        suportarRemovidos={suportarRemovidos}
        suportarFiltroTelefone={suportarFiltroTelefone}
        onAbrirPerfil={onAbrirPerfilMorador}
        onToggleStatus={
          provider.toggleStatusMorador
            ? async (m, novoAtivo) => {
                await provider.toggleStatusMorador!(m.id, novoAtivo);
              }
            : undefined
        }
        onExcluirMorador={
          provider.excluirMorador
            ? async (m) => {
                await provider.excluirMorador!(m.id);
              }
            : undefined
        }
        onNotificar={onNotificarMoradores}
        renderNotificacao={renderNotificacao}
        refreshKey={moradoresRefreshKey}
      />

      {/* Modal de Edição de Logradouro */}
      <AnimatePresence>
        {logradouroEmEdicao && (
          <ModalEditarLogradouro
            endereco={logradouroEmEdicao}
            onClose={() => setLogradouroEmEdicao(null)}
            onSave={provider.atualizarLogradouro}
            onSuccess={() => {
              setPage(0);
              carregarDados(0, searchTerm, true, filtroSemMoradores);
            }}
          />
        )}
      </AnimatePresence>

      {/* Modal de Confirmação de Exclusão */}
      <ConfirmModal
        isOpen={Boolean(enderecoParaExcluir)}
        onClose={() => setEnderecoParaExcluir(null)}
        onConfirm={confirmarExclusao}
        title="Excluir Logradouro?"
        message={
          <span>
            Tem certeza que deseja excluir{' '}
            <strong>&ldquo;{enderecoParaExcluir?.logradouro}&rdquo;</strong> dos registros? Esta
            ação é irreversível.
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

export default EnderecosPage;
