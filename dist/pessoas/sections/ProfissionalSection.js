import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
// src/pessoas/sections/ProfissionalSection.tsx
import { useState, useEffect } from 'react';
import { Briefcase, Building2, Loader2, X } from 'lucide-react';
export const ProfissionalSection = ({ pessoa, onChange, onBuscarEmpresas, disabled = false, }) => {
    const [sugestoes, setSugestoes] = useState([]);
    const [buscando, setBuscando] = useState(false);
    const [aberto, setAberto] = useState(false);
    useEffect(() => {
        if (!onBuscarEmpresas || !aberto)
            return;
        let ativo = true;
        const timer = setTimeout(async () => {
            setBuscando(true);
            try {
                const res = await onBuscarEmpresas((pessoa.empresa || '').trim());
                if (ativo)
                    setSugestoes(res || []);
            }
            catch {
                if (ativo)
                    setSugestoes([]);
            }
            finally {
                if (ativo)
                    setBuscando(false);
            }
        }, 250);
        return () => {
            ativo = false;
            clearTimeout(timer);
        };
    }, [pessoa.empresa, aberto, onBuscarEmpresas]);
    const handleSelecionarEmpresa = (emp) => {
        onChange({
            empresa: emp.apelido || emp.nome,
            empresaPjId: emp.id,
        });
        setAberto(false);
    };
    return (_jsxs("div", { className: "space-y-3", children: [_jsxs("h3", { className: "text-xs font-bold uppercase tracking-wider text-cosmic-light flex items-center gap-2", children: [_jsx(Briefcase, { className: "w-4 h-4 text-brand-primary" }), " Dados Profissionais"] }), _jsxs("div", { className: "grid grid-cols-1 sm:grid-cols-3 gap-3", children: [_jsxs("div", { className: "space-y-1 relative", children: [_jsxs("label", { className: "text-xs font-medium text-cosmic-light ml-1 flex items-center gap-1.5", children: [_jsx("span", { children: "Empresa" }), pessoa.empresaPjId && (_jsxs("span", { className: "inline-flex items-center gap-0.5 text-[10px] font-bold px-1.5 py-0.2 rounded bg-brand-primary/15 text-brand-primary border border-brand-primary/30", children: [_jsx(Building2, { className: "w-2.5 h-2.5" }), " PJ vinculada"] }))] }), _jsxs("div", { className: "relative", children: [_jsx("input", { type: "text", autoComplete: "off", disabled: disabled, value: pessoa.empresa || '', onFocus: () => onBuscarEmpresas && setAberto(true), onBlur: () => setTimeout(() => setAberto(false), 200), onChange: (e) => {
                                            onChange({
                                                empresa: e.target.value || null,
                                                empresaPjId: null,
                                            });
                                            if (onBuscarEmpresas)
                                                setAberto(true);
                                        }, placeholder: onBuscarEmpresas ? 'Buscar PJ ou digitar...' : 'Local de trabalho...', className: "w-full bg-surface-dark/70 border border-cosmic-light/20 rounded-xl px-3.5 py-2.5 pr-8 text-sm text-surface-light focus:outline-none focus:border-brand-primary transition-all" }), buscando ? (_jsx(Loader2, { className: "w-3.5 h-3.5 text-brand-primary animate-spin absolute right-2.5 top-3" })) : pessoa.empresaPjId && !disabled ? (_jsx("button", { type: "button", onClick: () => onChange({ empresa: null, empresaPjId: null }), title: "Desvincular empresa", className: "absolute right-2 top-2.5 p-0.5 rounded text-cosmic-light/60 hover:text-red-400 cursor-pointer", children: _jsx(X, { className: "w-3.5 h-3.5" }) })) : null] }), aberto && sugestoes.length > 0 && (_jsxs("div", { className: "absolute z-50 mt-1 w-full min-w-[220px] bg-surface-dark border border-brand-primary/30 rounded-xl shadow-2xl overflow-hidden max-h-52 overflow-y-auto", children: [_jsx("div", { className: "px-3 py-1.5 text-[10px] font-bold text-brand-primary uppercase tracking-wider border-b border-cosmic-light/10 bg-brand-primary/5", children: "Empresas (PJ) Cadastradas" }), sugestoes.map((emp) => (_jsxs("button", { type: "button", onMouseDown: (e) => {
                                            e.preventDefault();
                                            handleSelecionarEmpresa(emp);
                                        }, className: "w-full text-left px-3 py-2 hover:bg-brand-primary/15 transition-colors flex items-center justify-between gap-2 border-b border-cosmic-light/10 last:border-0 cursor-pointer", children: [_jsxs("div", { className: "min-w-0", children: [_jsx("p", { className: "text-xs font-bold text-surface-light truncate", children: emp.apelido || emp.nome }), emp.apelido && emp.apelido !== emp.nome && (_jsx("p", { className: "text-[10px] text-cosmic-light/70 truncate", children: emp.nome }))] }), emp.isEmpresaPropria && (_jsxs("span", { className: "shrink-0 inline-flex items-center gap-0.5 text-[9px] font-extrabold px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/40", children: [_jsx(Building2, { className: "w-2.5 h-2.5" }), " Matriz"] }))] }, emp.id)))] }))] }), _jsxs("div", { className: "space-y-1", children: [_jsx("label", { className: "text-xs font-medium text-cosmic-light ml-1", children: "Departamento" }), _jsx("input", { type: "text", disabled: disabled, value: pessoa.departamento || '', onChange: (e) => onChange({ departamento: e.target.value || null }), placeholder: "Setor / \u00C1rea...", className: "w-full bg-surface-dark/70 border border-cosmic-light/20 rounded-xl px-3.5 py-2.5 text-sm text-surface-light focus:outline-none focus:border-brand-primary transition-all" })] }), _jsxs("div", { className: "space-y-1", children: [_jsx("label", { className: "text-xs font-medium text-cosmic-light ml-1", children: "Fun\u00E7\u00E3o / Cargo" }), _jsx("input", { type: "text", disabled: disabled, value: pessoa.funcao || '', onChange: (e) => onChange({ funcao: e.target.value || null }), placeholder: "Cargo...", className: "w-full bg-surface-dark/70 border border-cosmic-light/20 rounded-xl px-3.5 py-2.5 text-sm text-surface-light focus:outline-none focus:border-brand-primary transition-all" })] })] })] }));
};
export default ProfissionalSection;
//# sourceMappingURL=ProfissionalSection.js.map