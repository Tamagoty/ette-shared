import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
// src/enderecos/EnderecosPage.tsx
import { useState, useEffect, useRef, useCallback } from 'react';
import { AnimatePresence } from 'framer-motion';
import { Loader2, Search, UserX } from 'lucide-react';
import { clsx } from 'clsx';
import toast from 'react-hot-toast';
import { SearchInput } from '../ui/SearchInput.js';
import { ConfirmModal } from '../ui/ConfirmModal.js';
import { EnderecoCard } from './EnderecoCard.js';
import { ModalEditarLogradouro } from './ModalEditarLogradouro.js';
import { GavetaMoradores } from './GavetaMoradores.js';
export const EnderecosPage = ({ provider, itensPorPagina = 24, searchPlaceholder = 'Buscar por rua, bairro, CEP, cidade ou morador...', loadingText = 'Carregando endereços...', emptyText = 'Nenhum endereço encontrado para os filtros informados.', suportarRemovidos = false, suportarFiltroTelefone = true, onAbrirPerfilMorador, onNotificarMoradores, renderNotificacao, moradoresRefreshKey = 0, }) => {
    const [enderecos, setEnderecos] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [filtroSemMoradores, setFiltroSemMoradores] = useState(false);
    const [page, setPage] = useState(0);
    const [hasMore, setHasMore] = useState(true);
    const [isLoadingMore, setIsLoadingMore] = useState(false);
    const [enderecoSelecionado, setEnderecoSelecionado] = useState(null);
    const [logradouroEmEdicao, setLogradouroEmEdicao] = useState(null);
    const [enderecoParaExcluir, setEnderecoParaExcluir] = useState(null);
    const [isExcluindo, setIsExcluindo] = useState(false);
    const carregarDados = useCallback(async (paginaAtual, termo, limparLista, semMoradores) => {
        if (paginaAtual === 0)
            setIsLoading(true);
        else
            setIsLoadingMore(true);
        try {
            const { data, hasMore: temMais } = await provider.listarEnderecos({
                pagina: paginaAtual,
                termoBusca: termo,
                semMoradores,
                itensPorPagina,
            });
            if (limparLista) {
                setEnderecos(data || []);
            }
            else {
                setEnderecos((prev) => {
                    const ids = new Set(prev.map((e) => e.id));
                    return [...prev, ...(data || []).filter((e) => !ids.has(e.id))];
                });
            }
            setHasMore(temMais);
        }
        catch (err) {
            toast.error(err?.message || 'Erro ao buscar endereços.');
        }
        finally {
            setIsLoading(false);
            setIsLoadingMore(false);
        }
    }, [provider, itensPorPagina]);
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
    const observer = useRef(null);
    const lastElementRef = useCallback((node) => {
        if (isLoading || isLoadingMore)
            return;
        if (observer.current)
            observer.current.disconnect();
        observer.current = new IntersectionObserver((entries) => {
            if (entries[0].isIntersecting && hasMore) {
                setPage((prev) => prev + 1);
            }
        }, { rootMargin: '200px' });
        if (node)
            observer.current.observe(node);
    }, [isLoading, isLoadingMore, hasMore]);
    const confirmarExclusao = async () => {
        if (!enderecoParaExcluir?.id)
            return;
        setIsExcluindo(true);
        try {
            await provider.excluirLogradouro(enderecoParaExcluir.id);
            toast.success('Logradouro excluído com sucesso.');
            setEnderecos((prev) => prev.filter((e) => e.id !== enderecoParaExcluir.id));
            setEnderecoParaExcluir(null);
        }
        catch (err) {
            toast.error(err?.message || 'Erro ao excluir o logradouro.');
        }
        finally {
            setIsExcluindo(false);
        }
    };
    return (_jsxs("div", { className: "space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500 min-w-0", children: [_jsxs("div", { className: "bg-surface-dark/50 p-4 rounded-3xl border border-cosmic-light/10 shadow-sm flex flex-col md:flex-row gap-4 justify-between items-center min-w-0", children: [_jsx(SearchInput, { value: searchTerm, onChange: setSearchTerm, placeholder: searchPlaceholder, isLoading: isLoading && page === 0, className: "w-full md:w-[420px]" }), _jsx("div", { className: "flex gap-3 w-full md:w-auto", children: _jsxs("button", { type: "button", onClick: () => setFiltroSemMoradores(!filtroSemMoradores), className: clsx('flex-1 md:flex-none flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold transition-all whitespace-nowrap border', filtroSemMoradores
                                ? 'bg-red-500/10 text-red-400 border-red-500/30 shadow-[0_0_10px_rgba(239,68,68,0.2)]'
                                : 'bg-surface-dark text-cosmic-light/70 border-cosmic-light/20 hover:border-cosmic-light/50 hover:text-surface-light'), children: [_jsx(UserX, { className: "w-4 h-4" }), _jsx("span", { children: "Ruas Vazias" })] }) })] }), isLoading && page === 0 ? (_jsxs("div", { className: "flex flex-col items-center justify-center h-64 text-brand-primary", children: [_jsx(Loader2, { className: "w-10 h-10 animate-spin mb-4" }), _jsx("p", { className: "text-cosmic-light animate-pulse", children: loadingText })] })) : enderecos.length === 0 ? (_jsxs("div", { className: "flex flex-col items-center justify-center h-64 text-cosmic-light/60 bg-surface-dark/30 rounded-3xl border border-dashed border-cosmic-light/20 px-4 text-center", children: [_jsx(Search, { className: "w-12 h-12 mb-4 opacity-50" }), _jsx("p", { className: "text-lg", children: emptyText })] })) : (_jsxs(_Fragment, { children: [_jsx("div", { className: "grid grid-cols-[repeat(auto-fill,minmax(min(100%,340px),1fr))] gap-4 min-w-0", children: enderecos.map((endereco, index) => {
                            const isLast = enderecos.length === index + 1;
                            return (_jsx("div", { ref: isLast ? lastElementRef : null, className: "h-full", children: _jsx(EnderecoCard, { endereco: endereco, onVerMoradores: () => setEnderecoSelecionado(endereco), onEditar: () => setLogradouroEmEdicao(endereco), onExcluir: () => setEnderecoParaExcluir(endereco) }) }, endereco.id || index));
                        }) }), isLoadingMore && (_jsx("div", { className: "flex justify-center py-6 text-brand-primary", children: _jsx(Loader2, { className: "w-8 h-8 animate-spin" }) }))] })), _jsx(GavetaMoradores, { isOpen: Boolean(enderecoSelecionado), onClose: () => setEnderecoSelecionado(null), endereco: enderecoSelecionado, listarMoradores: provider.listarMoradores, suportarRemovidos: suportarRemovidos, suportarFiltroTelefone: suportarFiltroTelefone, onAbrirPerfil: onAbrirPerfilMorador, onToggleStatus: provider.toggleStatusMorador
                    ? async (m, novoAtivo) => {
                        await provider.toggleStatusMorador(m.id, novoAtivo);
                    }
                    : undefined, onExcluirMorador: provider.excluirMorador
                    ? async (m) => {
                        await provider.excluirMorador(m.id);
                    }
                    : undefined, onNotificar: onNotificarMoradores, renderNotificacao: renderNotificacao, refreshKey: moradoresRefreshKey }), _jsx(AnimatePresence, { children: logradouroEmEdicao && (_jsx(ModalEditarLogradouro, { endereco: logradouroEmEdicao, onClose: () => setLogradouroEmEdicao(null), onSave: provider.atualizarLogradouro, onSuccess: () => {
                        setPage(0);
                        carregarDados(0, searchTerm, true, filtroSemMoradores);
                    } })) }), _jsx(ConfirmModal, { isOpen: Boolean(enderecoParaExcluir), onClose: () => setEnderecoParaExcluir(null), onConfirm: confirmarExclusao, title: "Excluir Logradouro?", message: _jsxs("span", { children: ["Tem certeza que deseja excluir", ' ', _jsxs("strong", { children: ["\u201C", enderecoParaExcluir?.logradouro, "\u201D"] }), " dos registros? Esta a\u00E7\u00E3o \u00E9 irrevers\u00EDvel."] }), confirmText: "Excluir", cancelText: "Cancelar", variant: "danger", isLoading: isExcluindo })] }));
};
export default EnderecosPage;
//# sourceMappingURL=EnderecosPage.js.map