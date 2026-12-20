import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
// src/tags/GavetaGerenciamentoTags.tsx
import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { motion } from 'framer-motion';
import { X, Plus, Edit2, Trash2, Tag as TagIcon, Check, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { Button } from '../ui/Button.js';
const CORES_PREDEFINIDAS = [
    '#4CAF50', // Verde Agro
    '#3B82F6', // Azul
    '#10B981', // Esmeralda
    '#F59E0B', // Âmbar
    '#EF4444', // Vermelho
    '#A855F7', // Roxo
    '#EC4899', // Rosa
    '#06B6D4', // Ciano
    '#84CC16', // Lima
];
const ICONES_SUGERIDOS = [
    '⭐', '👑', '💎', '🔥', '❤️', '💜', '💛', '💚', '💙', '🖤',
    '⚠️', '🚨', '✅', '❌', '⏳', '🔔', '✨', '🎯', '🏷️', '📌',
    '👤', '👥', '🤝', '💼', '🏢', '🏭', '🛍️', '🛒', '📦', '🚚',
    '💳', '💰', '💸', '🎁', '🎟️', '📺', '📸', '💬', '📞', '📍',
    '🏠', '🌾', '🚜', '👗', '🥤', '🍲', '🧴', '🌸', '🎉', '🚀',
];
/** Calcula luminância de cor hex para garantir contraste legível em tags escuras/pretas */
function getTagContrastStyle(cor) {
    if (!cor) {
        return {
            backgroundColor: 'rgba(255, 255, 255, 0.08)',
            borderColor: 'rgba(156, 163, 175, 0.45)',
            color: '#F3F4F6',
        };
    }
    const hex = cor.trim().replace('#', '');
    if (/^[0-9a-fA-F]{3}$|^[0-9a-fA-F]{6}$/.test(hex)) {
        const fullHex = hex.length === 3
            ? hex
                .split('')
                .map((c) => c + c)
                .join('')
            : hex;
        const r = parseInt(fullHex.slice(0, 2), 16) / 255;
        const g = parseInt(fullHex.slice(2, 4), 16) / 255;
        const b = parseInt(fullHex.slice(4, 6), 16) / 255;
        const luminance = 0.2126 * r + 0.7152 * g + 0.0722 * b;
        if (luminance < 0.18) {
            return {
                backgroundColor: 'rgba(255, 255, 255, 0.10)',
                borderColor: 'rgba(156, 163, 175, 0.6)',
                color: '#F3F4F6',
            };
        }
    }
    return {
        backgroundColor: `${cor}24`,
        borderColor: `${cor}70`,
        color: cor,
    };
}
export const GavetaGerenciamentoTags = ({ isOpen, onClose, provider, onSuccess, titulo = 'Gerenciar Etiquetas', subtitulo = 'Crie e edite tags de classificação', }) => {
    const [tags, setTags] = useState([]);
    const [loading, setLoading] = useState(false);
    const [salvando, setSalvando] = useState(false);
    const [tagId, setTagId] = useState(null);
    const [nome, setNome] = useState('');
    const [icone, setIcone] = useState('');
    const [cor, setCor] = useState('#4CAF50');
    const carregarTags = async () => {
        setLoading(true);
        try {
            const data = await provider.listarTags();
            setTags(data || []);
        }
        catch (err) {
            console.error(err);
            toast.error(`Erro ao carregar tags: ${err?.message || 'Falha inesperada'}`);
        }
        finally {
            setLoading(false);
        }
    };
    useEffect(() => {
        if (isOpen) {
            carregarTags();
            const originalOverflow = document.body.style.overflow;
            document.body.style.overflow = 'hidden';
            return () => {
                document.body.style.overflow = originalOverflow;
            };
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [isOpen]);
    const limparForm = () => {
        setTagId(null);
        setNome('');
        setIcone('');
        setCor('#4CAF50');
    };
    const handleSalvar = async (e) => {
        e.preventDefault();
        if (!nome.trim()) {
            toast.error('O nome da tag é obrigatório.');
            return;
        }
        setSalvando(true);
        try {
            const payload = {
                nome: nome.trim(),
                icone: icone.trim() || null,
                cor,
            };
            if (tagId) {
                await provider.atualizarTag(tagId, payload);
                toast.success('Tag atualizada com sucesso!');
            }
            else {
                await provider.criarTag(payload);
                toast.success('Tag criada com sucesso!');
            }
            limparForm();
            await carregarTags();
            onSuccess?.();
        }
        catch (err) {
            console.error(err);
            toast.error(`Erro ao salvar tag: ${err?.message || 'Falha inesperada'}`);
        }
        finally {
            setSalvando(false);
        }
    };
    const handleEditar = (tag) => {
        setTagId(tag.id);
        setNome(tag.nome);
        setIcone(tag.icone || '');
        setCor(tag.cor || '#4CAF50');
    };
    const handleExcluir = async (id, tagNome) => {
        const confirmado = window.confirm(`Tem certeza de que deseja excluir a tag "${tagNome}"? Ela será removida de todos os cadastros.`);
        if (!confirmado)
            return;
        setLoading(true);
        try {
            await provider.excluirTag(id);
            toast.success('Tag excluída com sucesso!');
            if (tagId === id) {
                limparForm();
            }
            await carregarTags();
            onSuccess?.();
        }
        catch (err) {
            console.error(err);
            toast.error(`Erro ao excluir tag: ${err?.message || 'Falha inesperada'}`);
        }
        finally {
            setLoading(false);
        }
    };
    if (!isOpen)
        return null;
    return createPortal(_jsxs(_Fragment, { children: [_jsx("div", { onClick: onClose, className: "fixed inset-0 z-[9990] bg-cosmic-void/80 backdrop-blur-md" }), _jsxs(motion.div, { initial: { x: '100%' }, animate: { x: 0 }, exit: { x: '100%' }, transition: { type: 'spring', damping: 25, stiffness: 200 }, className: "fixed inset-y-0 right-0 z-[9995] w-full max-w-4xl bg-surface-dark border-l border-cosmic-light/20 shadow-[-15px_0_35px_rgba(0,0,0,0.6)] flex flex-col font-sans", children: [_jsxs("div", { className: "flex items-center justify-between p-6 border-b border-cosmic-light/10 shrink-0", children: [_jsxs("div", { className: "flex items-center gap-3", children: [_jsx("div", { className: "w-10 h-10 bg-brand-primary/10 rounded-xl border border-brand-primary/30 flex items-center justify-center", children: _jsx(TagIcon, { className: "w-5 h-5 text-brand-primary" }) }), _jsxs("div", { children: [_jsx("h2", { className: "text-lg font-bold text-surface-light", children: titulo }), _jsx("p", { className: "text-xs text-cosmic-light", children: subtitulo })] })] }), _jsx("button", { type: "button", onClick: onClose, className: "p-2 rounded-xl text-cosmic-light hover:text-red-400 hover:bg-red-400/10 transition-all", children: _jsx(X, { className: "w-6 h-6" }) })] }), _jsxs("div", { className: "flex-1 overflow-y-auto p-6 space-y-6", children: [_jsxs("form", { onSubmit: handleSalvar, className: "bg-cosmic-void/40 border border-cosmic-light/10 p-5 rounded-2xl space-y-4", children: [_jsx("h3", { className: "text-xs font-bold text-surface-light uppercase tracking-wider", children: tagId ? 'Editar Etiqueta' : 'Nova Etiqueta' }), _jsxs("div", { className: "grid grid-cols-4 gap-3", children: [_jsxs("div", { className: "col-span-1 space-y-1", children: [_jsx("label", { className: "text-[10px] font-bold text-cosmic-light uppercase tracking-wider", children: "Emoji" }), _jsx("input", { type: "text", value: icone, onChange: (e) => setIcone(e.target.value), placeholder: "\uD83C\uDFF7\uFE0F", maxLength: 4, className: "w-full bg-cosmic-void border border-cosmic-light/20 rounded-xl p-3 text-sm text-center text-surface-light focus:outline-none focus:border-brand-primary font-bold" })] }), _jsxs("div", { className: "col-span-3 space-y-1", children: [_jsx("label", { className: "text-[10px] font-bold text-cosmic-light uppercase tracking-wider", children: "Nome da Tag" }), _jsx("input", { type: "text", value: nome, onChange: (e) => setNome(e.target.value), placeholder: "Ex: Cliente, Fornecedor, S\u00F3cio...", className: "w-full bg-cosmic-void border border-cosmic-light/20 rounded-xl p-3 text-sm text-surface-light focus:outline-none focus:border-brand-primary", required: true })] })] }), _jsxs("div", { className: "space-y-2", children: [_jsxs("div", { className: "flex items-center justify-between", children: [_jsx("label", { className: "text-[10px] font-bold text-cosmic-light uppercase tracking-wider", children: "Sugest\u00F5es de \u00CDcones" }), icone && (_jsx("button", { type: "button", onClick: () => setIcone(''), className: "text-[10px] font-bold text-cosmic-light/70 hover:text-red-400 transition-colors", children: "Limpar \u00EDcone" }))] }), _jsx("div", { className: "flex items-center gap-1.5 flex-wrap", children: ICONES_SUGERIDOS.map((emoji) => (_jsx("button", { type: "button", onClick: () => setIcone(emoji), className: `w-8 h-8 rounded-lg flex items-center justify-center text-base transition-all border ${icone === emoji
                                                        ? 'bg-brand-primary/20 border-brand-primary scale-110'
                                                        : 'bg-cosmic-void/60 border-cosmic-light/10 hover:border-brand-primary/40 hover:bg-cosmic-void'}`, title: `Usar ${emoji}`, children: emoji }, emoji))) })] }), _jsxs("div", { className: "space-y-2", children: [_jsx("label", { className: "text-[10px] font-bold text-cosmic-light uppercase tracking-wider block", children: "Cor da Etiqueta" }), _jsxs("div", { className: "flex items-center gap-2 flex-wrap", children: [CORES_PREDEFINIDAS.map((c) => (_jsx("button", { type: "button", onClick: () => setCor(c), style: { backgroundColor: c }, className: `w-6 h-6 rounded-full transition-transform ${cor.toLowerCase() === c.toLowerCase()
                                                            ? 'scale-110 ring-2 ring-white ring-offset-2 ring-offset-surface-dark'
                                                            : 'opacity-70 hover:opacity-100'}`, title: c }, c))), _jsx("input", { type: "color", value: cor, onChange: (e) => setCor(e.target.value), className: "w-7 h-7 rounded-lg bg-transparent border border-cosmic-light/30 cursor-pointer", title: "Escolher cor personalizada" })] })] }), _jsxs("div", { className: "flex gap-2 pt-2", children: [tagId && (_jsx(Button, { type: "button", variant: "ghost", onClick: limparForm, className: "flex-1", children: "Cancelar" })), _jsx(Button, { type: "submit", variant: "brand", isLoading: salvando, icon: tagId ? _jsx(Check, { className: "w-4 h-4" }) : _jsx(Plus, { className: "w-4 h-4" }), className: "flex-1", children: tagId ? 'Salvar Alterações' : 'Criar Etiqueta' })] })] }), _jsxs("div", { className: "space-y-3", children: [_jsx("div", { className: "flex items-center justify-between", children: _jsxs("h3", { className: "text-xs font-bold text-cosmic-light uppercase tracking-wider", children: ["Etiquetas Cadastradas (", tags.length, ")"] }) }), loading ? (_jsx("div", { className: "flex justify-center py-8 text-brand-primary", children: _jsx(Loader2, { className: "w-6 h-6 animate-spin" }) })) : tags.length === 0 ? (_jsx("div", { className: "text-center py-8 bg-cosmic-void/30 border border-dashed border-cosmic-light/20 rounded-2xl", children: _jsx("p", { className: "text-xs text-cosmic-light", children: "Nenhuma etiqueta cadastrada ainda." }) })) : (_jsx("div", { className: "flex flex-wrap gap-2.5", children: tags.map((tag) => {
                                            const tagStyle = getTagContrastStyle(tag.cor);
                                            const isEditing = tagId === tag.id;
                                            return (_jsxs("div", { style: tagStyle, className: `group inline-flex items-center gap-1.5 pl-3 pr-1.5 py-1.5 rounded-full text-xs font-bold border transition-all shadow-sm ${isEditing ? 'ring-2 ring-brand-primary ring-offset-2 ring-offset-surface-dark' : 'hover:brightness-110'}`, children: [tag.icone && _jsx("span", { className: "text-sm leading-none", children: tag.icone }), _jsx("span", { className: "whitespace-nowrap", children: tag.nome }), _jsxs("div", { className: "flex items-center gap-0.5 ml-1 pl-1.5 border-l border-current/25", children: [_jsx("button", { type: "button", onClick: () => handleEditar(tag), className: "p-1 rounded-full opacity-70 hover:opacity-100 hover:bg-black/20 transition-all cursor-pointer", title: `Editar "${tag.nome}"`, children: _jsx(Edit2, { className: "w-3 h-3" }) }), _jsx("button", { type: "button", onClick: () => handleExcluir(tag.id, tag.nome), className: "p-1 rounded-full opacity-70 hover:opacity-100 hover:text-red-400 hover:bg-red-500/15 transition-all cursor-pointer", title: `Excluir "${tag.nome}"`, children: _jsx(Trash2, { className: "w-3 h-3" }) })] })] }, tag.id));
                                        }) }))] })] })] })] }), document.body);
};
export default GavetaGerenciamentoTags;
//# sourceMappingURL=GavetaGerenciamentoTags.js.map