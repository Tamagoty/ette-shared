import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
// src/pessoas/components/PessoaFormDrawer.tsx
import { useState, useEffect, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Save, UserPlus, UserCog, MapPin } from 'lucide-react';
import toast from 'react-hot-toast';
import { Button } from '../../ui/Button.js';
import { FormEndereco } from '../../enderecos/FormEndereco.js';
import { IdentificacaoSection } from '../sections/IdentificacaoSection.js';
import { ContatosSection } from '../sections/ContatosSection.js';
import { PixSection } from '../sections/PixSection.js';
import { ProfissionalSection } from '../sections/ProfissionalSection.js';
import { TagsSection } from '../sections/TagsSection.js';
import { DetalhesObservacoesSection } from '../sections/DetalhesObservacoesSection.js';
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
const enderecoFormParaBase = (val) => ({
    id: val.logradouroId,
    cep: val.cep || null,
    logradouro: val.logradouro || '',
    bairro: val.bairro || null,
    numero: val.numero || null,
    complemento: val.complemento || null,
    cidade: val.cidade || null,
    uf: val.uf || null,
});
export const PessoaFormDrawer = ({ isOpen, onClose, pessoaInicial, features = {}, tagsDisponiveis = [], onSave, onBuscarSugestoesEndereco, onImageChange, onImageRemove, isCompressingAvatar = false, renderExtraFormSections, }) => {
    const [form, setForm] = useState(criarPessoaVazia);
    const [isSaving, setIsSaving] = useState(false);
    useEffect(() => {
        if (isOpen) {
            setForm(pessoaInicial ? { ...criarPessoaVazia(), ...pessoaInicial } : criarPessoaVazia());
        }
    }, [isOpen, pessoaInicial]);
    const handlePatch = (patch) => {
        setForm((prev) => ({ ...prev, ...patch }));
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
    const enderecoAtualForm = useMemo(() => enderecoBaseParaForm(form.enderecos[0]), [form.enderecos]);
    const handleEnderecoChange = (next) => {
        const base = enderecoFormParaBase(next);
        const temAlgumDado = Boolean(base.cep || base.logradouro || base.bairro || base.numero || base.cidade);
        handlePatch({
            enderecos: temAlgumDado ? [base, ...form.enderecos.slice(1)] : form.enderecos.slice(1),
        });
    };
    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!form.nome.trim()) {
            toast.error('O nome é obrigatório.');
            return;
        }
        setIsSaving(true);
        try {
            await onSave({
                ...form,
                nome: form.nome.trim(),
                apelido: form.apelido?.trim() || null,
                observacoes: form.observacoes?.trim() || null,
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
    return createPortal(_jsx(AnimatePresence, { children: isOpen && (_jsxs("div", { className: "fixed inset-0 z-[9998] flex justify-end", children: [_jsx(motion.div, { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 }, onClick: onClose, className: "absolute inset-0 bg-black/60 backdrop-blur-sm cursor-pointer" }), _jsxs(motion.div, { initial: { x: '100%' }, animate: { x: 0 }, exit: { x: '100%' }, transition: { type: 'spring', damping: 25, stiffness: 200 }, className: "relative w-full max-w-2xl bg-surface-dark border-l border-cosmic-light/20 h-full flex flex-col shadow-2xl", children: [_jsxs("div", { className: "p-6 border-b border-cosmic-light/10 bg-cosmic-void flex justify-between items-center shrink-0", children: [_jsxs("div", { className: "flex items-center gap-3", children: [_jsx("div", { className: "p-2.5 rounded-xl bg-brand-primary/15 text-brand-primary border border-brand-primary/30", children: isEdicao ? _jsx(UserCog, { className: "w-5 h-5" }) : _jsx(UserPlus, { className: "w-5 h-5" }) }), _jsxs("div", { children: [_jsx("h2", { className: "text-lg font-bold text-surface-light", children: isEdicao ? 'Editar Cadastro' : 'Novo Cadastro' }), _jsx("p", { className: "text-xs text-cosmic-light/70", children: isEdicao ? form.nome || 'Atualize os dados abaixo' : 'Preencha os dados da pessoa' })] })] }), _jsx("button", { type: "button", onClick: onClose, className: "text-cosmic-light hover:text-red-400 p-2 bg-white/5 rounded-full transition-colors", children: _jsx(X, { size: 20 }) })] }), _jsxs("form", { id: "pessoa-form-drawer-form", onSubmit: handleSubmit, className: "flex-1 overflow-y-auto custom-scrollbar p-6 space-y-6 bg-surface-dark/50", children: [_jsx(IdentificacaoSection, { pessoa: form, onChange: handlePatch, suportarPJ: features.suportarPJ !== false, suportarRG: Boolean(features.suportarRG), onImageChange: onImageChange, onImageRemove: onImageRemove ?? (() => handlePatch({ avatarUrl: null })), isCompressingAvatar: isCompressingAvatar, disabled: isSaving }), _jsx("hr", { className: "border-cosmic-light/10" }), _jsx(ContatosSection, { contatos: form.contatos, onChange: (contatos) => handlePatch({ contatos }), tiposPermitidos: features.tiposContatoPermitidos, disabled: isSaving }), features.suportarPix && (_jsxs(_Fragment, { children: [_jsx("hr", { className: "border-cosmic-light/10" }), _jsx(PixSection, { chaves: form.chavesPix, onChange: (chavesPix) => handlePatch({ chavesPix }), modo: features.suportarPix, sugestoes: pixSugestoes, disabled: isSaving })] })), features.suportarEnderecos && (_jsxs(_Fragment, { children: [_jsx("hr", { className: "border-cosmic-light/10" }), _jsxs("div", { className: "space-y-3", children: [_jsxs("h3", { className: "text-xs font-bold uppercase tracking-wider text-cosmic-light flex items-center gap-2", children: [_jsx(MapPin, { className: "w-4 h-4 text-brand-primary" }), " Endere\u00E7o"] }), _jsx(FormEndereco, { value: enderecoAtualForm, onChange: handleEnderecoChange, onBuscarSugestoes: onBuscarSugestoesEndereco, onNotify: (msg, type) => type === 'error' ? toast.error(msg) : toast(msg) })] })] })), features.suportarProfissional && (_jsxs(_Fragment, { children: [_jsx("hr", { className: "border-cosmic-light/10" }), _jsx(ProfissionalSection, { pessoa: form, onChange: handlePatch, disabled: isSaving })] })), features.suportarTags !== false && tagsDisponiveis.length > 0 && (_jsxs(_Fragment, { children: [_jsx("hr", { className: "border-cosmic-light/10" }), _jsx(TagsSection, { tagsDisponiveis: tagsDisponiveis, tagsSelecionadas: form.tags, onChange: (tags) => handlePatch({ tags }), disabled: isSaving })] })), renderExtraFormSections?.({ pessoa: form, onChange: handlePatch }), features.suportarObservacoes !== false && (_jsx(DetalhesObservacoesSection, { value: form.observacoes || '', onChange: (observacoes) => handlePatch({ observacoes }), disabled: isSaving }))] }), _jsxs("div", { className: "p-4 border-t border-cosmic-light/10 bg-cosmic-void/90 flex justify-end gap-3 shrink-0", children: [_jsx("button", { type: "button", onClick: onClose, disabled: isSaving, className: "px-5 py-2.5 rounded-xl text-sm font-medium text-cosmic-light hover:bg-white/5 transition-colors disabled:opacity-50", children: "Cancelar" }), _jsx(Button, { type: "submit", form: "pessoa-form-drawer-form", variant: "brand", isLoading: isSaving, icon: _jsx(Save, { className: "w-4 h-4" }), children: isEdicao ? 'Salvar Alterações' : 'Cadastrar' })] })] })] })) }), document.body);
};
export default PessoaFormDrawer;
//# sourceMappingURL=PessoaFormDrawer.js.map