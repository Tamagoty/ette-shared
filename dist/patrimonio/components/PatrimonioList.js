import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
// src/patrimonio/components/PatrimonioList.tsx
import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, Plus, QrCode, Eye, Edit2, Trash2, Wrench, Building2, Sun, Laptop, Truck, Armchair, Box, MapPin, User, ClipboardCheck, CheckCircle2, AlertTriangle, FileText, } from 'lucide-react';
import { calcularDepreciacao } from '../engine/depreciacaoEngine.js';
export const CategoriaIcones = {
    solar: Sun,
    imoveis: Building2,
    maquinas: Wrench,
    ti: Laptop,
    veiculos: Truck,
    moveis: Armchair,
    instalacoes: Wrench,
    outro: Box,
};
export const PatrimonioList = ({ bens, isLoading = false, onNovoBem, onVisualizarBem, onEditarBem, onExcluirBem, onImprimirEtiqueta, onImprimirEtiquetasLote, onAbrirInventario, onAbrirRelatorio, className = '', }) => {
    const [busca, setBusca] = useState('');
    const [categoriaAtiva, setCategoriaAtiva] = useState('todos');
    const [statusAtivo] = useState('todos');
    const categoriasMenu = [
        { id: 'todos', label: 'Todos os Ativos', icone: Box },
        { id: 'solar', label: 'Energia Solar', icone: Sun },
        { id: 'imoveis', label: 'Imóveis & Terrenos', icone: Building2 },
        { id: 'maquinas', label: 'Máquinas & Equipamentos', icone: Wrench },
        { id: 'ti', label: 'TI & Computadores', icone: Laptop },
        { id: 'veiculos', label: 'Veículos & Frotas', icone: Truck },
        { id: 'moveis', label: 'Móveis & Utensílios', icone: Armchair },
    ];
    const bensFiltrados = useMemo(() => {
        return bens.filter((bem) => {
            const matchCategoria = categoriaAtiva === 'todos' || bem.categoria_id === categoriaAtiva;
            const matchStatus = statusAtivo === 'todos' || bem.status === statusAtivo;
            const termo = busca.toLowerCase().trim();
            const matchBusca = !termo ||
                bem.nome?.toLowerCase().includes(termo) ||
                bem.codigo_patrimonio?.toLowerCase().includes(termo) ||
                bem.marca?.toLowerCase().includes(termo) ||
                bem.modelo?.toLowerCase().includes(termo) ||
                bem.numero_serie?.toLowerCase().includes(termo) ||
                bem.responsavel_nome?.toLowerCase().includes(termo);
            return matchCategoria && matchStatus && matchBusca;
        });
    }, [bens, categoriaAtiva, statusAtivo, busca]);
    const formatarMoeda = (val) => {
        return new Intl.NumberFormat('pt-BR', {
            style: 'currency',
            currency: 'BRL',
        }).format(val);
    };
    const getStatusBadge = (status) => {
        switch (status) {
            case 'ativo':
                return (_jsxs("span", { className: "inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30", children: [_jsx(CheckCircle2, { className: "w-3 h-3" }), " Ativo"] }));
            case 'em_manutencao':
                return (_jsxs("span", { className: "inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-500/15 text-amber-400 border border-amber-500/30", children: [_jsx(Wrench, { className: "w-3 h-3" }), " Em Manuten\u00E7\u00E3o"] }));
            case 'cedido':
                return (_jsx("span", { className: "inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-500/15 text-blue-400 border border-blue-500/30", children: "Cedido" }));
            case 'ocioso':
                return (_jsx("span", { className: "inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-500/15 text-slate-400 border border-slate-500/30", children: "Ocioso" }));
            case 'baixado':
                return (_jsxs("span", { className: "inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-red-500/15 text-red-400 border border-red-500/30", children: [_jsx(AlertTriangle, { className: "w-3 h-3" }), " Baixado"] }));
            case 'sucata':
                return (_jsx("span", { className: "inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-gray-500/15 text-gray-400 border border-gray-500/30", children: "Sucata" }));
            default:
                return null;
        }
    };
    return (_jsxs("div", { className: `space-y-5 ${className}`, children: [_jsxs("div", { className: "flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3", children: [_jsxs("div", { className: "relative flex-1 max-w-md", children: [_jsx(Search, { className: "absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" }), _jsx("input", { type: "text", value: busca, onChange: (e) => setBusca(e.target.value), placeholder: "Buscar por c\u00F3digo, nome, marca, s\u00E9rie...", className: "w-full pl-10 pr-4 py-2.5 bg-slate-900/80 border border-slate-700/60 rounded-xl text-sm text-white placeholder-slate-400 focus:outline-none focus:border-[var(--color-brand-primary,#3BAA51)] transition-all shadow-inner" })] }), _jsxs("div", { className: "flex flex-wrap items-center gap-2", children: [onImprimirEtiquetasLote && (_jsxs("button", { onClick: () => onImprimirEtiquetasLote(bensFiltrados), className: "inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600/60 text-slate-200 text-sm font-semibold transition-all shadow-sm cursor-pointer", title: "Exportar e imprimir v\u00E1rias plaquetas QR Code em folha A4", children: [_jsx(QrCode, { className: "w-4 h-4 text-emerald-400" }), _jsx("span", { children: "Plaquetas A4" })] })), onAbrirRelatorio && (_jsxs("button", { onClick: onAbrirRelatorio, className: "inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600/60 text-slate-200 text-sm font-semibold transition-all shadow-sm cursor-pointer", title: "Visualizar e imprimir relat\u00F3rio patrimonial oficial", children: [_jsx(FileText, { className: "w-4 h-4 text-[var(--color-brand-primary,#3BAA51)]" }), _jsx("span", { children: "Relat\u00F3rio" })] })), onAbrirInventario && (_jsxs("button", { onClick: onAbrirInventario, className: "inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600/60 text-slate-200 text-sm font-semibold transition-all shadow-sm cursor-pointer", title: "Auditoria e confer\u00EAncia f\u00EDsica", children: [_jsx(ClipboardCheck, { className: "w-4 h-4 text-[var(--color-cosmic-light,#3BBDD9)]" }), _jsx("span", { children: "Invent\u00E1rio" })] })), _jsxs("button", { onClick: onNovoBem, className: "inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[var(--color-brand-primary,#3BAA51)] hover:brightness-110 text-[var(--color-brand-contrast,#ffffff)] text-sm font-bold shadow-lg shadow-[var(--color-brand-primary,#3BAA51)]/30 transition-all cursor-pointer", children: [_jsx(Plus, { className: "w-4 h-4" }), _jsx("span", { children: "Cadastrar Bem" })] })] })] }), _jsx("div", { className: "flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none", children: categoriasMenu.map((cat) => {
                    const Icone = cat.icone;
                    const ativo = categoriaAtiva === cat.id;
                    return (_jsxs("button", { onClick: () => setCategoriaAtiva(cat.id), className: `inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer border ${ativo
                            ? 'bg-[var(--color-brand-primary,#3BAA51)]/15 text-[var(--color-brand-primary,#3BAA51)] border-[var(--color-brand-primary,#3BAA51)]/40 shadow-sm'
                            : 'bg-slate-900/60 text-slate-400 hover:text-slate-200 border-slate-800 hover:border-slate-700'}`, children: [_jsx(Icone, { className: `w-3.5 h-3.5 ${ativo ? 'text-[var(--color-brand-primary,#3BAA51)]' : 'text-slate-500'}` }), _jsx("span", { children: cat.label })] }, cat.id));
                }) }), isLoading ? (_jsxs("div", { className: "flex flex-col items-center justify-center p-12 text-slate-400", children: [_jsx("div", { className: "w-8 h-8 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin mb-3" }), _jsx("p", { className: "text-sm", children: "Carregando patrim\u00F4nios..." })] })) : bensFiltrados.length === 0 ? (_jsxs("div", { className: "p-12 text-center rounded-2xl bg-slate-900/40 border border-slate-800 text-slate-400", children: [_jsx(Box, { className: "w-12 h-12 mx-auto text-slate-600 mb-3" }), _jsx("h4", { className: "text-base font-bold text-slate-200", children: "Nenhum bem patrimonial encontrado" }), _jsx("p", { className: "text-xs text-slate-500 mt-1", children: busca ? 'Tente ajustar os filtros ou o termo de busca.' : 'Clique em "Cadastrar Bem" para iniciar seu inventário.' })] })) : (_jsx("div", { className: "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4", children: _jsx(AnimatePresence, { children: bensFiltrados.map((bem) => {
                        const Icone = CategoriaIcones[bem.categoria_id] || Box;
                        const calc = calcularDepreciacao(bem);
                        return (_jsxs(motion.div, { layout: true, initial: { opacity: 0, scale: 0.98 }, animate: { opacity: 1, scale: 1 }, exit: { opacity: 0, scale: 0.98 }, className: "group relative flex flex-col justify-between p-4 rounded-2xl bg-[var(--color-surface-card,#0d1527)]/90 border border-slate-800/80 hover:border-[var(--color-brand-primary,#3BAA51)]/50 hover:shadow-xl transition-all", children: [_jsxs("div", { children: [_jsxs("div", { className: "flex items-start justify-between gap-3 mb-3", children: [_jsxs("div", { className: "flex items-center gap-3", children: [bem.foto_url ? (_jsx("img", { src: bem.foto_url, alt: bem.nome, className: "w-12 h-12 rounded-xl object-cover border border-slate-700" })) : (_jsx("div", { className: "w-12 h-12 rounded-xl bg-slate-800/80 border border-slate-700/80 flex items-center justify-center text-[var(--color-brand-primary,#3BAA51)] group-hover:scale-105 transition-transform", children: _jsx(Icone, { className: "w-6 h-6" }) })), _jsxs("div", { children: [_jsx("div", { className: "inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-slate-800 text-[11px] font-mono font-bold text-slate-300 border border-slate-700", children: bem.codigo_patrimonio }), _jsx("div", { className: "text-xs text-slate-400 mt-0.5 capitalize", children: bem.subtipo || bem.categoria?.nome || bem.categoria_id })] })] }), getStatusBadge(bem.status)] }), _jsx("h3", { className: "text-base font-bold text-white group-hover:text-[var(--color-brand-primary,#3BAA51)] transition-colors line-clamp-1", children: bem.nome }), (bem.marca || bem.modelo) && (_jsx("p", { className: "text-xs text-slate-400 mt-0.5", children: [bem.marca, bem.modelo].filter(Boolean).join(' • ') })), _jsxs("div", { className: "mt-3 pt-3 border-t border-slate-800/80 space-y-1.5 text-xs text-slate-400", children: [_jsxs("div", { className: "flex items-center gap-1.5", children: [_jsx(MapPin, { className: "w-3.5 h-3.5 text-slate-500 shrink-0" }), _jsx("span", { className: "truncate", children: bem.local?.nome || bem.local_detalhe || 'Sem local definido' })] }), bem.responsavel_nome && (_jsxs("div", { className: "flex items-center gap-1.5", children: [_jsx(User, { className: "w-3.5 h-3.5 text-slate-500 shrink-0" }), _jsx("span", { className: "truncate", children: bem.responsavel_nome })] }))] }), _jsxs("div", { className: "mt-3 p-2.5 rounded-xl bg-slate-900/60 border border-slate-800 text-xs", children: [_jsxs("div", { className: "flex items-center justify-between", children: [_jsx("span", { className: "text-slate-400", children: "Valor Atual (VCL):" }), _jsx("span", { className: "font-bold text-[var(--color-brand-primary,#3BAA51)]", children: formatarMoeda(calc.valorContabilLiquido) })] }), _jsxs("div", { className: "flex items-center justify-between text-[11px] text-slate-500 mt-1", children: [_jsxs("span", { children: ["Original: ", formatarMoeda(calc.valorAquisicao)] }), _jsxs("span", { children: ["Depreciado: ", calc.percentualDepreciado.toFixed(1), "%"] })] }), _jsx("div", { className: "w-full bg-slate-800 h-1.5 rounded-full mt-2 overflow-hidden", children: _jsx("div", { className: "bg-[var(--color-brand-primary,#3BAA51)] h-full rounded-full transition-all", style: { width: `${calc.percentualDepreciado}%` } }) })] })] }), _jsxs("div", { className: "flex items-center justify-between gap-2 mt-4 pt-3 border-t border-slate-800/80", children: [_jsx("button", { onClick: () => onImprimirEtiqueta(bem), className: "p-2 rounded-lg bg-slate-800/60 hover:bg-slate-700/80 text-slate-300 hover:text-white transition-colors cursor-pointer", title: "Imprimir Etiqueta QR Code", children: _jsx(QrCode, { className: "w-4 h-4" }) }), _jsxs("div", { className: "flex items-center gap-1.5", children: [_jsxs("button", { onClick: () => onVisualizarBem(bem), className: "inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[var(--color-brand-primary,#3BAA51)]/10 hover:bg-[var(--color-brand-primary,#3BAA51)]/20 text-[var(--color-brand-primary,#3BAA51)] text-xs font-semibold border border-[var(--color-brand-primary,#3BAA51)]/20 transition-all cursor-pointer", children: [_jsx(Eye, { className: "w-3.5 h-3.5" }), _jsx("span", { children: "Ver Ficha" })] }), _jsx("button", { onClick: () => onEditarBem(bem), className: "p-2 rounded-lg bg-slate-800/60 hover:bg-slate-700/80 text-slate-300 hover:text-white transition-colors cursor-pointer", title: "Editar Bem", children: _jsx(Edit2, { className: "w-4 h-4" }) }), onExcluirBem && (_jsx("button", { onClick: () => onExcluirBem(bem), className: "p-2 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 transition-colors cursor-pointer", title: "Excluir Bem", children: _jsx(Trash2, { className: "w-4 h-4" }) }))] })] })] }, bem.id));
                    }) }) }))] }));
};
//# sourceMappingURL=PatrimonioList.js.map