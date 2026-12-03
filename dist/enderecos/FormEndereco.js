import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
// src/enderecos/FormEndereco.tsx
import { useState, useEffect, useRef } from 'react';
import { MapPin, Loader2, Info, Search, Map } from 'lucide-react';
import { clsx } from 'clsx';
import { buscarCepViaCep, mascaraCEPPonto, } from '../adapters/enderecoAdapter.js';
export const FormEndereco = ({ value, onChange, onBuscarSugestoes, originalValues, showSemNumeroHint = true, onNotify, lockOnSelect = false, className, }) => {
    const [buscandoCep, setBuscandoCep] = useState(false);
    const [cepGenerico, setCepGenerico] = useState(false);
    const [isRuaLocked, setIsRuaLocked] = useState(false);
    const [isBairroLocked, setIsBairroLocked] = useState(false);
    // Trava anti-sobrescrita: impede que ViaCEP sobrescreva uma sugestão selecionada do banco
    const cepDigitadoManualmente = useRef(false);
    const latestValueRef = useRef(value);
    latestValueRef.current = value;
    const numeroInputRef = useRef(null);
    const ruaInputRef = useRef(null);
    const [sugestoes, setSugestoes] = useState([]);
    const [buscandoSugestoes, setBuscandoSugestoes] = useState(false);
    const [mostrarDropdown, setMostrarDropdown] = useState(false);
    const atualizarCampos = (patch) => {
        onChange({ ...latestValueRef.current, ...patch });
    };
    // Normaliza máscara caso o CEP chegue sem formatação (ex: "40000000")
    useEffect(() => {
        if (value.cep && value.cep.length > 0 && value.cep.length <= 8 && !value.cep.includes('-')) {
            const mascarado = mascaraCEPPonto(value.cep);
            if (mascarado !== value.cep) {
                atualizarCampos({ cep: mascarado });
            }
        }
    }, [value.cep]);
    // Consulta ViaCEP com debounce quando CEP é digitado manualmente
    useEffect(() => {
        const cepLimpo = (value.cep || '').replace(/\D/g, '');
        if (cepLimpo.length !== 8 || !cepDigitadoManualmente.current)
            return;
        const timer = setTimeout(async () => {
            if (!cepDigitadoManualmente.current)
                return;
            setBuscandoCep(true);
            setCepGenerico(false);
            const resultado = await buscarCepViaCep(cepLimpo);
            // Se durante o fetch o usuário clicou numa sugestão do banco, aborta sobrescrita
            if (!cepDigitadoManualmente.current) {
                setBuscandoCep(false);
                return;
            }
            if (!resultado.encontrado || !resultado.endereco) {
                onNotify?.(resultado.erro || 'CEP não encontrado.', 'error');
                setBuscandoCep(false);
                cepDigitadoManualmente.current = false;
                return;
            }
            const end = resultado.endereco;
            setCepGenerico(resultado.isGenerico);
            if (resultado.isGenerico) {
                atualizarCampos({
                    logradouroId: undefined,
                    cidade: end.cidade || '',
                    uf: end.uf || '',
                });
                setIsRuaLocked(false);
                setIsBairroLocked(false);
                onNotify?.('CEP genérico identificado. Informe a rua e o bairro.', 'info');
                ruaInputRef.current?.focus();
            }
            else {
                atualizarCampos({
                    logradouroId: undefined,
                    logradouro: end.logradouro || '',
                    bairro: end.bairro || '',
                    cidade: end.cidade || '',
                    uf: end.uf || '',
                });
                setIsRuaLocked(lockOnSelect && Boolean(end.logradouro));
                setIsBairroLocked(lockOnSelect && Boolean(end.bairro));
                numeroInputRef.current?.focus();
            }
            setBuscandoCep(false);
            cepDigitadoManualmente.current = false;
        }, 400);
        return () => clearTimeout(timer);
    }, [value.cep, lockOnSelect]);
    // Busca sugestões de logradouro no banco quando CEP não está completo
    useEffect(() => {
        if (!onBuscarSugestoes)
            return;
        const cepLimpo = (value.cep || '').replace(/\D/g, '');
        if (cepLimpo.length === 8 || (value.logradouro || '').trim().length < 3 || !mostrarDropdown) {
            setSugestoes([]);
            return;
        }
        const timer = setTimeout(async () => {
            setBuscandoSugestoes(true);
            try {
                const res = await onBuscarSugestoes(value.logradouro.trim());
                setSugestoes(res || []);
            }
            catch (err) {
                console.error('Erro ao buscar sugestões de endereço:', err);
                setSugestoes([]);
            }
            finally {
                setBuscandoSugestoes(false);
            }
        }, 450);
        return () => clearTimeout(timer);
    }, [value.logradouro, value.cep, mostrarDropdown, onBuscarSugestoes]);
    const selecionarSugestao = (sug) => {
        // Trava mestra: impede disparo do ViaCEP ao preencher CEP vindo do banco
        cepDigitadoManualmente.current = false;
        setCepGenerico(false);
        atualizarCampos({
            logradouroId: sug.id,
            logradouro: sug.logradouro || '',
            bairro: sug.bairro || '',
            cidade: sug.cidade || '',
            uf: sug.uf || '',
            cep: sug.cep ? mascaraCEPPonto(sug.cep) : latestValueRef.current.cep,
        });
        if (lockOnSelect) {
            setIsRuaLocked(true);
            setIsBairroLocked(true);
        }
        setMostrarDropdown(false);
        setSugestoes([]);
        numeroInputRef.current?.focus();
    };
    const renderDiff = (field, current) => {
        if (!originalValues)
            return null;
        const orig = originalValues[field];
        if (orig === undefined || orig === current)
            return null;
        return (_jsxs("button", { type: "button", onClick: () => atualizarCampos({ [field]: orig || '' }), className: "text-[10px] text-amber-400 mt-1 flex items-center gap-1 hover:text-[var(--color-surface-light,#F0F9FF)] transition-colors w-full text-left cursor-pointer", title: "Clique para restaurar o valor original", children: [_jsx(Info, { size: 12 }), " Original: ", orig || 'Vazio', " (clique para restaurar)"] }));
    };
    const isSemNumero = !value.numero ||
        ['sn', 's/n', 'sem numero', 'sem número'].includes(value.numero.trim().toLowerCase());
    const inputClass = 'w-full bg-[var(--color-cosmic-void,#040F1A)]/70 border border-[var(--color-cosmic-light,#3BBDD9)]/25 rounded-xl py-2.5 px-3.5 text-sm text-[var(--color-surface-light,#F0F9FF)] placeholder-[var(--color-cosmic-light,#8EAEBD)]/50 focus:border-[var(--color-brand-primary,#3BAA51)] focus:ring-1 focus:ring-[var(--color-brand-primary,#3BAA51)] transition-all outline-none';
    const labelClass = 'block text-xs font-bold text-[var(--color-cosmic-light,#8EAEBD)] uppercase mb-1.5 tracking-wider';
    return (_jsxs("div", { className: clsx('bg-[var(--color-cosmic-void,#040F1A)]/40 border border-[var(--color-cosmic-light,#3BBDD9)]/15 p-4 sm:p-5 rounded-2xl space-y-4', className), children: [_jsxs("div", { className: "flex flex-wrap items-center justify-between border-b border-[var(--color-cosmic-light,#3BBDD9)]/10 pb-3 gap-2", children: [_jsxs("h3", { className: "text-base font-heading font-bold text-[var(--color-brand-primary,#3BAA51)] flex items-center gap-2", children: [_jsx(MapPin, { size: 18 }), "Endere\u00E7o"] }), (value.cidade || value.uf) && (_jsxs("div", { className: "flex items-center gap-2", children: [_jsx(Map, { className: "w-3.5 h-3.5 text-[var(--color-cosmic-light,#8EAEBD)]/60 hidden sm:block" }), value.cidade && (_jsx("span", { className: "px-2.5 py-0.5 rounded-full text-[11px] font-bold border bg-[var(--color-brand-primary,#3BAA51)]/10 text-[var(--color-surface-light,#F0F9FF)] border-[var(--color-brand-primary,#3BAA51)]/30", children: value.cidade })), value.uf && (_jsx("span", { className: "px-2.5 py-0.5 rounded-full text-[11px] font-bold border bg-amber-400/10 text-amber-400 border-amber-400/30", children: value.uf }))] }))] }), _jsxs("div", { className: "grid grid-cols-1 sm:grid-cols-12 gap-4", children: [_jsxs("div", { className: "sm:col-span-4", children: [_jsx("label", { className: labelClass, children: "CEP" }), _jsxs("div", { className: "relative", children: [_jsx("input", { type: "text", autoComplete: "off", maxLength: 10, value: value.cep, onChange: (e) => {
                                            cepDigitadoManualmente.current = true;
                                            const novoCep = mascaraCEPPonto(e.target.value);
                                            atualizarCampos({ cep: novoCep, logradouroId: undefined });
                                            if (novoCep.replace(/\D/g, '').length < 8) {
                                                setIsRuaLocked(false);
                                                setIsBairroLocked(false);
                                                setCepGenerico(false);
                                            }
                                        }, placeholder: "00.000-000", className: clsx(inputClass, 'font-mono pr-9') }), buscandoCep && (_jsx(Loader2, { size: 16, className: "absolute right-3 top-3 text-[var(--color-brand-primary,#3BAA51)] animate-spin" }))] }), renderDiff('cep', value.cep)] }), _jsxs("div", { className: "sm:col-span-3", children: [_jsx("label", { className: labelClass, children: "N\u00FAmero" }), _jsx("input", { ref: numeroInputRef, type: "text", autoComplete: "off", value: value.numero, onChange: (e) => atualizarCampos({ numero: e.target.value }), placeholder: "123, S/N", className: inputClass }), renderDiff('numero', value.numero)] }), _jsxs("div", { className: "sm:col-span-5", children: [_jsxs("label", { className: labelClass, children: ["Complemento ", showSemNumeroHint && isSemNumero ? '/ Referência' : '', showSemNumeroHint && isSemNumero && (_jsx("span", { className: "ml-1.5 px-1.5 py-0.5 rounded text-[9px] font-bold bg-amber-400/15 text-amber-400 border border-amber-400/30 normal-case tracking-normal", children: "Identificador" }))] }), _jsx("input", { type: "text", autoComplete: "off", value: value.complemento, onChange: (e) => atualizarCampos({ complemento: e.target.value }), placeholder: showSemNumeroHint && isSemNumero
                                    ? 'Ex: Casa azul ao lado do bar...'
                                    : 'Apto 101, Bloco B...', className: clsx(inputClass, showSemNumeroHint &&
                                    isSemNumero &&
                                    !value.complemento &&
                                    'border-amber-400/40 focus:border-amber-400') }), renderDiff('complemento', value.complemento)] })] }), showSemNumeroHint && isSemNumero && (_jsxs("div", { className: "flex items-start gap-2.5 p-3 bg-[var(--color-brand-primary,#3BAA51)]/10 border border-[var(--color-brand-primary,#3BAA51)]/20 rounded-xl", children: [_jsx(Info, { size: 16, className: "text-[var(--color-brand-primary,#3BAA51)] shrink-0 mt-0.5" }), _jsxs("p", { className: "text-xs text-[var(--color-cosmic-light,#8EAEBD)] leading-relaxed", children: [_jsx("strong", { className: "text-[var(--color-surface-light,#F0F9FF)]", children: "Resid\u00EAncia sem n\u00FAmero (S/N):" }), ' ', "o complemento ou ponto de refer\u00EAncia ajuda a diferenciar moradias distintas na mesma rua."] })] })), cepGenerico && (_jsxs("div", { className: "flex items-start gap-2.5 p-3 bg-amber-400/10 border border-amber-400/30 rounded-xl", children: [_jsx(Info, { size: 16, className: "text-amber-400 shrink-0 mt-0.5" }), _jsxs("p", { className: "text-xs text-amber-300/90", children: [_jsx("strong", { children: "CEP gen\u00E9rico:" }), " este CEP abrange toda a localidade ou \u00E1rea rural. Informe o logradouro e o bairro manualmente."] })] })), _jsxs("div", { className: "grid grid-cols-1 sm:grid-cols-12 gap-4", children: [_jsxs("div", { className: "sm:col-span-7 relative", children: [_jsx("label", { className: labelClass, children: "Rua / Logradouro" }), _jsxs("div", { className: "relative", children: [onBuscarSugestoes && !(value.cep || '').replace(/\D/g, '') && (_jsx("div", { className: "absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none", children: buscandoSugestoes ? (_jsx(Loader2, { size: 15, className: "text-[var(--color-brand-primary,#3BAA51)] animate-spin" })) : (_jsx(Search, { size: 15, className: "text-[var(--color-cosmic-light,#8EAEBD)]/60" })) })), _jsx("input", { ref: ruaInputRef, type: "text", autoComplete: "off", value: value.logradouro, readOnly: isRuaLocked && Boolean(value.logradouroId), onChange: (e) => {
                                            atualizarCampos({ logradouro: e.target.value, logradouroId: undefined });
                                            setMostrarDropdown(true);
                                        }, onFocus: () => setMostrarDropdown(true), onBlur: () => setTimeout(() => setMostrarDropdown(false), 200), placeholder: onBuscarSugestoes && !(value.cep || '').replace(/\D/g, '')
                                            ? 'Buscar ou digitar nova rua...'
                                            : 'Digite o nome da rua...', className: clsx(inputClass, onBuscarSugestoes && !(value.cep || '').replace(/\D/g, '') && 'pl-9', isRuaLocked && Boolean(value.logradouroId) && 'opacity-60 cursor-not-allowed') })] }), mostrarDropdown && sugestoes.length > 0 && (_jsxs("div", { className: "absolute z-50 mt-1 w-full bg-[var(--color-surface-dark,#094559)] border border-[var(--color-brand-primary,#3BAA51)]/30 rounded-xl shadow-2xl overflow-hidden max-h-60 overflow-y-auto", children: [_jsx("div", { className: "px-3 py-1.5 text-[10px] font-bold text-[var(--color-brand-primary,#3BAA51)] uppercase tracking-widest border-b border-[var(--color-cosmic-light,#3BBDD9)]/10 bg-[var(--color-brand-primary,#3BAA51)]/5", children: "Endere\u00E7os Encontrados" }), sugestoes.map((sug, idx) => (_jsxs("div", { onMouseDown: (e) => {
                                            e.preventDefault();
                                            selecionarSugestao(sug);
                                        }, className: "p-3 hover:bg-[var(--color-brand-primary,#3BAA51)]/10 cursor-pointer flex flex-col transition-colors border-b border-[var(--color-cosmic-light,#3BBDD9)]/10 last:border-0", children: [_jsx("span", { className: "text-sm font-bold text-[var(--color-surface-light,#F0F9FF)]", children: sug.logradouro }), _jsxs("div", { className: "flex items-center gap-2 mt-0.5 flex-wrap", children: [sug.bairro && (_jsx("span", { className: "text-[11px] text-[var(--color-cosmic-light,#8EAEBD)]", children: sug.bairro })), sug.cidade && (_jsxs("span", { className: "text-[10px] text-amber-400 bg-amber-400/10 px-1.5 rounded", children: [sug.cidade, sug.uf ? ` - ${sug.uf}` : ''] }))] })] }, sug.id || idx)))] })), renderDiff('logradouro', value.logradouro)] }), _jsxs("div", { className: "sm:col-span-5", children: [_jsx("label", { className: labelClass, children: "Bairro" }), _jsx("input", { type: "text", autoComplete: "off", value: value.bairro, readOnly: isBairroLocked && Boolean(value.logradouroId), onChange: (e) => atualizarCampos({ bairro: e.target.value }), placeholder: "Ex: Centro, Povoado...", className: clsx(inputClass, isBairroLocked && Boolean(value.logradouroId) && 'opacity-60 cursor-not-allowed') }), renderDiff('bairro', value.bairro)] })] })] }));
};
export default FormEndereco;
//# sourceMappingURL=FormEndereco.js.map