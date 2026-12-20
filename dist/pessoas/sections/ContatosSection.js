import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Plus, Trash2, Star, Phone, Mail, Globe, MessageCircle, AtSign, Send, Share2, } from 'lucide-react';
import { clsx } from 'clsx';
import { formatPhone, formatarHandleRedeSocial } from '../../utils/formatters.js';
const LABELS_TIPO = {
    whatsapp: 'WhatsApp',
    celular: 'Celular',
    telefone: 'Telefone',
    email: 'E-mail',
    instagram: 'Instagram',
    site: 'Site',
    telegram: 'Telegram',
    facebook: 'Facebook',
    tiktok: 'TikTok',
    outro: 'Outro',
};
const PLACEHOLDERS_TIPO = {
    whatsapp: '(74) 9.9979-6574 ou @usuario',
    celular: '(74) 9.9979-6574',
    telefone: '(74) 9.9979-6574',
    email: 'nome@exemplo.com',
    instagram: '@usuario',
    site: 'https://...',
    telegram: '@usuario',
    facebook: '@usuario',
    tiktok: '@usuario',
    outro: 'Contato...',
};
const TIPOS_TELEFONE = ['whatsapp', 'celular', 'telefone'];
const TIPOS_SOCIAL = ['instagram', 'telegram', 'facebook', 'tiktok'];
export const formatarValorContato = (tipo, valor) => {
    if (tipo === 'whatsapp') {
        const trimmed = valor.trimStart();
        if (!trimmed)
            return '';
        // Máscara inteligente: se contém letra ou começa com @, formata como @usuario (Meta WhatsApp Username)
        if (trimmed.startsWith('@') || /[a-zA-Z]/.test(trimmed)) {
            const limpo = trimmed.replace(/^@+/, '').replace(/[^a-zA-Z0-9._]/g, '').toLowerCase();
            return limpo ? `@${limpo}` : '@';
        }
        return formatPhone(valor);
    }
    if (TIPOS_TELEFONE.includes(tipo)) {
        return formatPhone(valor);
    }
    if (TIPOS_SOCIAL.includes(tipo)) {
        return formatarHandleRedeSocial(tipo, valor);
    }
    if (tipo === 'email') {
        return valor.trim().toLowerCase();
    }
    return valor;
};
const renderIconeTipo = (tipo) => {
    switch (tipo) {
        case 'whatsapp':
            return _jsx(MessageCircle, { className: "w-4 h-4 text-emerald-400" });
        case 'celular':
        case 'telefone':
            return _jsx(Phone, { className: "w-4 h-4 text-brand-primary" });
        case 'email':
            return _jsx(Mail, { className: "w-4 h-4 text-sky-400" });
        case 'instagram':
            return _jsx(AtSign, { className: "w-4 h-4 text-pink-400" });
        case 'telegram':
            return _jsx(Send, { className: "w-4 h-4 text-cyan-400" });
        case 'site':
            return _jsx(Globe, { className: "w-4 h-4 text-indigo-400" });
        default:
            return _jsx(Share2, { className: "w-4 h-4 text-cosmic-light" });
    }
};
export const ContatosSection = ({ contatos, onChange, tiposPermitidos = ['celular', 'whatsapp', 'email', 'instagram', 'site'], titulo = 'Contatos', disabled = false, }) => {
    const handleAdicionar = (tipoEspecifico) => {
        const tipoPadrao = tipoEspecifico || tiposPermitidos[0] || 'whatsapp';
        const novo = {
            tipo: tipoPadrao,
            rotulo: 'Pessoal',
            valor: '',
            principal: contatos.length === 0,
        };
        onChange([...contatos, novo]);
    };
    const handleAtualizar = (index, patch) => {
        const proximos = contatos.map((item, idx) => {
            if (idx !== index)
                return item;
            const tipoFinal = patch.tipo ?? item.tipo;
            const valorBruto = patch.valor !== undefined ? patch.valor : item.valor;
            const valorFormatado = patch.valor !== undefined || patch.tipo !== undefined
                ? formatarValorContato(tipoFinal, valorBruto)
                : valorBruto;
            return {
                ...item,
                ...patch,
                tipo: tipoFinal,
                valor: valorFormatado,
                erro: undefined,
            };
        });
        onChange(proximos);
    };
    const handleDefinirPrincipal = (index) => {
        const tipoAlvo = contatos[index]?.tipo;
        const isGrupoTelefone = TIPOS_TELEFONE.includes(tipoAlvo);
        const proximos = contatos.map((item, idx) => {
            const mesmoGrupo = isGrupoTelefone
                ? TIPOS_TELEFONE.includes(item.tipo)
                : item.tipo === tipoAlvo;
            if (!mesmoGrupo)
                return item;
            return { ...item, principal: idx === index };
        });
        onChange(proximos);
    };
    const handleRemover = (index) => {
        const proximos = contatos.filter((_, idx) => idx !== index);
        onChange(proximos);
    };
    return (_jsxs("div", { className: "space-y-3", children: [_jsxs("div", { className: "flex flex-col sm:flex-row sm:items-center justify-between gap-2", children: [_jsxs("h3", { className: "text-xs font-bold uppercase tracking-wider text-cosmic-light flex items-center gap-2", children: [_jsx(Phone, { className: "w-4 h-4 text-brand-primary" }), " ", titulo] }), _jsx("div", { className: "flex flex-wrap items-center gap-1.5", children: tiposPermitidos.map((tipo) => (_jsxs("button", { type: "button", onClick: () => handleAdicionar(tipo), disabled: disabled, className: "text-[11px] font-bold text-surface-light bg-cosmic-void/60 hover:bg-brand-primary/20 border border-cosmic-light/20 hover:border-brand-primary/40 px-2.5 py-1.5 rounded-lg flex items-center gap-1.5 transition-all cursor-pointer disabled:opacity-50", children: [_jsx(Plus, { className: "w-3 h-3 text-brand-primary" }), renderIconeTipo(tipo), _jsx("span", { children: LABELS_TIPO[tipo] })] }, tipo))) })] }), contatos.length === 0 ? (_jsx("div", { className: "text-center py-5 px-4 rounded-2xl border border-dashed border-cosmic-light/20 bg-cosmic-void/20 text-xs text-cosmic-light/60", children: "Nenhum contato cadastrado. Use os bot\u00F5es acima para adicionar celular, WhatsApp, e-mail, Instagram ou site." })) : (_jsx("div", { className: "space-y-2.5", children: contatos.map((contato, index) => (_jsxs("div", { className: clsx('p-3 rounded-2xl border bg-cosmic-void/40 transition-all space-y-2', contato.erro
                        ? 'border-red-500/50'
                        : contato.principal
                            ? 'border-brand-primary/40 bg-brand-primary/5'
                            : 'border-cosmic-light/15'), children: [_jsxs("div", { className: "flex flex-col sm:flex-row gap-2 items-stretch sm:items-center", children: [_jsxs("div", { className: "relative flex items-center justify-center w-9 h-9 rounded-xl bg-surface-dark border border-cosmic-light/20 hover:border-brand-primary/60 shrink-0 transition-colors", title: `Tipo: ${LABELS_TIPO[contato.tipo]} (clique para alterar)`, children: [renderIconeTipo(contato.tipo), _jsx("select", { value: contato.tipo, disabled: disabled, "aria-label": "Tipo de contato", onChange: (e) => handleAtualizar(index, { tipo: e.target.value }), className: "absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-not-allowed", children: tiposPermitidos.map((t) => (_jsx("option", { value: t, className: "bg-surface-dark text-surface-light", children: LABELS_TIPO[t] }, t))) })] }), _jsx("input", { type: "text", value: contato.valor, disabled: disabled, onChange: (e) => handleAtualizar(index, { valor: e.target.value }), placeholder: PLACEHOLDERS_TIPO[contato.tipo], className: "flex-1 bg-surface-dark border border-cosmic-light/20 rounded-xl px-3 py-2 text-sm text-surface-light focus:outline-none focus:border-brand-primary" }), _jsx("input", { type: "text", value: contato.rotulo || '', disabled: disabled, onChange: (e) => handleAtualizar(index, { rotulo: e.target.value }), placeholder: "R\u00F3tulo (ex: Pessoal)", className: "sm:w-32 bg-surface-dark border border-cosmic-light/20 rounded-xl px-3 py-2 text-xs text-cosmic-light focus:outline-none focus:border-brand-primary" }), _jsxs("div", { className: "flex items-center gap-1 justify-end shrink-0", children: [_jsx("button", { type: "button", disabled: disabled, onClick: () => handleDefinirPrincipal(index), title: contato.principal ? 'Contato principal' : 'Marcar como principal', className: clsx('p-2 rounded-lg transition-colors border', contato.principal
                                                ? 'text-stellar-yellow bg-stellar-yellow/10 border-stellar-yellow/30'
                                                : 'text-cosmic-light/50 border-transparent hover:text-stellar-yellow hover:bg-white/5'), children: _jsx(Star, { className: clsx('w-4 h-4', contato.principal && 'fill-stellar-yellow') }) }), _jsx("button", { type: "button", disabled: disabled, onClick: () => handleRemover(index), title: "Remover contato", className: "p-2 rounded-lg text-cosmic-light/60 hover:text-red-400 hover:bg-red-400/10 transition-colors", children: _jsx(Trash2, { className: "w-4 h-4" }) })] })] }), contato.erro && (_jsx("p", { className: "text-[11px] text-red-400 pl-1", children: contato.erro }))] }, contato.id || `contato-${index}`))) }))] }));
};
export default ContatosSection;
//# sourceMappingURL=ContatosSection.js.map