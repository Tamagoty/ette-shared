import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
// src/pessoas/PessoasPage.tsx
import { useState, useEffect, useRef, useCallback } from 'react';
import { AnimatePresence } from 'framer-motion';
import { Loader2, UserPlus, Users, LayoutGrid, Table2, X, } from 'lucide-react';
import { clsx } from 'clsx';
import toast from 'react-hot-toast';
import { SearchInput } from '../ui/SearchInput.js';
import { Button } from '../ui/Button.js';
import { ConfirmModal } from '../ui/ConfirmModal.js';
import { PessoaCard } from './components/PessoaCard.js';
import { PessoasTable } from './components/PessoasTable.js';
import { PessoaFormDrawer } from './components/PessoaFormDrawer.js';
import { PessoaDetalhesDrawer, } from './components/PessoaDetalhesDrawer.js';
export const PessoasPage = ({ provider, features = {}, itensPorPagina = 24, searchPlaceholder = 'Buscar por nome, apelido, CPF/CNPJ, telefone ou e-mail...', novoLabel = 'Nova Pessoa', loadingText = 'Carregando cadastros...', emptyText = 'Nenhuma pessoa encontrada para os filtros informados.', onBuscarSugestoesEndereco, renderHeaderActions, renderSelectionActions, renderExtraBadges, renderExtraFormSections, detalhesExtraTabs = [], renderExtraDetalhesSections, renderDetalhesDrawer, }) => {
    const [pessoas, setPessoas] = useState([]);
    const [tagsDisponiveis, setTagsDisponiveis] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isLoadingMore, setIsLoadingMore] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFiltro, setStatusFiltro] = useState('ativo');
    const [tipoFiltro, setTipoFiltro] = useState('todos');
    const [tagFiltroId, setTagFiltroId] = useState('');
    const [viewMode, setViewMode] = useState('cards');
    const [page, setPage] = useState(0);
    const [hasMore, setHasMore] = useState(true);
    const [selectedIds, setSelectedIds] = useState(new Set());
    const [formAberto, setFormAberto] = useState(false);
    const [pessoaEditando, setPessoaEditando] = useState(null);
    const [pessoaDetalhes, setPessoaDetalhes] = useState(null);
    const [pessoaParaExcluir, setPessoaParaExcluir] = useState(null);
    const [isExcluindo, setIsExcluindo] = useState(false);
    const suportarSelecao = Boolean(renderSelectionActions);
    useEffect(() => {
        if (provider.listarTags) {
            provider
                .listarTags()
                .then((tags) => setTagsDisponiveis(tags || []))
                .catch(() => { });
        }
    }, [provider]);
    const carregarDados = useCallback(async (paginaAtual, limparLista) => {
        if (paginaAtual === 0)
            setIsLoading(true);
        else
            setIsLoadingMore(true);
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
            }
            else {
                setPessoas((prev) => {
                    const ids = new Set(prev.map((p) => p.id));
                    return [...prev, ...(res.data || []).filter((p) => !ids.has(p.id))];
                });
            }
            setHasMore(res.hasMore);
        }
        catch (err) {
            toast.error(err?.message || 'Erro ao carregar cadastros.');
        }
        finally {
            setIsLoading(false);
            setIsLoadingMore(false);
        }
    }, [provider, searchTerm, itensPorPagina, statusFiltro, tipoFiltro, tagFiltroId]);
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
    const handleToggleSelect = (p) => {
        if (!p.id)
            return;
        setSelectedIds((prev) => {
            const next = new Set(prev);
            if (next.has(p.id))
                next.delete(p.id);
            else
                next.add(p.id);
            return next;
        });
    };
    const handleToggleStatus = async (p, novoAtivo) => {
        if (!p.id || !provider.toggleStatusPessoa)
            return;
        try {
            await provider.toggleStatusPessoa(p.id, novoAtivo);
            setPessoas((prev) => prev.map((item) => item.id === p.id
                ? { ...item, ativo: novoAtivo, status: novoAtivo ? 'ativo' : 'inativo' }
                : item));
            if (pessoaDetalhes?.id === p.id) {
                setPessoaDetalhes((prev) => prev
                    ? { ...prev, ativo: novoAtivo, status: novoAtivo ? 'ativo' : 'inativo' }
                    : null);
            }
        }
        catch (err) {
            toast.error(err?.message || 'Erro ao alterar status.');
        }
    };
    const handleAbrirEditar = async (p) => {
        setPessoaDetalhes(null);
        if (p.id && provider.obterPessoaPorId) {
            try {
                const completa = await provider.obterPessoaPorId(p.id);
                setPessoaEditando(completa || p);
            }
            catch {
                setPessoaEditando(p);
            }
        }
        else {
            setPessoaEditando(p);
        }
        setFormAberto(true);
    };
    const handleAbrirDetalhes = async (p) => {
        if (p.id && provider.obterPessoaPorId) {
            setPessoaDetalhes(p);
            try {
                const completa = await provider.obterPessoaPorId(p.id);
                if (completa)
                    setPessoaDetalhes(completa);
            }
            catch {
                // mantém dados parciais já abertos
            }
        }
        else {
            setPessoaDetalhes(p);
        }
    };
    const handleSalvar = async (dados) => {
        await provider.salvarPessoa(dados);
        toast.success(dados.id ? 'Cadastro atualizado!' : 'Cadastro criado com sucesso!');
        recarregar();
    };
    const confirmarExclusao = async () => {
        if (!pessoaParaExcluir?.id || !provider.excluirPessoa)
            return;
        setIsExcluindo(true);
        try {
            await provider.excluirPessoa(pessoaParaExcluir.id);
            toast.success('Cadastro excluído com sucesso.');
            setPessoas((prev) => prev.filter((p) => p.id !== pessoaParaExcluir.id));
            if (pessoaDetalhes?.id === pessoaParaExcluir.id)
                setPessoaDetalhes(null);
            setPessoaParaExcluir(null);
        }
        catch (err) {
            toast.error(err?.message || 'Erro ao excluir cadastro.');
        }
        finally {
            setIsExcluindo(false);
        }
    };
    const statusOpcoes = [
        { value: 'ativo', label: 'Ativos' },
        { value: 'inativo', label: 'Inativos' },
        ...(features.suportarStatusRemocao
            ? [{ value: 'pediu_remocao', label: 'Remoção' }]
            : []),
        ...(features.suportarStatusBloqueado
            ? [{ value: 'bloqueado', label: 'Bloqueados' }]
            : []),
        { value: 'todos', label: 'Todos' },
    ];
    const selectedPessoas = pessoas.filter((p) => p.id && selectedIds.has(p.id));
    return (_jsxs("div", { className: "space-y-5 animate-in fade-in slide-in-from-bottom-4 duration-500 min-w-0", children: [_jsxs("div", { className: "bg-surface-dark/50 p-4 rounded-3xl border border-cosmic-light/10 shadow-sm space-y-3", children: [_jsxs("div", { className: "flex flex-col md:flex-row gap-3 justify-between items-stretch md:items-center", children: [_jsx(SearchInput, { value: searchTerm, onChange: setSearchTerm, placeholder: searchPlaceholder, isLoading: isLoading && page === 0, className: "w-full md:w-[420px]" }), _jsxs("div", { className: "flex flex-wrap items-center gap-2 justify-end", children: [renderHeaderActions?.({ recarregar }), features.suportarModoTabela && (_jsxs("div", { className: "flex bg-cosmic-void/70 border border-cosmic-light/15 rounded-xl p-1", children: [_jsx("button", { type: "button", onClick: () => setViewMode('cards'), title: "Visualiza\u00E7\u00E3o em Cards", className: clsx('p-2 rounded-lg transition-all', viewMode === 'cards'
                                                    ? 'bg-brand-primary text-white shadow-sm'
                                                    : 'text-cosmic-light hover:text-surface-light'), children: _jsx(LayoutGrid, { className: "w-4 h-4" }) }), _jsx("button", { type: "button", onClick: () => setViewMode('table'), title: "Visualiza\u00E7\u00E3o em Tabela (Excel)", className: clsx('p-2 rounded-lg transition-all', viewMode === 'table'
                                                    ? 'bg-brand-primary text-white shadow-sm'
                                                    : 'text-cosmic-light hover:text-surface-light'), children: _jsx(Table2, { className: "w-4 h-4" }) })] })), _jsx(Button, { variant: "brand", icon: _jsx(UserPlus, { className: "w-4 h-4" }), onClick: () => {
                                            setPessoaEditando(null);
                                            setFormAberto(true);
                                        }, children: novoLabel })] })] }), _jsxs("div", { className: "flex flex-wrap items-center gap-2 pt-2 border-t border-cosmic-light/10", children: [_jsx("div", { className: "flex bg-cosmic-void/70 border border-cosmic-light/15 rounded-xl p-1", children: statusOpcoes.map((opt) => (_jsx("button", { type: "button", onClick: () => setStatusFiltro(opt.value), className: clsx('px-3 py-1 text-[11px] font-bold rounded-lg transition-all', statusFiltro === opt.value
                                        ? 'bg-brand-primary text-white shadow-sm'
                                        : 'text-cosmic-light hover:text-surface-light'), children: opt.label }, opt.value))) }), features.suportarPJ !== false && (_jsx("div", { className: "flex bg-cosmic-void/70 border border-cosmic-light/15 rounded-xl p-1", children: ['todos', 'pf', 'pj'].map((t) => (_jsx("button", { type: "button", onClick: () => setTipoFiltro(t), className: clsx('px-2.5 py-1 text-[11px] font-bold rounded-lg uppercase transition-all', tipoFiltro === t
                                        ? 'bg-brand-primary text-white shadow-sm'
                                        : 'text-cosmic-light hover:text-surface-light'), children: t === 'todos' ? 'PF/PJ' : t }, t))) })), tagsDisponiveis.length > 0 && (_jsxs("select", { value: tagFiltroId, onChange: (e) => setTagFiltroId(e.target.value), className: "bg-cosmic-void/70 border border-cosmic-light/15 rounded-xl px-3 py-1.5 text-xs text-surface-light focus:outline-none focus:border-brand-primary", children: [_jsx("option", { value: "", children: "Todas as tags" }), tagsDisponiveis.map((tag) => (_jsxs("option", { value: tag.id, children: [tag.emoji ? `${tag.emoji} ` : '', tag.nome] }, tag.id)))] }))] })] }), suportarSelecao && selectedIds.size > 0 && (_jsxs("div", { className: "flex flex-wrap items-center justify-between gap-3 bg-brand-primary/10 border border-brand-primary/30 rounded-2xl px-4 py-3", children: [_jsxs("div", { className: "flex items-center gap-2 text-sm font-bold text-surface-light", children: [_jsxs("span", { children: [selectedIds.size, " selecionado(s)"] }), _jsxs("button", { type: "button", onClick: () => setSelectedIds(new Set()), className: "text-xs text-cosmic-light hover:text-white inline-flex items-center gap-1 ml-2", children: [_jsx(X, { className: "w-3.5 h-3.5" }), " Limpar"] })] }), _jsx("div", { className: "flex items-center gap-2", children: renderSelectionActions?.({
                            selectedIds: Array.from(selectedIds),
                            selectedPessoas,
                            clearSelection: () => setSelectedIds(new Set()),
                            recarregar,
                        }) })] })), isLoading && page === 0 ? (_jsxs("div", { className: "flex flex-col items-center justify-center h-64 text-brand-primary", children: [_jsx(Loader2, { className: "w-10 h-10 animate-spin mb-4" }), _jsx("p", { className: "text-cosmic-light animate-pulse", children: loadingText })] })) : pessoas.length === 0 ? (_jsxs("div", { className: "flex flex-col items-center justify-center h-64 text-cosmic-light/60 bg-surface-dark/30 rounded-3xl border border-dashed border-cosmic-light/20 px-4 text-center", children: [_jsx(Users, { className: "w-12 h-12 mb-4 opacity-50" }), _jsx("p", { className: "text-lg", children: emptyText })] })) : (_jsxs(_Fragment, { children: [viewMode === 'table' && features.suportarModoTabela ? (_jsx(PessoasTable, { pessoas: pessoas, onClickDetalhes: handleAbrirDetalhes, onEditar: handleAbrirEditar, onToggleStatus: provider.toggleStatusPessoa ? handleToggleStatus : undefined, onExcluir: provider.excluirPessoa ? setPessoaParaExcluir : undefined, selectedIds: suportarSelecao ? selectedIds : undefined, onToggleSelect: suportarSelecao ? handleToggleSelect : undefined, mostrarColunaPix: Boolean(features.suportarPix) })) : (_jsx("div", { className: "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 min-w-0", children: _jsx(AnimatePresence, { children: pessoas.map((pessoa, index) => {
                                const isLast = pessoas.length === index + 1;
                                return (_jsx("div", { ref: isLast ? lastElementRef : null, className: "h-full", children: _jsx(PessoaCard, { pessoa: pessoa, onClickDetalhes: handleAbrirDetalhes, onEditar: handleAbrirEditar, onToggleStatus: provider.toggleStatusPessoa ? handleToggleStatus : undefined, onExcluir: provider.excluirPessoa ? setPessoaParaExcluir : undefined, selected: Boolean(pessoa.id && selectedIds.has(pessoa.id)), onToggleSelect: suportarSelecao ? handleToggleSelect : undefined, mostrarBadgeTipo: features.suportarPJ !== false, renderExtraBadges: renderExtraBadges }) }, pessoa.id || index));
                            }) }) })), hasMore && viewMode === 'table' && (_jsx("div", { ref: lastElementRef, className: "h-8" })), isLoadingMore && (_jsx("div", { className: "flex justify-center py-6 text-brand-primary", children: _jsx(Loader2, { className: "w-8 h-8 animate-spin" }) }))] })), _jsx(PessoaFormDrawer, { isOpen: formAberto, onClose: () => setFormAberto(false), pessoaInicial: pessoaEditando, features: features, tagsDisponiveis: tagsDisponiveis, onSave: handleSalvar, onBuscarSugestoesEndereco: onBuscarSugestoesEndereco, renderExtraFormSections: renderExtraFormSections }), renderDetalhesDrawer ? (renderDetalhesDrawer({
                isOpen: Boolean(pessoaDetalhes),
                pessoa: pessoaDetalhes,
                onClose: () => setPessoaDetalhes(null),
                onEditar: handleAbrirEditar,
                recarregar,
            })) : (_jsx(PessoaDetalhesDrawer, { isOpen: Boolean(pessoaDetalhes), onClose: () => setPessoaDetalhes(null), pessoa: pessoaDetalhes, onEditar: handleAbrirEditar, onToggleStatus: provider.toggleStatusPessoa ? handleToggleStatus : undefined, onExcluir: provider.excluirPessoa ? setPessoaParaExcluir : undefined, extraTabs: detalhesExtraTabs, renderExtraSections: renderExtraDetalhesSections })), _jsx(ConfirmModal, { isOpen: Boolean(pessoaParaExcluir), onClose: () => setPessoaParaExcluir(null), onConfirm: confirmarExclusao, title: "Excluir Cadastro?", message: _jsxs("span", { children: ["Tem certeza que deseja excluir", ' ', _jsxs("strong", { children: ["\u201C", pessoaParaExcluir?.nome, "\u201D"] }), "? Esta a\u00E7\u00E3o \u00E9 irrevers\u00EDvel."] }), confirmText: "Excluir", cancelText: "Cancelar", variant: "danger", isLoading: isExcluindo })] }));
};
export default PessoasPage;
//# sourceMappingURL=PessoasPage.js.map