import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
// src/ponto/components/JustificativaModal.tsx
import { useState, useEffect } from 'react';
import { X, FileCheck2 } from 'lucide-react';
import { Button } from '../../ui/Button.js';
const TIPOS_OCORRENCIA = [
    { value: 'atestado', label: 'Atestado Médico', abonaDefault: true },
    { value: 'falta_justificada', label: 'Falta Justificada', abonaDefault: true },
    { value: 'falta_injustificada', label: 'Falta Injustificada', abonaDefault: false },
    { value: 'folga', label: 'Folga / Compensação', abonaDefault: true },
    { value: 'ferias', label: 'Férias', abonaDefault: true },
    { value: 'feriado', label: 'Feriado', abonaDefault: true },
    { value: 'abono', label: 'Abono de Horas', abonaDefault: true },
];
export const JustificativaModal = ({ isOpen, onClose, dataInicial, colaboradorNome, onSalvar, }) => {
    const hoje = new Date().toISOString().slice(0, 10);
    const [tipo, setTipo] = useState('atestado');
    const [dataInicio, setDataInicio] = useState(dataInicial || hoje);
    const [dataFim, setDataFim] = useState(dataInicial || hoje);
    const [abonaHoras, setAbonaHoras] = useState(true);
    const [feriadoGeral, setFeriadoGeral] = useState(false);
    const [observacao, setObservacao] = useState('');
    const [salvando, setSalvando] = useState(false);
    useEffect(() => {
        if (!isOpen)
            return;
        const base = dataInicial || hoje;
        setDataInicio(base);
        setDataFim(base);
        setTipo('atestado');
        setAbonaHoras(true);
        setFeriadoGeral(false);
        setObservacao('');
    }, [isOpen, dataInicial, hoje]);
    if (!isOpen)
        return null;
    const handleSubmit = async (e) => {
        e.preventDefault();
        setSalvando(true);
        try {
            await onSalvar({
                data_inicio: dataInicio,
                data_fim: dataFim < dataInicio ? dataInicio : dataFim,
                tipo,
                abona_horas: abonaHoras,
                observacao: observacao.trim() || undefined,
                geral: tipo === 'feriado' && feriadoGeral,
            });
            onClose();
        }
        finally {
            setSalvando(false);
        }
    };
    return (_jsx("div", { className: "fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4", children: _jsxs("div", { className: "w-full max-w-md rounded-3xl bg-surface-dark border border-cosmic-light/20 shadow-2xl overflow-hidden", children: [_jsxs("div", { className: "flex items-center justify-between px-5 py-4 border-b border-cosmic-light/15 bg-cosmic-void/60", children: [_jsxs("div", { children: [_jsx("h3", { className: "font-heading text-base font-bold text-surface-light", children: "Registrar Ocorr\u00EAncia / Justificativa" }), _jsx("p", { className: "text-xs text-cosmic-light/80", children: colaboradorNome })] }), _jsx("button", { type: "button", onClick: onClose, className: "p-1.5 rounded-xl text-cosmic-light/70 hover:text-white hover:bg-cosmic-light/10 cursor-pointer", children: _jsx(X, { className: "w-5 h-5" }) })] }), _jsxs("form", { onSubmit: handleSubmit, className: "p-5 space-y-3.5", children: [_jsxs("div", { className: "space-y-1", children: [_jsx("label", { className: "text-xs font-bold text-cosmic-light", children: "Tipo de Ocorr\u00EAncia" }), _jsx("select", { value: tipo, onChange: (e) => {
                                        const novo = e.target.value;
                                        setTipo(novo);
                                        const found = TIPOS_OCORRENCIA.find((t) => t.value === novo);
                                        if (found)
                                            setAbonaHoras(found.abonaDefault);
                                    }, className: "w-full rounded-xl bg-cosmic-void/70 border border-cosmic-light/20 px-3 py-2 text-xs text-surface-light focus:outline-none focus:border-brand-primary", children: TIPOS_OCORRENCIA.map((t) => (_jsx("option", { value: t.value, children: t.label }, t.value))) })] }), _jsxs("div", { className: "grid grid-cols-2 gap-3", children: [_jsxs("div", { className: "space-y-1", children: [_jsx("label", { className: "text-xs font-bold text-cosmic-light", children: "Data In\u00EDcio" }), _jsx("input", { type: "date", required: true, value: dataInicio, onChange: (e) => setDataInicio(e.target.value), className: "w-full rounded-xl bg-cosmic-void/70 border border-cosmic-light/20 px-3 py-2 text-xs text-surface-light focus:outline-none focus:border-brand-primary" })] }), _jsxs("div", { className: "space-y-1", children: [_jsx("label", { className: "text-xs font-bold text-cosmic-light", children: "Data Fim" }), _jsx("input", { type: "date", required: true, value: dataFim, min: dataInicio, onChange: (e) => setDataFim(e.target.value), className: "w-full rounded-xl bg-cosmic-void/70 border border-cosmic-light/20 px-3 py-2 text-xs text-surface-light focus:outline-none focus:border-brand-primary" })] })] }), _jsxs("label", { className: "flex items-center gap-2 text-xs text-surface-light cursor-pointer", children: [_jsx("input", { type: "checkbox", checked: abonaHoras, onChange: (e) => setAbonaHoras(e.target.checked), className: "rounded border-cosmic-light/30 accent-brand-primary" }), "Abonar horas previstas neste per\u00EDodo"] }), tipo === 'feriado' && (_jsxs("label", { className: "flex items-center gap-2 text-xs text-surface-light cursor-pointer", children: [_jsx("input", { type: "checkbox", checked: feriadoGeral, onChange: (e) => setFeriadoGeral(e.target.checked), className: "rounded border-cosmic-light/30 accent-brand-primary" }), "Aplicar feriado para toda a equipe"] })), _jsxs("div", { className: "space-y-1", children: [_jsx("label", { className: "text-xs font-bold text-cosmic-light", children: "Observa\u00E7\u00E3o" }), _jsx("textarea", { rows: 2, value: observacao, onChange: (e) => setObservacao(e.target.value), placeholder: "Detalhes do atestado, folga ou justificativa...", className: "w-full rounded-xl bg-cosmic-void/70 border border-cosmic-light/20 px-3 py-2 text-xs text-surface-light focus:outline-none focus:border-brand-primary" })] }), _jsxs("div", { className: "flex items-center justify-end gap-2 pt-2", children: [_jsx(Button, { type: "button", variant: "outline", size: "sm", onClick: onClose, children: "Cancelar" }), _jsx(Button, { type: "submit", variant: "brand", size: "sm", isLoading: salvando, icon: _jsx(FileCheck2, { className: "w-4 h-4" }), children: "Salvar Ocorr\u00EAncia" })] })] })] }) }));
};
//# sourceMappingURL=JustificativaModal.js.map