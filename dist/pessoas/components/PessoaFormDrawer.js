import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
// src/pessoas/components/PessoaFormDrawer.tsx
import { useState, useEffect, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Save, UserPlus, UserCog, MapPin, Plus, Trash2, Star, User, Building2, Loader2, } from 'lucide-react';
import { clsx } from 'clsx';
import toast from 'react-hot-toast';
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
export const PessoaFormDrawer = ({ isOpen, onClose, pessoaInicial, features = {}, tagsDisponiveis = [], onSave, onBuscarSugestoesEndereco, onBuscarEmpresas, onUploadAvatar, onCreateTag, onImageChange, onImageRemove, isCompressingAvatar = false, renderExtraFormSections, }) => {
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
            uf: null,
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
    return createPortal(_jsx(AnimatePresence, { children: isOpen && (_jsxs("div", { className: "fixed inset-0 z-[9998] flex justify-end", children: [_jsx(motion.div, { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 }, onClick: onClose, className: "absolute inset-0 bg-black/60 backdrop-blur-sm cursor-pointer" }), _jsxs(motion.div, { initial: { x: '100%' }, animate: { x: 0 }, exit: { x: '100%' }, transition: { type: 'spring', damping: 25, stiffness: 200 }, className: "relative w-[96vw] max-w-none bg-surface-dark border-l border-cosmic-light/20 h-full flex flex-col shadow-2xl", children: [_jsxs("div", { className: "px-5 py-2.5 border-b border-cosmic-light/10 bg-cosmic-void flex flex-wrap justify-between items-center gap-3 shrink-0", children: [_jsxs("div", { className: "flex items-center gap-2.5 min-w-0", children: [_jsx("div", { className: "p-1.5 rounded-lg bg-brand-primary/15 text-brand-primary border border-brand-primary/30 shrink-0", children: isEdicao ? _jsx(UserCog, { className: "w-4 h-4" }) : _jsx(UserPlus, { className: "w-4 h-4" }) }), _jsx("div", { className: "min-w-0", children: _jsxs("h2", { className: "text-sm font-bold text-surface-light leading-tight truncate", children: [isEdicao ? 'Editar Cadastro' : 'Novo Cadastro', isEdicao && form.nome ? (_jsxs("span", { className: "text-cosmic-light/70 font-normal", children: [" \u2014 ", form.nome] })) : null] }) })] }), _jsxs("div", { className: "flex flex-wrap items-center gap-2", children: [features.suportarPJ !== false && (_jsxs("div", { className: "inline-flex bg-surface-dark border border-cosmic-light/20 rounded-lg p-0.5", children: [_jsxs("button", { type: "button", disabled: isSaving, onClick: () => handlePatch({ tipo: 'pf' }), title: "Pessoa F\u00EDsica", className: clsx('px-2.5 py-1 rounded-md text-[11px] font-bold flex items-center gap-1 transition-all cursor-pointer', form.tipo !== 'pj'
                                                        ? 'bg-brand-primary text-white shadow-sm'
                                                        : 'text-cosmic-light hover:text-surface-light'), children: [_jsx(User, { className: "w-3 h-3" }), " PF"] }), _jsxs("button", { type: "button", disabled: isSaving, onClick: () => handlePatch({ tipo: 'pj' }), title: "Pessoa Jur\u00EDdica", className: clsx('px-2.5 py-1 rounded-md text-[11px] font-bold flex items-center gap-1 transition-all cursor-pointer', form.tipo === 'pj'
                                                        ? 'bg-brand-primary text-white shadow-sm'
                                                        : 'text-cosmic-light hover:text-surface-light'), children: [_jsx(Building2, { className: "w-3 h-3" }), " PJ"] })] })), Boolean(features.suportarStatusBloqueado) && (_jsx("div", { className: "inline-flex bg-surface-dark border border-cosmic-light/20 rounded-lg p-0.5", children: [
                                                { value: 'ativo', label: 'Ativo', activeCls: 'bg-emerald-500 text-white' },
                                                { value: 'inativo', label: 'Inativo', activeCls: 'bg-slate-600 text-white' },
                                                { value: 'bloqueado', label: 'Bloqueado', activeCls: 'bg-red-500 text-white' },
                                            ].map((st) => (_jsx("button", { type: "button", disabled: isSaving, onClick: () => handlePatch({ status: st.value, ativo: st.value === 'ativo' }), className: clsx('px-2 py-1 rounded-md text-[11px] font-bold transition-all cursor-pointer', form.status === st.value
                                                    ? st.activeCls
                                                    : 'text-cosmic-light hover:text-surface-light'), children: st.label }, st.value))) })), _jsxs("div", { className: "flex items-center gap-1.5 pl-1 border-l border-cosmic-light/15", children: [_jsx("button", { type: "submit", form: "pessoa-form-drawer-form", disabled: isSaving, title: isEdicao ? 'Salvar alterações' : 'Salvar cadastro', className: "p-2 rounded-lg bg-brand-primary hover:bg-brand-primary/90 text-white shadow-sm transition-all cursor-pointer disabled:opacity-50", children: isSaving ? (_jsx(Loader2, { className: "w-4 h-4 animate-spin" })) : (_jsx(Save, { className: "w-4 h-4" })) }), _jsx("button", { type: "button", onClick: onClose, disabled: isSaving, title: "Cancelar e fechar", className: "p-2 rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500 hover:text-white border border-red-500/30 transition-all cursor-pointer disabled:opacity-50", children: _jsx(X, { className: "w-4 h-4" }) })] })] })] }), _jsx("form", { id: "pessoa-form-drawer-form", onSubmit: handleSubmit, className: "flex-1 overflow-y-auto custom-scrollbar p-5 bg-surface-dark/50", children: _jsxs("div", { className: "grid grid-cols-1 lg:grid-cols-2 gap-6 items-start", children: [_jsxs("div", { className: "space-y-5 min-w-0", children: [_jsx(IdentificacaoSection, { pessoa: form, onChange: handlePatch, suportarPJ: features.suportarPJ !== false, suportarRG: Boolean(features.suportarRG), suportarStatusBloqueado: Boolean(features.suportarStatusBloqueado), ocultarTogglesHeader: true, onImageChange: avatarEditable ? handleAvatarUpload : undefined, onImageRemove: onImageRemove ?? (() => handlePatch({ avatarUrl: null })), isCompressingAvatar: isCompressingAvatar || uploadingAvatar, disabled: isSaving }), _jsx("hr", { className: "border-cosmic-light/10" }), _jsx(ContatosSection, { contatos: form.contatos, onChange: (contatos) => handlePatch({ contatos }), tiposPermitidos: features.tiposContatoPermitidos, disabled: isSaving }), features.suportarEnderecos === 'unico' && (_jsxs(_Fragment, { children: [_jsx("hr", { className: "border-cosmic-light/10" }), _jsxs("div", { className: "space-y-3", children: [_jsxs("h3", { className: "text-xs font-bold uppercase tracking-wider text-cosmic-light flex items-center gap-2", children: [_jsx(MapPin, { className: "w-4 h-4 text-brand-primary" }), " Endere\u00E7o"] }), _jsx(FormEndereco, { value: enderecoUnicoForm, onChange: handleEnderecoUnicoChange, onBuscarSugestoes: onBuscarSugestoesEndereco, onNotify: (msg, type) => type === 'error' ? toast.error(msg) : toast(msg) })] })] })), features.suportarEnderecos === 'multiplos' && (_jsxs(_Fragment, { children: [_jsx("hr", { className: "border-cosmic-light/10" }), _jsxs("div", { className: "space-y-3", children: [_jsxs("div", { className: "flex items-center justify-between", children: [_jsxs("h3", { className: "text-xs font-bold uppercase tracking-wider text-cosmic-light flex items-center gap-2", children: [_jsx(MapPin, { className: "w-4 h-4 text-brand-primary" }), " Endere\u00E7os (", form.enderecos.length, ")"] }), _jsxs("button", { type: "button", disabled: isSaving, onClick: handleAdicionarEndereco, className: "inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold bg-brand-primary/15 text-brand-primary border border-brand-primary/30 hover:bg-brand-primary hover:text-white transition-all cursor-pointer", children: [_jsx(Plus, { className: "w-3.5 h-3.5" }), " Adicionar Endere\u00E7o"] })] }), form.enderecos.length === 0 ? (_jsx("p", { className: "text-xs text-cosmic-light/60 italic", children: "Nenhum endere\u00E7o cadastrado. Clique em \u201CAdicionar Endere\u00E7o\u201D para informar." })) : (_jsx("div", { className: "space-y-4", children: form.enderecos.map((end, idx) => (_jsx(FormEndereco, { value: enderecoBaseParaForm(end), onChange: (val) => handleAtualizarEnderecoIdx(idx, val), onBuscarSugestoes: onBuscarSugestoesEndereco, onNotify: (msg, type) => type === 'error' ? toast.error(msg) : toast(msg), headerActions: _jsxs(_Fragment, { children: [_jsx("select", { value: end.tipo || 'casa', disabled: isSaving, onChange: (e) => handleAlterarTipoEndereco(idx, e.target.value), className: "bg-surface-dark border border-cosmic-light/20 rounded-lg px-2 py-1 text-[11px] font-bold text-surface-light focus:outline-none focus:border-brand-primary", children: TIPOS_ENDERECO.map((opt) => (_jsx("option", { value: opt.value, children: opt.label }, opt.value))) }), _jsx("button", { type: "button", disabled: isSaving, onClick: () => handleDefinirEnderecoPrincipal(idx), title: end.principal ? 'Endereço principal' : 'Tornar endereço principal', className: clsx('p-1.5 rounded-lg transition-all cursor-pointer border', end.principal
                                                                                    ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                                                                                    : 'bg-white/5 text-cosmic-light/60 border-transparent hover:text-amber-300'), children: _jsx(Star, { className: clsx('w-3.5 h-3.5', end.principal && 'fill-amber-300') }) }), _jsx("button", { type: "button", disabled: isSaving, onClick: () => handleRemoverEndereco(idx), title: "Remover endere\u00E7o", className: "p-1.5 rounded-lg text-cosmic-light/70 hover:text-red-400 hover:bg-red-500/10 transition-colors cursor-pointer", children: _jsx(Trash2, { className: "w-3.5 h-3.5" }) })] }) }, end.id || idx))) }))] })] }))] }), _jsxs("div", { className: "space-y-5 min-w-0", children: [features.suportarPix && (_jsx(PixSection, { chaves: form.chavesPix, onChange: (chavesPix) => handlePatch({ chavesPix }), modo: features.suportarPix, sugestoes: pixSugestoes, disabled: isSaving })), features.suportarProfissional && (_jsxs(_Fragment, { children: [features.suportarPix && _jsx("hr", { className: "border-cosmic-light/10" }), _jsx(ProfissionalSection, { pessoa: form, onChange: handlePatch, onBuscarEmpresas: onBuscarEmpresas, disabled: isSaving })] })), features.suportarTags !== false && (tagsDisponiveis.length > 0 || Boolean(onCreateTag)) && (_jsxs(_Fragment, { children: [_jsx("hr", { className: "border-cosmic-light/10" }), _jsx(TagsSection, { tagsDisponiveis: tagsDisponiveis, tagsSelecionadas: form.tags, onChange: (tags) => handlePatch({ tags }), onCreateTag: onCreateTag, disabled: isSaving })] })), renderExtraFormSections?.({ pessoa: form, onChange: handlePatch }), features.suportarObservacoes !== false && (_jsxs(_Fragment, { children: [_jsx("hr", { className: "border-cosmic-light/10" }), _jsx(DetalhesObservacoesSection, { value: form.observacoes || '', onChange: (observacoes) => handlePatch({ observacoes }), disabled: isSaving })] }))] })] }) })] })] })) }), document.body);
};
export default PessoaFormDrawer;
//# sourceMappingURL=PessoaFormDrawer.js.map