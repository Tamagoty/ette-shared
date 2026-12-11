import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
// src/enderecos/ModalEditarLogradouro.tsx
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Save, MapPin, Loader2, Lock } from 'lucide-react';
import toast from 'react-hot-toast';
import { buscarCepViaCep, mascaraCEPPonto, } from '../adapters/enderecoAdapter.js';
import { Button } from '../ui/Button.js';
export const ModalEditarLogradouro = ({ endereco, onClose, onSave, onSuccess, }) => {
    const [cep, setCep] = useState(endereco.cep ? mascaraCEPPonto(endereco.cep) : '');
    const [logradouro, setLogradouro] = useState(endereco.logradouro || '');
    const [bairro, setBairro] = useState(endereco.bairro || '');
    const [cidade, setCidade] = useState(endereco.cidade && endereco.cidade !== 'Desconhecida' ? endereco.cidade : '');
    const [uf, setUf] = useState(endereco.uf || '');
    const [isLoadingCep, setIsLoadingCep] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    // Busca inteligente no ViaCEP quando o usuário digita um CEP novo válido
    useEffect(() => {
        const cepLimpo = cep.replace(/\D/g, '');
        const cepOriginalLimpo = (endereco.cep || '').replace(/\D/g, '');
        if (cepLimpo.length === 8 && cepLimpo !== cepOriginalLimpo) {
            let cancelado = false;
            setIsLoadingCep(true);
            buscarCepViaCep(cepLimpo)
                .then((res) => {
                if (cancelado)
                    return;
                if (res.encontrado && res.endereco) {
                    if (res.endereco.logradouro)
                        setLogradouro(res.endereco.logradouro);
                    if (res.endereco.bairro)
                        setBairro(res.endereco.bairro);
                    if (res.endereco.cidade)
                        setCidade(res.endereco.cidade);
                    if (res.endereco.uf)
                        setUf(res.endereco.uf);
                    toast.success('Dados preenchidos via CEP!', { id: 'viacep-edit' });
                }
            })
                .finally(() => {
                if (!cancelado)
                    setIsLoadingCep(false);
            });
            return () => {
                cancelado = true;
            };
        }
    }, [cep, endereco.cep]);
    const handleSalvar = async (e) => {
        e.preventDefault();
        if (!endereco.id)
            return;
        if (!logradouro.trim()) {
            toast.error('O nome do logradouro é obrigatório.');
            return;
        }
        setIsSaving(true);
        const toastId = toast.loading('Atualizando logradouro...');
        const payload = {
            cep: cep ? cep.replace(/\D/g, '') : null,
            logradouro: logradouro.trim(),
            bairro: bairro.trim() || null,
        };
        try {
            await onSave(endereco.id, payload);
            toast.success('Logradouro atualizado com sucesso!', { id: toastId });
            onSuccess?.(payload);
            onClose();
        }
        catch (err) {
            toast.error(err?.message || 'Falha ao atualizar o logradouro.', { id: toastId });
        }
        finally {
            setIsSaving(false);
        }
    };
    return (_jsx(AnimatePresence, { children: _jsx(motion.div, { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 }, className: "fixed inset-0 z-[60] flex items-center justify-center p-4 bg-cosmic-void/80 backdrop-blur-sm", children: _jsxs(motion.div, { initial: { opacity: 0, scale: 0.95, y: 20 }, animate: { opacity: 1, scale: 1, y: 0 }, exit: { opacity: 0, scale: 0.95, y: 20 }, className: "relative w-full max-w-lg bg-surface-dark border border-cosmic-light/20 rounded-3xl shadow-2xl overflow-hidden", children: [_jsxs("div", { className: "flex items-center justify-between p-6 border-b border-cosmic-light/10 bg-surface-dark/95 backdrop-blur-md", children: [_jsx("div", { className: "flex flex-col", children: _jsxs("h2", { className: "text-xl font-heading font-bold text-surface-light flex items-center gap-2", children: [_jsx(MapPin, { className: "text-brand-primary w-6 h-6" }), " Editar Logradouro"] }) }), _jsx("button", { type: "button", onClick: onClose, className: "p-2 text-cosmic-light hover:text-red-400 bg-cosmic-void/50 hover:bg-red-400/10 rounded-xl transition-colors shrink-0", children: _jsx(X, { className: "w-5 h-5" }) })] }), _jsxs("form", { onSubmit: handleSalvar, className: "p-6 space-y-5 bg-cosmic-void/30", children: [_jsxs("div", { className: "space-y-1 relative", children: [_jsx("label", { className: "text-sm font-medium text-cosmic-light ml-1", children: "CEP" }), _jsxs("div", { className: "relative", children: [_jsx("input", { type: "text", value: cep, onChange: (e) => setCep(mascaraCEPPonto(e.target.value)), placeholder: "00.000-000", className: "w-full px-4 py-3 bg-surface-dark/50 border border-cosmic-light/30 rounded-xl text-surface-light font-mono focus:outline-none focus:ring-2 focus:ring-brand-primary transition-all" }), isLoadingCep && (_jsx(Loader2, { className: "w-5 h-5 absolute right-4 top-3.5 text-brand-primary animate-spin" }))] })] }), _jsxs("div", { className: "space-y-1", children: [_jsx("label", { className: "text-sm font-medium text-cosmic-light ml-1", children: "Logradouro (Rua, Avenida...) *" }), _jsx("input", { type: "text", value: logradouro, onChange: (e) => setLogradouro(e.target.value), required: true, className: "w-full px-4 py-3 bg-surface-dark/50 border border-cosmic-light/30 rounded-xl text-surface-light focus:outline-none focus:ring-2 focus:ring-brand-primary transition-all" })] }), _jsxs("div", { className: "space-y-1", children: [_jsx("label", { className: "text-sm font-medium text-cosmic-light ml-1", children: "Bairro" }), _jsx("input", { type: "text", value: bairro, onChange: (e) => setBairro(e.target.value), className: "w-full px-4 py-3 bg-surface-dark/50 border border-cosmic-light/30 rounded-xl text-surface-light focus:outline-none focus:ring-2 focus:ring-brand-primary transition-all" })] }), (cidade || uf) && (_jsx("div", { className: "flex items-center gap-2 pt-1", children: _jsxs("span", { className: "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-surface-dark/80 border border-cosmic-light/20 text-cosmic-light select-none", children: [_jsx(Lock, { className: "w-3.5 h-3.5 text-brand-primary shrink-0" }), cidade, uf ? ` - ${uf}` : ''] }) })), _jsxs("div", { className: "pt-4 flex justify-end gap-3", children: [_jsx("button", { type: "button", onClick: onClose, disabled: isSaving, className: "px-5 py-2.5 rounded-xl font-medium text-cosmic-light hover:bg-cosmic-light/10 transition-colors disabled:opacity-50", children: "Cancelar" }), _jsx(Button, { type: "submit", variant: "brand", isLoading: isSaving, icon: _jsx(Save, { className: "w-5 h-5" }), children: "Atualizar Rua" })] })] })] }) }) }));
};
export default ModalEditarLogradouro;
//# sourceMappingURL=ModalEditarLogradouro.js.map