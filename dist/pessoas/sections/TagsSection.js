import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Tag as TagIcon, Check } from 'lucide-react';
import { clsx } from 'clsx';
export const TagsSection = ({ tagsDisponiveis, tagsSelecionadas, onChange, titulo = 'Tags / Etiquetas', disabled = false, }) => {
    const selecionadasIds = new Set(tagsSelecionadas.map((t) => t.id));
    const toggleTag = (tag) => {
        if (selecionadasIds.has(tag.id)) {
            onChange(tagsSelecionadas.filter((t) => t.id !== tag.id));
        }
        else {
            onChange([...tagsSelecionadas, tag]);
        }
    };
    if (tagsDisponiveis.length === 0)
        return null;
    return (_jsxs("div", { className: "space-y-2.5", children: [_jsxs("h3", { className: "text-xs font-bold uppercase tracking-wider text-cosmic-light flex items-center gap-2", children: [_jsx(TagIcon, { className: "w-4 h-4 text-brand-primary" }), " ", titulo] }), _jsx("div", { className: "flex flex-wrap gap-2", children: tagsDisponiveis.map((tag) => {
                    const ativa = selecionadasIds.has(tag.id);
                    return (_jsxs("button", { type: "button", disabled: disabled, onClick: () => toggleTag(tag), style: ativa && tag.cor
                            ? {
                                borderColor: tag.cor,
                                backgroundColor: `${tag.cor}22`,
                                color: tag.cor,
                            }
                            : undefined, className: clsx('inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border transition-all disabled:opacity-50', ativa
                            ? 'bg-brand-primary/15 border-brand-primary text-brand-primary shadow-sm'
                            : 'bg-cosmic-void/40 border-cosmic-light/20 text-cosmic-light hover:border-cosmic-light/40 hover:text-surface-light'), children: [ativa && _jsx(Check, { className: "w-3.5 h-3.5" }), tag.emoji && _jsx("span", { children: tag.emoji }), _jsx("span", { children: tag.nome })] }, tag.id));
                }) })] }));
};
export default TagsSection;
//# sourceMappingURL=TagsSection.js.map