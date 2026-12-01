import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
// src/patrimonio/components/PatrimonioInventarioModal.tsx
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ClipboardCheck, Search, CheckCircle2, AlertTriangle, Check, Box } from 'lucide-react';
export const PatrimonioInventarioModal = ({ isOpen, onClose, bens, locais, onRegistrarConferencia, }) => {
    const [codigoInput, setCodigoInput] = useState('');
    const [bemSelecionado, setBemSelecionado] = useState(null);
    const [localEncontradoId, setLocalEncontradoId] = useState('');
    const [condicaoEncontrada, setCondicaoEncontrada] = useState('bom');
    const [observacoes, setObservacoes] = useState('');
    const [conferidosIds, setConferidosIds] = useState(new Set());
    const [salvando, setSalvando] = useState(false);
    const [mensagemSucesso, setMensagemSucesso] = useState('');
    const buscarPorCodigo = (e) => {
        if (e)
            e.preventDefault();
        const termo = codigoInput.trim().toLowerCase();
        if (!termo)
            return;
        const encontrado = bens.find((b) => b.codigo_patrimonio.toLowerCase() === termo ||
            b.codigo_patrimonio.toLowerCase().includes(termo));
        if (encontrado) {
            setBemSelecionado(encontrado);
            setLocalEncontradoId(encontrado.local_id || '');
            setCondicaoEncontrada(encontrado.condicao_fisica || 'bom');
            setObservacoes('');
        }
        else {
            alert(`Nenhum bem patrimonial localizado com o código: ${codigoInput}`);
        }
    };
    const handleConfirmarConferencia = async () => {
        if (!bemSelecionado)
            return;
        setSalvando(true);
        try {
            const houveDivergencia = localEncontradoId !== (bemSelecionado.local_id || '');
            await onRegistrarConferencia({
                bemId: bemSelecionado.id,
                localEncontradoId: localEncontradoId || undefined,
                houveDivergenciaLocal: houveDivergencia,
                condicaoEncontrada,
                observacoes: observacoes.trim() || undefined,
            });
            setConferidosIds((prev) => new Set(prev).add(bemSelecionado.id));
            setMensagemSucesso(`Bem ${bemSelecionado.codigo_patrimonio} conferido com sucesso!`);
            setBemSelecionado(null);
            setCodigoInput('');
            setTimeout(() => setMensagemSucesso(''), 3000);
        }
        catch (err) {
            console.error('Erro ao registrar conferência:', err);
        }
        finally {
            setSalvando(false);
        }
    };
    const totalConferidos = conferidosIds.size;
    const percentualProgresso = bens.length > 0 ? (totalConferidos / bens.length) * 100 : 0;
    return (_jsx(AnimatePresence, { children: isOpen && (_jsxs("div", { className: "fixed inset-0 z-50 flex items-center justify-center p-4", children: [_jsx(motion.div, { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 }, onClick: onClose, className: "fixed inset-0 bg-black/80 backdrop-blur-sm" }), _jsxs(motion.div, { initial: { opacity: 0, scale: 0.95 }, animate: { opacity: 1, scale: 1 }, exit: { opacity: 0, scale: 0.95 }, className: "relative w-full max-w-xl bg-[#0d1527] border border-slate-700 rounded-3xl p-6 shadow-2xl z-10 text-slate-100 space-y-5", children: [_jsxs("div", { className: "flex items-center justify-between pb-4 border-b border-slate-800", children: [_jsxs("div", { className: "flex items-center gap-2.5", children: [_jsx("div", { className: "p-2 rounded-xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/20", children: _jsx(ClipboardCheck, { className: "w-5 h-5" }) }), _jsxs("div", { children: [_jsx("h3", { className: "text-base font-bold text-white", children: "Auditoria & Invent\u00E1rio F\u00EDsico" }), _jsx("p", { className: "text-xs text-slate-400", children: "Confer\u00EAncia r\u00E1pida em campo por c\u00F3digo ou leitor" })] })] }), _jsx("button", { onClick: onClose, className: "p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors", children: _jsx(X, { className: "w-4 h-4" }) })] }), _jsxs("div", { className: "p-3.5 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-2", children: [_jsxs("div", { className: "flex items-center justify-between text-xs", children: [_jsx("span", { className: "text-slate-400", children: "Progresso do Invent\u00E1rio:" }), _jsxs("span", { className: "font-bold text-cyan-400", children: [totalConferidos, " de ", bens.length, " ativos (", percentualProgresso.toFixed(0), "%)"] })] }), _jsx("div", { className: "w-full bg-slate-800 h-2 rounded-full overflow-hidden", children: _jsx("div", { className: "bg-gradient-to-r from-cyan-500 to-emerald-500 h-full rounded-full transition-all", style: { width: `${percentualProgresso}%` } }) })] }), _jsxs("form", { onSubmit: buscarPorCodigo, className: "flex gap-2", children: [_jsxs("div", { className: "relative flex-1", children: [_jsx(Search, { className: "absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" }), _jsx("input", { type: "text", value: codigoInput, onChange: (e) => setCodigoInput(e.target.value), placeholder: "Bipe ou digite o c\u00F3digo (ex: PAT-2026-0001)...", autoFocus: true, className: "w-full pl-10 pr-4 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-sm text-white placeholder-slate-400 focus:outline-none focus:border-cyan-500 font-mono" })] }), _jsx("button", { type: "submit", className: "px-5 py-2.5 bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold rounded-xl transition-all cursor-pointer", children: "Localizar" })] }), mensagemSucesso && (_jsxs("div", { className: "p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-semibold flex items-center gap-2", children: [_jsx(CheckCircle2, { className: "w-4 h-4" }), " ", mensagemSucesso] })), bemSelecionado ? (_jsxs("div", { className: "p-4 rounded-2xl bg-slate-900/90 border border-cyan-500/40 space-y-4", children: [_jsxs("div", { className: "flex items-center justify-between", children: [_jsxs("div", { children: [_jsx("span", { className: "px-2 py-0.5 rounded bg-cyan-500/20 text-cyan-300 font-mono text-xs font-bold", children: bemSelecionado.codigo_patrimonio }), _jsx("h4", { className: "text-sm font-bold text-white mt-1", children: bemSelecionado.nome })] }), _jsx("span", { className: "text-xs text-slate-400 capitalize", children: bemSelecionado.categoria_id })] }), _jsxs("div", { className: "grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs", children: [_jsxs("div", { children: [_jsx("label", { className: "block text-slate-400 mb-1", children: "Local Encontrado:" }), _jsxs("select", { value: localEncontradoId, onChange: (e) => setLocalEncontradoId(e.target.value), className: "w-full px-3 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-slate-100 text-xs focus:outline-none focus:border-cyan-500 cursor-pointer", style: { backgroundColor: '#0f172a', color: '#f8fafc' }, children: [_jsx("option", { value: "", style: { backgroundColor: '#0f172a', color: '#f8fafc' }, children: "Sem local definido" }), locais.map((l) => (_jsx("option", { value: l.id, style: { backgroundColor: '#0f172a', color: '#f8fafc' }, children: l.nome }, l.id)))] }), localEncontradoId !== (bemSelecionado.local_id || '') && (_jsxs("span", { className: "text-[10px] text-amber-400 mt-1 block flex items-center gap-1", children: [_jsx(AlertTriangle, { className: "w-3 h-3" }), " Diverg\u00EAncia do local cadastrado"] }))] }), _jsxs("div", { children: [_jsx("label", { className: "block text-slate-400 mb-1", children: "Condi\u00E7\u00E3o F\u00EDsica:" }), _jsxs("select", { value: condicaoEncontrada, onChange: (e) => setCondicaoEncontrada(e.target.value), className: "w-full px-3 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-slate-100 text-xs focus:outline-none focus:border-cyan-500 cursor-pointer", style: { backgroundColor: '#0f172a', color: '#f8fafc' }, children: [_jsx("option", { value: "novo", style: { backgroundColor: '#0f172a', color: '#f8fafc' }, children: "Novo" }), _jsx("option", { value: "excelente", style: { backgroundColor: '#0f172a', color: '#f8fafc' }, children: "Excelente" }), _jsx("option", { value: "bom", style: { backgroundColor: '#0f172a', color: '#f8fafc' }, children: "Bom" }), _jsx("option", { value: "regular", style: { backgroundColor: '#0f172a', color: '#f8fafc' }, children: "Regular" }), _jsx("option", { value: "danificado", style: { backgroundColor: '#0f172a', color: '#f8fafc' }, children: "Danificado" }), _jsx("option", { value: "sucata", style: { backgroundColor: '#0f172a', color: '#f8fafc' }, children: "Inutiliz\u00E1vel" })] })] })] }), _jsxs("div", { children: [_jsx("label", { className: "block text-xs text-slate-400 mb-1", children: "Observa\u00E7\u00F5es da Auditoria:" }), _jsx("input", { type: "text", value: observacoes, onChange: (e) => setObservacoes(e.target.value), placeholder: "Ex: Etiqueta um pouco gasta, arranh\u00E3o na lateral...", className: "w-full px-3 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-xs text-white" })] }), _jsxs("div", { className: "flex justify-end gap-2 pt-2", children: [_jsx("button", { type: "button", onClick: () => setBemSelecionado(null), className: "px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-400 hover:text-white", children: "Cancelar" }), _jsxs("button", { type: "button", disabled: salvando, onClick: handleConfirmarConferencia, className: "inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-all cursor-pointer", children: [_jsx(Check, { className: "w-3.5 h-3.5" }), _jsx("span", { children: salvando ? 'Gravando...' : 'Confirmar Presença' })] })] })] })) : (_jsxs("div", { className: "p-8 text-center rounded-2xl bg-slate-900/40 border border-slate-800 text-slate-500 text-xs", children: [_jsx(Box, { className: "w-8 h-8 mx-auto text-slate-600 mb-2" }), "Aguardando leitura de c\u00F3digo patrimonial para confer\u00EAncia..."] }))] })] })) }));
};
//# sourceMappingURL=PatrimonioInventarioModal.js.map