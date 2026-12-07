import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
// src/pessoas/components/PessoaFormDrawer.tsx
import { useState, useEffect, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Save, UserPlus, UserCog, MapPin, Plus, Trash2, Star } from 'lucide-react';
import { clsx } from 'clsx';
import toast from 'react-hot-toast';
import { Button } from '../../ui/Button.js';
import { comprimirImagem, COMPRESSION_DEFAULTS } from '../../utils/imageUtils.js';
import { FormEndereco } from '../../enderecos/FormEndereco.js';
import { IdentificacaoSection } from '../sections/IdentificacaoSection.js';
import { ContatosSection } from '../sections/ContatosSection.js';
import { PixSection } from '../sections/PixSection.js';
import { ProfissionalSection } from '../sections/ProfissionalSection.js';
import { TagsSection } from '../sections/TagsSection.js';
import { DetalhesObservacoesSection } from '../sections/DetalhesObservacoesSection.js';
const TIPOS_ENDERECO = [
    { value: 'casa', label: 'Residencial / Casa' },
    { value: 'fazenda', label: 'Fazenda / Sítio' },
    { value: 'chacara', label: 'Chácara' },
    { value: 'comercial', label: 'Comercial' },
    { value: 'escritorio', label: 'Escritório' },
    { value: 'outro', label: 'Outro' },
];
const criarPessoaVazia = () => ({
    tipo: 'pf',
    nome: '',
    apelido: null,
    documento: null,
    rgIe: null,
    dataNascimento: null,
    avatarUrl: null,
    status: 'ativo',
    ativo: true,
    empresa: null,
    departamento: null,
    funcao: null,
    observacoes: null,
    contatos: [],
    chavesPix: [],
    tags: [],
    enderecos: [],
    relacionamentos: [],
});
const enderecoBaseParaForm = (end) => ({
    logradouroId: end?.id,
    cep: end?.cep || '',
    logradouro: end?.logradouro || '',
    bairro: end?.bairro || '',
    numero: end?.numero || '',
    complemento: end?.complemento || '',
    cidade: end?.cidade || '',
    uf: end?.uf || '',
});
const enderecoFormParaBase = (val, anterior) => ({
    id: val.logradouroId ?? anterior?.id,
    tipo: anterior?.tipo || 'casa',
    principal: anterior?.principal ?? false,
    cep: val.cep || null,
    logradouro: val.logradouro || '',
    bairro: val.bairro || null,
    numero: val.numero || null,
    complemento: val.complemento || null,
    cidade: val.cidade || null,
    uf: val.uf || null,
});
export const PessoaFormDrawer = ({ isOpen, onClose, pessoaInicial, features = {}, tagsDisponiveis = [], onSave, onBuscarSugestoesEndereco, onUploadAvatar, onCreateTag, onImageChange, onImageRemove, isCompressingAvatar = false, renderExtraFormSections, }) => {
    const [form, setForm] = useState(criarPessoaVazia);
    const [isSaving, setIsSaving] = useState(false);
    const [uploadingAvatar, setUploadingAvatar] = useState(false);
    useEffect(() => {
        if (isOpen) {
            setForm(pessoaInicial ? { ...criarPessoaVazia(), ...pessoaInicial } : criarPessoaVazia());
        }
    }, [isOpen, pessoaInicial]);
    const handlePatch = (patch) => {
        setForm((prev) => ({ ...prev, ...patch }));
    };
    const handleAvatarUpload = async (file) => {
        if (onImageChange) {
            onImageChange(file);
            return;
        }
        if (!onUploadAvatar)
            return;
        setUploadingAvatar(true);
        try {
            const comprimido = await comprimirImagem(file, COMPRESSION_DEFAULTS.AVATAR);
            const url = await onUploadAvatar(comprimido, form.id);
            handlePatch({ avatarUrl: url });
            toast.success('Foto atualizada!');
        }
        catch (err) {
            toast.error(err?.message || 'Erro ao enviar foto.');
        }
        finally {
            setUploadingAvatar(false);
        }
    };
    // Sugestões inteligentes para a PixSection a partir do CPF/CNPJ e contatos já digitados
    const pixSugestoes = useMemo(() => {
        const telefones = form.contatos
            .filter((c) => ['whatsapp', 'celular', 'telefone'].includes(c.tipo) && c.valor?.trim())
            .map((c) => c.valor);
        const emails = form.contatos
            .filter((c) => c.tipo === 'email' && c.valor?.trim())
            .map((c) => c.valor);
        return {
            cpfCnpj: form.documento,
            telefones,
            emails,
        };
    }, [form.documento, form.contatos]);
    const enderecoUnicoForm = useMemo(() => enderecoBaseParaForm(form.enderecos[0]), [form.enderecos]);
    const handleEnderecoUnicoChange = (next) => {
        const base = enderecoFormParaBase(next, form.enderecos[0]);
        const temAlgumDado = Boolean(base.cep || base.logradouro || base.bairro || base.numero || base.cidade);
        handlePatch({
            enderecos: temAlgumDado ? [{ ...base, principal: true }, ...form.enderecos.slice(1)] : form.enderecos.slice(1),
        });
    };
    const handleAdicionarEndereco = () => {
        const novo = {
            tipo: 'casa',
            principal: form.enderecos.length === 0,
            cep: null,
            logradouro: '',
            bairro: null,
            numero: null,
            complemento: null,
            cidade: null,
            uf: 'SP',
        };
        handlePatch({ enderecos: [...form.enderecos, novo] });
    };
    const handleAtualizarEnderecoIdx = (idx, nextForm) => {
        const nextList = form.enderecos.map((end, i) => i === idx ? enderecoFormParaBase(nextForm, end) : end);
        handlePatch({ enderecos: nextList });
    };
    const handleAlterarTipoEndereco = (idx, tipo) => {
        handlePatch({
            enderecos: form.enderecos.map((end, i) => (i === idx ? { ...end, tipo } : end)),
        });
    };
    const handleDefinirEnderecoPrincipal = (idx) => {
        handlePatch({
            enderecos: form.enderecos.map((end, i) => ({ ...end, principal: i === idx })),
        });
    };
    const handleRemoverEndereco = (idx) => {
        const restantes = form.enderecos.filter((_, i) => i !== idx);
        if (restantes.length > 0 && !restantes.some((e) => e.principal)) {
            restantes[0] = { ...restantes[0], principal: true };
        }
        handlePatch({ enderecos: restantes });
    };
    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!form.nome.trim()) {
            toast.error('O nome é obrigatório.');
            return;
        }
        setIsSaving(true);
        try {
            const enderecosValidos = form.enderecos.filter((end) => Boolean(end.logradouro?.trim() || end.cep?.trim()));
            await onSave({
                ...form,
                nome: form.nome.trim(),
                apelido: form.apelido?.trim() || null,
                observacoes: form.observacoes?.trim() || null,
                enderecos: enderecosValidos,
            });
            onClose();
        }
        catch (err) {
            toast.error(err?.message || 'Erro ao salvar cadastro.');
        }
        finally {
            setIsSaving(false);
        }
    };
    const isEdicao = Boolean(pessoaInicial?.id);
    const avatarEditable = Boolean(onImageChange || onUploadAvatar);
    return createPortal(_jsx(AnimatePresence, { children: isOpen && (_jsxs("div", { className: "fixed inset-0 z-[9998] flex justify-end", children: [_jsx(motion.div, { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 }, onClick: onClose, className: "absolute inset-0 bg-black/60 backdrop-blur-sm cursor-pointer" }), _jsxs(motion.div, { initial: { x: '100%' }, animate: { x: 0 }, exit: { x: '100%' }, transition: { type: 'spring', damping: 25, stiffness: 200 }, className: "relative w-full max-w-2xl bg-surface-dark border-l border-cosmic-light/20 h-full flex flex-col shadow-2xl", children: [_jsxs("div", { className: "p-6 border-b border-cosmic-light/10 bg-cosmic-void flex justify-between items-center shrink-0", children: [_jsxs("div", { className: "flex items-center gap-3", children: [_jsx("div", { className: "p-2.5 rounded-xl bg-brand-primary/15 text-brand-primary border border-brand-primary/30", children: isEdicao ? _jsx(UserCog, { className: "w-5 h-5" }) : _jsx(UserPlus, { className: "w-5 h-5" }) }), _jsxs("div", { children: [_jsx("h2", { className: "text-lg font-bold text-surface-light", children: isEdicao ? 'Editar Cadastro' : 'Novo Cadastro' }), _jsx("p", { className: "text-xs text-cosmic-light/70", children: isEdicao ? form.nome || 'Atualize os dados abaixo' : 'Preencha os dados da pessoa' })] })] }), _jsx("button", { type: "button", onClick: onClose, className: "text-cosmic-light hover:text-red-400 p-2 bg-white/5 rounded-full transition-colors", children: _jsx(X, { size: 20 }) })] }), _jsxs("form", { id: "pessoa-form-drawer-form", onSubmit: handleSubmit, className: "flex-1 overflow-y-auto custom-scrollbar p-6 space-y-6 bg-surface-dark/50", children: [_jsx(IdentificacaoSection, { pessoa: form, onChange: handlePatch, suportarPJ: features.suportarPJ !== false, suportarRG: Boolean(features.suportarRG), suportarStatusBloqueado: Boolean(features.suportarStatusBloqueado), onImageChange: avatarEditable ? handleAvatarUpload : undefined, onImageRemove: onImageRemove ?? (() => handlePatch({ avatarUrl: null })), isCompressingAvatar: isCompressingAvatar || uploadingAvatar, disabled: isSaving }), _jsx("hr", { className: "border-cosmic-light/10" }), _jsx(ContatosSection, { contatos: form.contatos, onChange: (contatos) => handlePatch({ contatos }), tiposPermitidos: features.tiposContatoPermitidos, disabled: isSaving }), features.suportarPix && (_jsxs(_Fragment, { children: [_jsx("hr", { className: "border-cosmic-light/10" }), _jsx(PixSection, { chaves: form.chavesPix, onChange: (chavesPix) => handlePatch({ chavesPix }), modo: features.suportarPix, sugestoes: pixSugestoes, disabled: isSaving })] })), features.suportarEnderecos === 'unico' && (_jsxs(_Fragment, { children: [_jsx("hr", { className: "border-cosmic-light/10" }), _jsxs("div", { className: "space-y-3", children: [_jsxs("h3", { className: "text-xs font-bold uppercase tracking-wider text-cosmic-light flex items-center gap-2", children: [_jsx(MapPin, { className: "w-4 h-4 text-brand-primary" }), " Endere\u00E7o"] }), _jsx(FormEndereco, { value: enderecoUnicoForm, onChange: handleEnderecoUnicoChange, onBuscarSugestoes: onBuscarSugestoesEndereco, onNotify: (msg, type) => type === 'error' ? toast.error(msg) : toast(msg) })] })] })), features.suportarEnderecos === 'multiplos' && (_jsxs(_Fragment, { children: [_jsx("hr", { className: "border-cosmic-light/10" }), _jsxs("div", { className: "space-y-3", children: [_jsxs("div", { className: "flex items-center justify-between", children: [_jsxs("h3", { className: "text-xs font-bold uppercase tracking-wider text-cosmic-light flex items-center gap-2", children: [_jsx(MapPin, { className: "w-4 h-4 text-brand-primary" }), " Endere\u00E7os (", form.enderecos.length, ")"] }), _jsxs("button", { type: "button", disabled: isSaving, onClick: handleAdicionarEndereco, className: "inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold bg-brand-primary/15 text-brand-primary border border-brand-primary/30 hover:bg-brand-primary hover:text-white transition-all", children: [_jsx(Plus, { className: "w-3.5 h-3.5" }), " Adicionar Endere\u00E7o"] })] }), form.enderecos.length === 0 ? (_jsx("p", { className: "text-xs text-cosmic-light/60 italic", children: "Nenhum endere\u00E7o cadastrado. Clique em \u201CAdicionar Endere\u00E7o\u201D para informar." })) : (_jsx("div", { className: "space-y-4", children: form.enderecos.map((end, idx) => (_jsxs("div", { className: "p-4 rounded-2xl bg-cosmic-void/35 border border-cosmic-light/15 space-y-3", children: [_jsxs("div", { className: "flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-cosmic-light/10", children: [_jsx("select", { value: end.tipo || 'casa', disabled: isSaving, onChange: (e) => handleAlterarTipoEndereco(idx, e.target.value), className: "bg-surface-dark border border-cosmic-light/20 rounded-xl px-2.5 py-1 text-xs font-bold text-surface-light focus:outline-none focus:border-brand-primary", children: TIPOS_ENDERECO.map((opt) => (_jsx("option", { value: opt.value, children: opt.label }, opt.value))) }), _jsxs("div", { className: "flex items-center gap-2", children: [_jsxs("button", { type: "button", disabled: isSaving, onClick: () => handleDefinirEnderecoPrincipal(idx), className: clsx('inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all', end.principal
                                                                                    ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                                                                                    : 'bg-white/5 text-cosmic-light hover:text-surface-light'), children: [_jsx(Star, { className: "w-3 h-3" }), end.principal ? 'Principal' : 'Tornar Principal'] }), _jsx("button", { type: "button", disabled: isSaving, onClick: () => handleRemoverEndereco(idx), title: "Remover endere\u00E7o", className: "p-1.5 rounded-lg text-cosmic-light/70 hover:text-red-400 hover:bg-red-500/10 transition-colors", children: _jsx(Trash2, { className: "w-3.5 h-3.5" }) })] })] }), _jsx(FormEndereco, { value: enderecoBaseParaForm(end), onChange: (val) => handleAtualizarEnderecoIdx(idx, val), onBuscarSugestoes: onBuscarSugestoesEndereco, onNotify: (msg, type) => type === 'error' ? toast.error(msg) : toast(msg) })] }, end.id || idx))) }))] })] })), features.suportarProfissional && (_jsxs(_Fragment, { children: [_jsx("hr", { className: "border-cosmic-light/10" }), _jsx(ProfissionalSection, { pessoa: form, onChange: handlePatch, disabled: isSaving })] })), features.suportarTags !== false && (tagsDisponiveis.length > 0 || Boolean(onCreateTag)) && (_jsxs(_Fragment, { children: [_jsx("hr", { className: "border-cosmic-light/10" }), _jsx(TagsSection, { tagsDisponiveis: tagsDisponiveis, tagsSelecionadas: form.tags, onChange: (tags) => handlePatch({ tags }), onCreateTag: onCreateTag, disabled: isSaving })] })), renderExtraFormSections?.({ pessoa: form, onChange: handlePatch }), features.suportarObservacoes !== false && (_jsx(DetalhesObservacoesSection, { value: form.observacoes || '', onChange: (observacoes) => handlePatch({ observacoes }), disabled: isSaving }))] }), _jsxs("div", { className: "p-4 border-t border-cosmic-light/10 bg-cosmic-void/90 flex justify-end gap-3 shrink-0", children: [_jsx("button", { type: "button", onClick: onClose, disabled: isSaving, className: "px-5 py-2.5 rounded-xl text-sm font-medium text-cosmic-light hover:bg-white/5 transition-colors disabled:opacity-50", children: "Cancelar" }), _jsx(Button, { type: "submit", form: "pessoa-form-drawer-form", variant: "brand", isLoading: isSaving, icon: _jsx(Save, { className: "w-4 h-4" }), children: isEdicao ? 'Salvar Alterações' : 'Cadastrar' })] })] })] })) }), document.body);
};
export default PessoaFormDrawer;
//# sourceMappingURL=PessoaFormDrawer.js.map