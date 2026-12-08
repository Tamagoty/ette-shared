import { jsxs as _jsxs, jsx as _jsx } from "react/jsx-runtime";
// src/ponto/components/AjustePontoModal.tsx
import { useState, useEffect } from 'react';
import { X, Clock, Sun, SunMedium, Trash2, Plus } from 'lucide-react';
import { clsx } from 'clsx';
import { Button } from '../../ui/Button.js';
import { formatarHoraCurta } from '../engine/pontoEngine.js';
const TIPOS_BATIDA = [
    { value: 'entrada', label: 'Entrada' },
    { value: 'saida_intervalo', label: 'Saída Intervalo' },
    { value: 'retorno_intervalo', label: 'Retorno Intervalo' },
    { value: 'saida', label: 'Saída' },
    { value: 'extra_entrada', label: 'Extra (Entrada)' },
    { value: 'extra_saida', label: 'Extra (Saída)' },
];
export const AjustePontoModal = ({ isOpen, onClose, dia, colaboradorNome, suportarDiaristas = true, valorDiariaPadrao, onAdicionarBatida, onRegistrarDiaria, onExcluirRegistro, }) => {
    const [modo, setModo] = useState('batida');
    const [tipoBatida, setTipoBatida] = useState('entrada');
    const [hora, setHora] = useState('08:00');
    const [observacao, setObservacao] = useState('');
    const [motivo, setMotivo] = useState('');
    const [tipoDiaria, setTipoDiaria] = useState('diaria');
    const [valorDiaria, setValorDiaria] = useState('');
    const [salvando, setSalvando] = useState(false);
    useEffect(() => {
        if (!isOpen || !dia)
            return;
        setObservacao('');
        setMotivo('');
        const qtd = dia.registros.length;
        if (qtd === 0) {
            setTipoBatida('entrada');
            setHora('08:00');
        }
        else if (qtd === 1) {
            setTipoBatida('saida_intervalo');
            setHora('12:00');
        }
        else if (qtd === 2) {
            setTipoBatida('retorno_intervalo');
            setHora('13:00');
        }
        else {
            setTipoBatida('saida');
            setHora('17:00');
        }
        if (valorDiariaPadrao != null) {
            setValorDiaria(String(valorDiariaPadrao));
        }
        else {
            setValorDiaria('');
        }
    }, [isOpen, dia, valorDiariaPadrao]);
    if (!isOpen || !dia)
        return null;
    const dataFormatada = dia.data.split('-').reverse().join('/');
    const handleSubmit = async (e) => {
        e.preventDefault();
        setSalvando(true);
        try {
            if (modo === 'diaria') {
                const valorNum = valorDiaria ? Number(valorDiaria.replace(',', '.')) : null;
                await onRegistrarDiaria({
                    data_referencia: dia.data,
                    tipo_diaria: tipoDiaria,
                    valor_diaria_aplicado: valorNum != null && !Number.isNaN(valorNum)
                        ? tipoDiaria === 'meia_diaria'
                            ? Number((valorNum / 2).toFixed(2))
                            : valorNum
                        : null,
                    observacao: observacao.trim() || undefined,
                });
                onClose();
            }
            else {
                await onAdicionarBatida({
                    data_referencia: dia.data,
                    tipo: tipoBatida,
                    horaHHMM: hora,
                    observacao: observacao.trim() || undefined,
                    motivo_ajuste: motivo.trim() || 'Lançamento pelo gestor',
                });
                setObservacao('');
                setMotivo('');
            }
        }
        finally {
            setSalvando(false);
        }
    };
    return (_jsx("div", { className: "fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4", children: _jsxs("div", { className: "w-full max-w-lg rounded-3xl bg-surface-dark border border-cosmic-light/20 shadow-2xl overflow-hidden", children: [_jsxs("div", { className: "flex items-center justify-between px-5 py-4 border-b border-cosmic-light/15 bg-cosmic-void/60", children: [_jsxs("div", { children: [_jsxs("h3", { className: "font-heading text-base font-bold text-surface-light", children: ["Lan\u00E7amento de Ponto \u2014 ", dataFormatada] }), _jsx("p", { className: "text-xs text-cosmic-light/80", children: colaboradorNome })] }), _jsx("button", { type: "button", onClick: onClose, className: "p-1.5 rounded-xl text-cosmic-light/70 hover:text-white hover:bg-cosmic-light/10 cursor-pointer", children: _jsx(X, { className: "w-5 h-5" }) })] }), _jsxs("div", { className: "p-5 space-y-4 max-h-[80vh] overflow-y-auto", children: [dia.registros.length > 0 && (_jsxs("div", { className: "space-y-2", children: [_jsx("span", { className: "text-[11px] font-bold uppercase tracking-wider text-cosmic-light/70", children: "Registros do dia" }), _jsx("div", { className: "space-y-1.5", children: dia.registros.map((reg) => (_jsxs("div", { className: "flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-cosmic-void/50 border border-cosmic-light/15 text-xs", children: [_jsxs("div", { className: "flex items-center gap-2 min-w-0", children: [_jsx(Clock, { className: "w-3.5 h-3.5 text-brand-primary shrink-0" }), _jsx("span", { className: "font-mono font-bold text-surface-light", children: reg.tipo_diaria
                                                            ? reg.tipo_diaria === 'meia_diaria'
                                                                ? 'Meia-diária'
                                                                : 'Diária Inteira'
                                                            : formatarHoraCurta(reg.horario) }), _jsx("span", { className: "text-cosmic-light/70 truncate", children: reg.tipo_diaria
                                                            ? reg.valor_diaria_aplicado != null
                                                                ? `R$ ${Number(reg.valor_diaria_aplicado).toFixed(2)}`
                                                                : ''
                                                            : TIPOS_BATIDA.find((t) => t.value === reg.tipo)?.label || reg.tipo })] }), _jsx("button", { type: "button", onClick: () => onExcluirRegistro(reg.id), title: "Remover registro", className: "p-1 rounded-lg text-cosmic-light/60 hover:text-red-400 hover:bg-red-500/10 cursor-pointer", children: _jsx(Trash2, { className: "w-3.5 h-3.5" }) })] }, reg.id))) })] })), suportarDiaristas && (_jsxs("div", { className: "grid grid-cols-2 gap-2 p-1 rounded-2xl bg-cosmic-void/60 border border-cosmic-light/15", children: [_jsxs("button", { type: "button", onClick: () => setModo('batida'), className: clsx('py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer', modo === 'batida'
                                        ? 'bg-brand-primary text-white shadow-sm'
                                        : 'text-cosmic-light/70 hover:text-white'), children: [_jsx(Clock, { className: "w-3.5 h-3.5" }), " Hor\u00E1rio (Batida)"] }), _jsxs("button", { type: "button", onClick: () => setModo('diaria'), className: clsx('py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer', modo === 'diaria'
                                        ? 'bg-brand-primary text-white shadow-sm'
                                        : 'text-cosmic-light/70 hover:text-white'), children: [_jsx(Sun, { className: "w-3.5 h-3.5" }), " Di\u00E1ria / Meia-di\u00E1ria"] })] })), _jsxs("form", { onSubmit: handleSubmit, className: "space-y-3", children: [modo === 'batida' ? (_jsxs("div", { className: "grid grid-cols-2 gap-3", children: [_jsxs("div", { className: "space-y-1", children: [_jsx("label", { className: "text-xs font-bold text-cosmic-light", children: "Tipo de Batida" }), _jsx("select", { value: tipoBatida, onChange: (e) => setTipoBatida(e.target.value), className: "w-full rounded-xl bg-cosmic-void/70 border border-cosmic-light/20 px-3 py-2 text-xs text-surface-light focus:outline-none focus:border-brand-primary", children: TIPOS_BATIDA.map((t) => (_jsx("option", { value: t.value, children: t.label }, t.value))) })] }), _jsxs("div", { className: "space-y-1", children: [_jsx("label", { className: "text-xs font-bold text-cosmic-light", children: "Hor\u00E1rio" }), _jsx("input", { type: "time", required: true, value: hora, onChange: (e) => setHora(e.target.value), className: "w-full rounded-xl bg-cosmic-void/70 border border-cosmic-light/20 px-3 py-2 text-xs text-surface-light font-mono focus:outline-none focus:border-brand-primary" })] })] })) : (_jsxs("div", { className: "space-y-3", children: [_jsxs("div", { className: "grid grid-cols-2 gap-2", children: [_jsxs("button", { type: "button", onClick: () => setTipoDiaria('diaria'), className: clsx('p-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer', tipoDiaria === 'diaria'
                                                        ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300'
                                                        : 'bg-cosmic-void/50 border-cosmic-light/15 text-cosmic-light/70'), children: [_jsx(Sun, { className: "w-4 h-4" }), " Di\u00E1ria Inteira (1,0)"] }), _jsxs("button", { type: "button", onClick: () => setTipoDiaria('meia_diaria'), className: clsx('p-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer', tipoDiaria === 'meia_diaria'
                                                        ? 'bg-amber-500/20 border-amber-500 text-amber-300'
                                                        : 'bg-cosmic-void/50 border-cosmic-light/15 text-cosmic-light/70'), children: [_jsx(SunMedium, { className: "w-4 h-4" }), " Meia-di\u00E1ria (0,5)"] })] }), _jsxs("div", { className: "space-y-1", children: [_jsx("label", { className: "text-xs font-bold text-cosmic-light", children: "Valor da Di\u00E1ria Inteira (R$) \u2014 opcional" }), _jsx("input", { type: "number", step: "0.01", min: "0", placeholder: "Ex: 150.00", value: valorDiaria, onChange: (e) => setValorDiaria(e.target.value), className: "w-full rounded-xl bg-cosmic-void/70 border border-cosmic-light/20 px-3 py-2 text-xs text-surface-light font-mono focus:outline-none focus:border-brand-primary" }), tipoDiaria === 'meia_diaria' && valorDiaria && !Number.isNaN(Number(valorDiaria)) && (_jsxs("p", { className: "text-[11px] text-amber-300", children: ["Ser\u00E1 aplicado 50% (R$ ", (Number(valorDiaria) / 2).toFixed(2), ") para meia-di\u00E1ria."] }))] })] })), _jsxs("div", { className: "space-y-1", children: [_jsx("label", { className: "text-xs font-bold text-cosmic-light", children: "Observa\u00E7\u00E3o (opcional)" }), _jsx("input", { type: "text", value: observacao, onChange: (e) => setObservacao(e.target.value), placeholder: "Ex: Servi\u00E7o na estufa / ajuste de hor\u00E1rio...", className: "w-full rounded-xl bg-cosmic-void/70 border border-cosmic-light/20 px-3 py-2 text-xs text-surface-light focus:outline-none focus:border-brand-primary" })] }), modo === 'batida' && (_jsxs("div", { className: "space-y-1", children: [_jsx("label", { className: "text-xs font-bold text-cosmic-light", children: "Motivo do lan\u00E7amento/ajuste" }), _jsx("input", { type: "text", value: motivo, onChange: (e) => setMotivo(e.target.value), placeholder: "Ex: Lan\u00E7amento pelo gestor", className: "w-full rounded-xl bg-cosmic-void/70 border border-cosmic-light/20 px-3 py-2 text-xs text-surface-light focus:outline-none focus:border-brand-primary" })] })), _jsxs("div", { className: "flex items-center justify-end gap-2 pt-2", children: [_jsx(Button, { type: "button", variant: "outline", size: "sm", onClick: onClose, children: "Fechar" }), _jsx(Button, { type: "submit", variant: "brand", size: "sm", isLoading: salvando, icon: _jsx(Plus, { className: "w-4 h-4" }), children: modo === 'diaria' ? 'Salvar Diária' : 'Adicionar Batida' })] })] })] })] }) }));
};
//# sourceMappingURL=AjustePontoModal.js.map