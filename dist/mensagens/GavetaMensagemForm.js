import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
// src/mensagens/GavetaMensagemForm.tsx
import { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Save, Loader2, MessageSquare, PlusCircle } from 'lucide-react';
import toast from 'react-hot-toast';
export function GavetaMensagemForm({ isOpen, onClose, modeloInicial, onSalvar, onSucesso, variaveis = [], blocosEspeciais = [], placeholderNome = 'Ex: Aviso 1 - Confirmação de Atendimento', placeholderConteudo = 'Olá {{PRIMEIRO_NOME}}, ...', }) {
    const [salvando, setSalvando] = useState(false);
    const [modelo, setModelo] = useState({ name: '', content: '' });
    const textareaRef = useRef(null);
    useEffect(() => {
        if (isOpen) {
            if (modeloInicial) {
                setModelo(modeloInicial);
            }
            else {
                setModelo({ name: '', content: '' });
            }
        }
    }, [isOpen, modeloInicial]);
    const handleInserirVariavel = (variavel) => {
        if (!textareaRef.current)
            return;
        const textarea = textareaRef.current;
        const start = textarea.selectionStart;
        const end = textarea.selectionEnd;
        const textoAtual = modelo.content || '';
        const novoTexto = textoAtual.substring(0, start) + variavel + textoAtual.substring(end);
        setModelo((prev) => ({ ...prev, content: novoTexto }));
        setTimeout(() => {
            textarea.focus();
            textarea.setSelectionRange(start + variavel.length, start + variavel.length);
        }, 0);
    };
    const handleSalvar = async (e) => {
        e.preventDefault();
        if (!modelo.name?.trim() || !modelo.content?.trim()) {
            toast.error('Nome e Conteúdo são obrigatórios!');
            return;
        }
        setSalvando(true);
        try {
            await onSalvar(modelo);
            toast.success('Modelo salvo com sucesso!');
            onSucesso();
        }
        catch {
            toast.error('Erro ao salvar modelo.');
        }
        finally {
            setSalvando(false);
        }
    };
    return createPortal(_jsx(AnimatePresence, { children: isOpen && (_jsxs("div", { className: "fixed inset-0 z-[99999] flex justify-end", children: [_jsx(motion.div, { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 }, onClick: onClose, className: "absolute inset-0 bg-black/60 backdrop-blur-sm cursor-pointer" }), _jsxs(motion.div, { initial: { x: '100%' }, animate: { x: 0 }, exit: { x: '100%' }, transition: { type: 'spring', damping: 25, stiffness: 200 }, className: "relative w-full max-w-4xl lg:max-w-5xl bg-surface-dark border-l border-cosmic-light/20 h-full flex flex-col shadow-2xl", children: [_jsxs("div", { className: "p-6 border-b border-cosmic-light/10 bg-cosmic-void flex justify-between items-center shrink-0", children: [_jsxs("h2", { className: "text-xl font-bold text-surface-light flex items-center gap-2", children: [_jsx(MessageSquare, { className: "text-stellar-yellow" }), modelo.id ? 'Editar Modelo de Mensagem' : 'Novo Modelo de Mensagem'] }), _jsx("button", { type: "button", onClick: onClose, className: "text-cosmic-light hover:text-red-400 p-2 bg-white/5 rounded-full transition-colors cursor-pointer", children: _jsx(X, { size: 20 }) })] }), _jsxs("form", { onSubmit: handleSalvar, className: "flex-1 flex flex-col overflow-hidden", children: [_jsxs("div", { className: "flex-1 overflow-y-auto custom-scrollbar p-6 flex flex-col gap-6", children: [_jsxs("div", { children: [_jsx("label", { className: "block text-xs font-bold text-cosmic-light uppercase tracking-wider mb-2", children: "Nome do Modelo" }), _jsx("input", { type: "text", required: true, value: modelo.name || '', onChange: (e) => setModelo((prev) => ({ ...prev, name: e.target.value })), placeholder: placeholderNome, className: "w-full bg-cosmic-void/80 border border-cosmic-light/20 rounded-xl py-3.5 px-4 text-white focus:border-stellar-yellow outline-none transition-all font-bold text-sm" })] }), _jsxs("div", { className: "flex-1 flex flex-col min-h-[220px]", children: [_jsxs("label", { className: "block text-xs font-bold text-cosmic-light uppercase tracking-wider mb-2 flex justify-between items-center", children: [_jsx("span", { children: "Conte\u00FAdo da Mensagem" }), variaveis.length > 0 && (_jsx("span", { className: "text-[10px] text-cosmic-light normal-case font-normal", children: "Use o cursor para clicar nas vari\u00E1veis e inseri-las" }))] }), _jsx("textarea", { ref: textareaRef, required: true, value: modelo.content || '', onChange: (e) => setModelo((prev) => ({ ...prev, content: e.target.value })), placeholder: placeholderConteudo, className: "flex-1 min-h-[200px] w-full bg-cosmic-void/80 border border-cosmic-light/20 rounded-xl py-3.5 px-4 text-sm text-surface-light font-mono focus:border-stellar-yellow outline-none transition-all resize-none custom-scrollbar" })] }), (variaveis.length > 0 || blocosEspeciais.length > 0) && (_jsxs("div", { className: "bg-surface-dark/60 border border-cosmic-light/15 rounded-2xl p-5 shadow-inner", children: [variaveis.length > 0 && (_jsxs(_Fragment, { children: [_jsxs("div", { className: "flex items-center justify-between mb-3", children: [_jsxs("p", { className: "text-xs font-bold text-stellar-yellow uppercase tracking-wider flex items-center gap-1.5", children: [_jsx(PlusCircle, { size: 14 }), " Vari\u00E1veis Inteligentes (Clique para Inserir no Cursor)"] }), _jsxs("span", { className: "text-[10px] text-cosmic-light", children: [variaveis.length, " vari\u00E1veis dispon\u00EDveis"] })] }), _jsx("div", { className: "grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2.5", children: variaveis.map((v) => (_jsxs("button", { type: "button", onClick: () => handleInserirVariavel(v.cod), className: "p-2.5 bg-cosmic-void/90 hover:bg-stellar-yellow/10 border border-cosmic-light/20 hover:border-stellar-yellow/50 rounded-xl text-left transition-all group flex items-start gap-2.5 shadow-sm cursor-pointer", title: `Inserir ${v.cod}`, children: [_jsx(PlusCircle, { size: 14, className: "text-stellar-yellow opacity-50 group-hover:opacity-100 shrink-0 mt-0.5" }), _jsxs("div", { className: "min-w-0 flex-1", children: [_jsx("p", { className: "text-xs font-bold font-mono text-surface-light group-hover:text-stellar-yellow truncate transition-colors", children: v.cod }), _jsx("p", { className: "text-[10px] text-cosmic-light leading-snug mt-0.5 line-clamp-2", children: v.desc })] })] }, v.cod))) })] })), blocosEspeciais.length > 0 && (_jsx("div", { className: "mt-4 pt-3 border-t border-cosmic-light/10 flex flex-wrap gap-2.5", children: blocosEspeciais.map((bloco) => (_jsxs("button", { type: "button", onClick: () => handleInserirVariavel(bloco.snippet), className: bloco.colorClass ||
                                                            'px-3.5 py-2 bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer shadow-sm', children: [_jsx(PlusCircle, { size: 13 }), bloco.label] }, bloco.label))) }))] }))] }), _jsxs("div", { className: "p-5 border-t border-cosmic-light/10 bg-cosmic-void shrink-0 flex justify-between items-center gap-3", children: [_jsx("button", { type: "button", onClick: onClose, className: "px-6 py-3 rounded-xl text-cosmic-light font-bold hover:text-white hover:bg-white/5 transition-colors cursor-pointer", children: "Cancelar" }), _jsxs("button", { type: "submit", disabled: salvando, className: "px-8 bg-stellar-yellow text-surface-dark hover:bg-opacity-90 py-3 rounded-xl flex items-center justify-center gap-2 font-extrabold transition-all shadow-[0_0_15px_rgba(251,191,36,0.3)] disabled:opacity-50 cursor-pointer", children: [salvando ? _jsx(Loader2, { size: 18, className: "animate-spin" }) : _jsx(Save, { size: 18 }), " Salvar Modelo"] })] })] })] })] })) }), document.body);
}
//# sourceMappingURL=GavetaMensagemForm.js.map