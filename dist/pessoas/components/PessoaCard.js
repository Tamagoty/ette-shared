import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { motion } from 'framer-motion';
import { Phone, Mail, MapPin, Edit2, Trash2, Power, PowerOff, Check, KeyRound, AlertTriangle, ShieldAlert, Link as LinkIcon, Tag as TagIcon, ExternalLink, } from 'lucide-react';
import { clsx } from 'clsx';
import { InstagramIcon } from '../../icons/InstagramIcon.js';
import { Avatar } from '../../ui/Avatar.js';
import { formatPhone } from '../../utils/formatters.js';
import { mascaraCEPPonto } from '../../adapters/enderecoAdapter.js';
/** Calcula luminância de cor hex para evitar tags pretas invisíveis em fundos escuros */
function getTagBadgeStyle(cor) {
    if (!cor)
        return undefined;
    const hex = cor.trim().replace('#', '');
    if (!/^[0-9a-fA-F]{3}$|^[0-9a-fA-F]{6}$/.test(hex)) {
        return {
            borderColor: `${cor}80`,
            backgroundColor: `${cor}24`,
            color: cor,
        };
    }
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
    // Se for muito escura (ex: preto/chumbo), usa contraste claro para permanecer legível
    if (luminance < 0.18) {
        return {
            borderColor: 'rgba(156, 163, 175, 0.55)',
            backgroundColor: 'rgba(255, 255, 255, 0.10)',
            color: '#F3F4F6',
        };
    }
    return {
        borderColor: `${cor}80`,
        backgroundColor: `${cor}24`,
        color: cor,
    };
}
export const PessoaCard = ({ pessoa, onClickDetalhes, onEditar, onToggleStatus, onToggleTelefone, onExcluir, selected = false, onToggleSelect, mostrarBadgeTipo = true, destacarSemContatoAtivo = false, renderBeforeName, renderExtraBadges, renderAfterAvatar, getCardBorderClass, getAvatarVariant, renderExtraActions, className, }) => {
    const isInativo = !pessoa.ativo || pessoa.status === 'inativo';
    const isRemocao = pessoa.solicitouRemocao || pessoa.status === 'pediu_remocao';
    const isBloqueado = pessoa.status === 'bloqueado';
    const isVip = pessoa.tags.some((t) => {
        const nomeNorm = (t.nome || '').toLowerCase();
        const iconeTag = t.emoji || t.icone || '';
        return nomeNorm.includes('vip') || nomeNorm.includes('⭐') || nomeNorm.includes('favorito') || iconeTag.includes('⭐');
    });
    const telefones = pessoa.contatos.filter((c) => ['whatsapp', 'celular', 'telefone'].includes(c.tipo));
    const telefonePrincipal = telefones.find((c) => c.principal && c.ativo !== false) ||
        telefones.find((c) => c.ativo !== false) ||
        telefones.find((c) => c.principal) ||
        telefones[0];
    const isTelefonePrincipalAtivo = telefonePrincipal ? telefonePrincipal.ativo !== false : false;
    const temTelefoneProprioAtivo = telefones.some((c) => c.ativo !== false);
    const temContatoAlternativo = Boolean(pessoa.contatoAlternativo?.telefone);
    const isSemContatoAtivo = destacarSemContatoAtivo && !isRemocao && !temTelefoneProprioAtivo && !temContatoAlternativo;
    const emailPrincipal = pessoa.contatos.find((c) => c.principal && c.tipo === 'email') ||
        pessoa.contatos.find((c) => c.tipo === 'email');
    const instagramPrincipal = pessoa.contatos.find((c) => c.principal && c.tipo === 'instagram') ||
        pessoa.contatos.find((c) => c.tipo === 'instagram');
    const instagramHandle = instagramPrincipal?.valor?.trim().replace(/^@+/, '') || null;
    const enderecoPrincipal = pessoa.enderecos[0];
    const temPix = pessoa.chavesPix.length > 0;
    const temAcoes = Boolean(onToggleStatus || onEditar || onExcluir || renderExtraActions);
    const linhaRua = enderecoPrincipal?.logradouro
        ? [
            enderecoPrincipal.logradouro,
            enderecoPrincipal.numero ? `Nº ${enderecoPrincipal.numero}` : null,
            enderecoPrincipal.bairro || null,
        ]
            .filter(Boolean)
            .join(', ')
        : null;
    const cidadeUf = enderecoPrincipal?.cidade || enderecoPrincipal?.uf
        ? [enderecoPrincipal.cidade, enderecoPrincipal.uf].filter(Boolean).join('/')
        : null;
    const cepFormatado = enderecoPrincipal?.cep ? mascaraCEPPonto(enderecoPrincipal.cep) : null;
    return (_jsxs(motion.div, { layout: true, initial: { opacity: 0, y: 8 }, animate: { opacity: 1, y: 0 }, exit: { opacity: 0, scale: 0.96 }, whileHover: { y: -3 }, transition: { duration: 0.18 }, onClick: () => onClickDetalhes?.(pessoa), className: clsx('group relative isolate rounded-2xl border p-4 transition-all duration-200 flex flex-col gap-3 h-full', onClickDetalhes && 'cursor-pointer', selected
            ? 'bg-brand-primary/10 border-brand-primary/70 shadow-[var(--shadow-neon-brand)]'
            : isBloqueado
                ? 'bg-orange-500/10 border-orange-500/70 shadow-[0_0_18px_rgba(249,115,22,0.28)] animate-pulse hover:animate-none'
                : isRemocao
                    ? 'bg-orange-500/10 border-orange-500/60 shadow-[0_0_20px_rgba(249,115,22,0.25)] animate-pulse hover:animate-none'
                    : isSemContatoAtivo || isInativo
                        ? 'bg-red-500/[0.06] border-red-500/50 hover:bg-red-500/10 hover:border-red-400 hover:shadow-[0_0_20px_rgba(239,68,68,0.22)]'
                        : getCardBorderClass?.(pessoa)
                            ? getCardBorderClass(pessoa)
                            : isVip
                                ? 'bg-purple-500/[0.07] border-purple-500/70 shadow-[0_0_18px_rgba(168,85,247,0.28)] hover:border-purple-400 hover:shadow-[0_0_24px_rgba(168,85,247,0.45)]'
                                : 'bg-surface-dark/75 border-brand-primary/45 shadow-[0_0_12px_rgba(59,170,81,0.12)] hover:border-brand-primary/85 hover:bg-surface-dark hover:shadow-[var(--shadow-neon-brand)]', className), children: [_jsxs("div", { className: "w-full flex flex-wrap items-baseline justify-center text-center gap-x-1.5 gap-y-0.5 leading-snug", children: [isRemocao && (_jsx(ShieldAlert, { className: "w-4 h-4 text-orange-400 shrink-0 self-center animate-bounce" })), mostrarBadgeTipo && (_jsx("span", { className: clsx('inline-flex items-center text-[9px] font-extrabold uppercase px-1.5 py-0.5 rounded border shrink-0 align-middle', pessoa.tipo === 'pj'
                            ? 'bg-indigo-500/15 text-indigo-300 border-indigo-500/30'
                            : 'bg-brand-primary/15 text-brand-primary border-brand-primary/30'), children: pessoa.tipo === 'pj' ? 'PJ' : 'PF' })), renderBeforeName?.(pessoa), _jsx("span", { className: clsx('font-bold text-sm transition-colors break-words', isRemocao
                            ? 'text-orange-300'
                            : isSemContatoAtivo || isInativo
                                ? 'text-red-300 group-hover:text-red-200'
                                : 'text-surface-light group-hover:text-brand-primary'), children: pessoa.nome }), pessoa.apelido && (_jsxs("span", { className: "text-xs text-cosmic-light/75 font-medium", children: ["(", pessoa.apelido, ")"] }))] }), _jsxs("div", { className: "flex items-center gap-3.5 flex-1 min-w-0", children: [_jsxs("div", { className: "flex flex-col items-center shrink-0", children: [_jsxs("div", { onClick: (e) => {
                                    if (!onToggleSelect)
                                        return;
                                    e.stopPropagation();
                                    onToggleSelect(pessoa);
                                }, title: onToggleSelect ? (selected ? 'Desmarcar' : 'Selecionar') : undefined, className: clsx('relative shrink-0 rounded-full transition-transform', onToggleSelect && 'cursor-pointer hover:scale-105'), children: [_jsx(Avatar, { src: pessoa.avatarUrl, fallback: pessoa.nome, size: "md", variant: isBloqueado || isRemocao
                                            ? 'bloqueado'
                                            : isSemContatoAtivo || isInativo
                                                ? 'inativo'
                                                : getAvatarVariant?.(pessoa) ?? (isVip ? 'comandante' : 'tripulante') }), onToggleSelect && (_jsx("div", { className: clsx('absolute inset-0 rounded-full flex items-center justify-center transition-all border-2', selected
                                            ? 'bg-brand-primary/85 border-brand-primary text-white opacity-100'
                                            : 'bg-cosmic-void/60 border-brand-primary/50 text-white opacity-0 hover:opacity-100'), children: _jsx(Check, { className: "w-4 h-4 stroke-[3]" }) }))] }), renderAfterAvatar && (_jsx("div", { className: "mt-1.5 flex justify-center w-full max-w-[84px]", children: renderAfterAvatar(pessoa) }))] }), _jsxs("div", { className: "flex-1 min-w-0 space-y-1.5 text-xs text-cosmic-light/80", children: [(isInativo || isRemocao || isBloqueado || temPix || renderExtraBadges) && (_jsxs("div", { className: "flex flex-wrap items-center gap-1", children: [isInativo && !isRemocao && (_jsxs("span", { className: "inline-flex items-center gap-0.5 text-[9px] font-bold uppercase px-1.5 py-0.5 rounded bg-red-500/15 text-red-400 border border-red-500/30", children: [_jsx(AlertTriangle, { className: "w-2.5 h-2.5" }), " Inativo"] })), isRemocao && (_jsxs("span", { className: "inline-flex items-center gap-0.5 text-[9px] font-bold uppercase px-1.5 py-0.5 rounded bg-orange-500/20 text-orange-300 border border-orange-500/40", children: [_jsx(ShieldAlert, { className: "w-2.5 h-2.5" }), " Pediu Remo\u00E7\u00E3o"] })), isBloqueado && (_jsx("span", { className: "inline-flex items-center gap-0.5 text-[9px] font-bold uppercase px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-400 border border-amber-500/30", children: "Bloqueado" })), temPix && (_jsxs("span", { className: "inline-flex items-center gap-0.5 text-[9px] font-bold uppercase px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/25", children: [_jsx(KeyRound, { className: "w-2.5 h-2.5" }), " PIX"] })), renderExtraBadges?.(pessoa)] })), telefonePrincipal && (_jsxs("div", { className: "flex items-center gap-1.5 min-w-0", children: [_jsx(Phone, { className: clsx('w-3.5 h-3.5 shrink-0', isTelefonePrincipalAtivo ? 'text-brand-primary' : 'text-red-400') }), _jsx("span", { className: clsx('truncate font-mono', !isTelefonePrincipalAtivo && 'line-through text-red-400'), children: formatPhone(telefonePrincipal.valor) }), onToggleTelefone && telefonePrincipal.id && (_jsx("button", { type: "button", onClick: (e) => {
                                            e.stopPropagation();
                                            onToggleTelefone(pessoa, telefonePrincipal, !isTelefonePrincipalAtivo);
                                        }, title: isTelefonePrincipalAtivo ? 'Desativar telefone' : 'Ativar telefone', className: clsx('p-1 rounded-md transition-colors shrink-0', isTelefonePrincipalAtivo
                                            ? 'text-cosmic-light/50 hover:text-red-400 hover:bg-red-500/10'
                                            : 'text-red-400 hover:text-emerald-400 hover:bg-emerald-500/10'), children: isTelefonePrincipalAtivo ? (_jsx(PowerOff, { className: "w-3 h-3" })) : (_jsx(Power, { className: "w-3 h-3" })) }))] })), !temTelefoneProprioAtivo && pessoa.contatoAlternativo && (_jsxs("div", { className: "flex items-center gap-1.5 text-amber-400 truncate", title: `Contato alternativo (${pessoa.contatoAlternativo.tipo || 'Familiar'}): ${pessoa.contatoAlternativo.nome}`, children: [_jsx(LinkIcon, { className: "w-3.5 h-3.5 shrink-0" }), _jsx("span", { className: "truncate font-mono", children: formatPhone(pessoa.contatoAlternativo.telefone) }), _jsxs("span", { className: "text-[10px] text-amber-300/80 truncate", children: ["(", pessoa.contatoAlternativo.nome.split(' ')[0], ")"] })] })), emailPrincipal && (_jsxs("div", { className: "flex items-center gap-1.5 truncate", children: [_jsx(Mail, { className: "w-3.5 h-3.5 text-sky-400 shrink-0" }), _jsx("span", { className: "truncate", children: emailPrincipal.valor })] })), instagramHandle && (_jsxs("a", { href: `https://instagram.com/${instagramHandle}`, target: "_blank", rel: "noopener noreferrer", onClick: (e) => e.stopPropagation(), className: "flex items-center gap-1.5 text-pink-400 hover:text-pink-300 w-fit max-w-full transition-colors group/ig", children: [_jsx(InstagramIcon, { className: "w-3.5 h-3.5 shrink-0" }), _jsxs("span", { className: "truncate font-semibold", children: ["@", instagramHandle] }), _jsx(ExternalLink, { className: "w-2.5 h-2.5 opacity-0 group-hover/ig:opacity-100 transition-opacity shrink-0" })] })), (linhaRua || cidadeUf || cepFormatado) && (_jsxs("div", { className: "space-y-1 pt-0.5", children: [linhaRua && (_jsxs("div", { className: "flex items-start gap-1.5 text-cosmic-light/70", children: [_jsx(MapPin, { className: "w-3.5 h-3.5 text-cosmic-light/50 shrink-0 mt-0.5" }), _jsx("span", { className: "line-clamp-2 leading-tight", children: linhaRua })] })), (cidadeUf || cepFormatado) && (_jsxs("div", { className: "flex flex-wrap items-center gap-1.5 pl-5", children: [cidadeUf && (_jsx("span", { className: "text-[10px] font-semibold px-1.5 py-0.5 rounded bg-cosmic-void/70 border border-cosmic-light/20 text-cosmic-light", children: cidadeUf })), cepFormatado && (_jsxs("span", { className: "text-[10px] font-mono text-cosmic-light/65", children: ["CEP ", cepFormatado] }))] }))] }))] }), temAcoes && (_jsxs("div", { onClick: (e) => e.stopPropagation(), className: "flex flex-col items-center gap-1 shrink-0 z-[5] md:absolute md:right-2.5 md:top-1/2 md:-translate-y-1/2 md:bg-surface-dark/95 md:backdrop-blur-md md:p-1 md:rounded-xl md:border md:border-cosmic-light/20 md:shadow-xl md:opacity-0 md:pointer-events-none md:group-hover:opacity-100 md:group-hover:pointer-events-auto transition-all duration-150", children: [renderExtraActions?.(pessoa), onToggleStatus && (_jsx("button", { type: "button", onClick: () => onToggleStatus(pessoa, !pessoa.ativo), title: pessoa.ativo ? 'Inativar' : 'Reativar', className: clsx('p-1.5 rounded-lg transition-colors bg-cosmic-void/50 border border-transparent', pessoa.ativo
                                    ? 'text-cosmic-light/70 hover:text-stellar-yellow hover:bg-stellar-yellow/10 hover:border-stellar-yellow/30'
                                    : 'text-red-400 hover:text-brand-primary hover:bg-brand-primary/10 hover:border-brand-primary/30'), children: pessoa.ativo ? _jsx(PowerOff, { className: "w-3.5 h-3.5" }) : _jsx(Power, { className: "w-3.5 h-3.5" }) })), onEditar && (_jsx("button", { type: "button", onClick: () => onEditar(pessoa), title: "Editar", className: "p-1.5 rounded-lg bg-cosmic-void/50 text-cosmic-light/70 hover:text-brand-primary hover:bg-brand-primary/10 border border-transparent hover:border-brand-primary/30 transition-colors", children: _jsx(Edit2, { className: "w-3.5 h-3.5" }) })), onExcluir && (_jsx("button", { type: "button", onClick: () => onExcluir(pessoa), title: "Excluir", className: "p-1.5 rounded-lg bg-cosmic-void/50 text-cosmic-light/70 hover:text-red-400 hover:bg-red-400/10 border border-transparent hover:border-red-400/30 transition-colors", children: _jsx(Trash2, { className: "w-3.5 h-3.5" }) }))] }))] }), pessoa.tags.length > 0 && (_jsx("div", { className: "flex flex-wrap justify-center gap-1 pt-2 border-t border-cosmic-light/10", children: pessoa.tags.map((tag) => (_jsxs("span", { style: getTagBadgeStyle(tag.cor), className: "inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-md border border-cosmic-light/20 bg-cosmic-void/50 text-cosmic-light", children: [tag.emoji || tag.icone ? (_jsx("span", { children: tag.emoji || tag.icone })) : (_jsx(TagIcon, { className: "w-2.5 h-2.5 shrink-0 opacity-80" })), _jsx("span", { children: tag.nome })] }, tag.id))) }))] }));
};
export default PessoaCard;
//# sourceMappingURL=PessoaCard.js.map