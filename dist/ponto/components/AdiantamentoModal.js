import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
// src/ponto/components/AdiantamentoModal.tsx
import { useState, useEffect } from 'react';
import { X, Banknote, AlertTriangle, Receipt } from 'lucide-react';
import { Button } from '../../ui/Button.js';
const FORMAS_PAGAMENTO = [
    { value: 'pix', label: 'PIX' },
    { value: 'dinheiro', label: 'Dinheiro' },
    { value: 'transferencia', label: 'Transferência Bancária' },
    { value: 'cartao_debito', label: 'Cartão de Débito' },
    { value: 'outro', label: 'Outro' },
];
const formatBRL = (v) => v.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
export const AdiantamentoModal = ({ isOpen, onClose, colaboradorNome, competenciaLabel, proximaCompetenciaLabel, remuneracaoAtualMes, adiantamentosJaConcedidos, onConfirmar, }) => {
    const [valorStr, setValorStr] = useState('');
    const [data, setData] = useState(() => new Date().toISOString().slice(0, 10));
    const [formaPagamento, setFormaPagamento] = useState('pix');
    const [observacao, setObservacao] = useState('');
    const [salvando, setSalvando] = useState(false);
    useEffect(() => {
        if (isOpen) {
            setValorStr('');
            setData(new Date().toISOString().slice(0, 10));
            setFormaPagamento('pix');
            setObservacao('');
        }
    }, [isOpen]);
    if (!isOpen)
        return null;
    const valorNum = Number(valorStr.replace(',', '.')) || 0;
    const totalComNovo = adiantamentosJaConcedidos + valorNum;
    const excedentePrevisto = remuneracaoAtualMes > 0 && totalComNovo > remuneracaoAtualMes
        ? Number((totalComNovo - remuneracaoAtualMes).toFixed(2))
        : 0;
    const handleSubmit = async (e) => {
        e.preventDefault();
        if (valorNum <= 0)
            return;
        setSalvando(true);
        try {
            await onConfirmar({
                valor: Number(valorNum.toFixed(2)),
                data_adiantamento: data,
                forma_pagamento: formaPagamento,
                observacao: observacao.trim() || undefined,
            });
            onClose();
        }
        finally {
            setSalvando(false);
        }
    };
    return (_jsx("div", { className: "fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm", children: _jsxs("div", { className: "w-full max-w-md bg-surface-dark border border-cosmic-light/20 rounded-3xl shadow-2xl overflow-hidden", children: [_jsxs("div", { className: "flex items-center justify-between px-5 py-4 bg-cosmic-void/70 border-b border-cosmic-light/15", children: [_jsxs("div", { className: "flex items-center gap-2.5 min-w-0", children: [_jsx("div", { className: "p-2 rounded-xl bg-amber-500/15 text-amber-400 border border-amber-500/30", children: _jsx(Banknote, { className: "w-4 h-4" }) }), _jsxs("div", { className: "min-w-0", children: [_jsx("h3", { className: "text-sm font-bold text-surface-light truncate", children: "Conceder Adiantamento" }), _jsxs("p", { className: "text-[11px] text-cosmic-light/80 truncate", children: [colaboradorNome, " \u00B7 ", competenciaLabel] })] })] }), _jsx("button", { type: "button", onClick: onClose, className: "p-1.5 rounded-xl text-cosmic-light hover:text-white hover:bg-cosmic-light/10 cursor-pointer", children: _jsx(X, { className: "w-4 h-4" }) })] }), _jsxs("form", { onSubmit: handleSubmit, className: "p-5 space-y-4 text-xs", children: [_jsxs("div", { className: "grid grid-cols-2 gap-2 p-3 rounded-2xl bg-cosmic-void/50 border border-cosmic-light/10", children: [_jsxs("div", { children: [_jsx("span", { className: "text-[10px] uppercase font-bold text-cosmic-light/70", children: "Remunera\u00E7\u00E3o Estimada" }), _jsxs("p", { className: "text-sm font-mono font-bold text-sky-300 mt-0.5", children: ["R$ ", formatBRL(remuneracaoAtualMes)] })] }), _jsxs("div", { children: [_jsx("span", { className: "text-[10px] uppercase font-bold text-cosmic-light/70", children: "Adiantamentos no M\u00EAs" }), _jsxs("p", { className: "text-sm font-mono font-bold text-amber-300 mt-0.5", children: ["R$ ", formatBRL(adiantamentosJaConcedidos)] })] })] }), _jsxs("div", { className: "grid grid-cols-2 gap-3", children: [_jsxs("div", { children: [_jsx("label", { className: "block text-[11px] font-bold text-cosmic-light mb-1", children: "Valor (R$) *" }), _jsx("input", { type: "number", step: "0.01", min: "0.01", required: true, value: valorStr, onChange: (e) => setValorStr(e.target.value), placeholder: "0,00", className: "w-full rounded-xl bg-cosmic-void/70 border border-cosmic-light/20 focus:border-brand-primary px-3 py-2.5 text-sm font-mono font-bold text-surface-light focus:outline-none" })] }), _jsxs("div", { children: [_jsx("label", { className: "block text-[11px] font-bold text-cosmic-light mb-1", children: "Data do Pagamento *" }), _jsx("input", { type: "date", required: true, value: data, onChange: (e) => setData(e.target.value), className: "w-full rounded-xl bg-cosmic-void/70 border border-cosmic-light/20 focus:border-brand-primary px-3 py-2.5 text-xs text-surface-light focus:outline-none" })] })] }), _jsxs("div", { children: [_jsx("label", { className: "block text-[11px] font-bold text-cosmic-light mb-1", children: "Forma de Pagamento" }), _jsx("select", { value: formaPagamento, onChange: (e) => setFormaPagamento(e.target.value), className: "w-full rounded-xl bg-cosmic-void/70 border border-cosmic-light/20 focus:border-brand-primary px-3 py-2.5 text-xs text-surface-light focus:outline-none", children: FORMAS_PAGAMENTO.map((fp) => (_jsx("option", { value: fp.value, children: fp.label }, fp.value))) })] }), _jsxs("div", { children: [_jsx("label", { className: "block text-[11px] font-bold text-cosmic-light mb-1", children: "Observa\u00E7\u00E3o / Motivo (opcional)" }), _jsx("input", { type: "text", value: observacao, onChange: (e) => setObservacao(e.target.value), placeholder: "Ex: Vale quinzenal, emerg\u00EAncia m\u00E9dica...", className: "w-full rounded-xl bg-cosmic-void/70 border border-cosmic-light/20 focus:border-brand-primary px-3 py-2.5 text-xs text-surface-light focus:outline-none" })] }), excedentePrevisto > 0 && (_jsxs("div", { className: "p-3 rounded-xl bg-amber-500/15 border border-amber-500/35 text-amber-200 flex items-start gap-2", children: [_jsx(AlertTriangle, { className: "w-4 h-4 text-amber-400 shrink-0 mt-0.5" }), _jsxs("div", { className: "text-[11px] leading-relaxed", children: ["O total de adiantamentos ultrapassa a remunera\u00E7\u00E3o atual deste m\u00EAs. No fechamento, o excedente de", ' ', _jsxs("strong", { className: "font-mono text-amber-300", children: ["R$ ", formatBRL(excedentePrevisto)] }), ' ', "ser\u00E1 transportado automaticamente para a folha de", ' ', _jsx("strong", { children: proximaCompetenciaLabel }), "."] })] })), _jsxs("div", { className: "p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/25 text-emerald-200/90 flex items-center gap-2 text-[11px]", children: [_jsx(Receipt, { className: "w-4 h-4 text-emerald-400 shrink-0" }), _jsxs("span", { children: ["Este adiantamento ser\u00E1 lan\u00E7ado automaticamente em ", _jsx("strong", { children: "Despesas (Sal\u00E1rios & M\u00E3o de Obra)" }), "."] })] }), _jsxs("div", { className: "flex items-center justify-end gap-2 pt-2", children: [_jsx(Button, { type: "button", variant: "outline", size: "sm", onClick: onClose, children: "Cancelar" }), _jsx(Button, { type: "submit", variant: "brand", size: "sm", isLoading: salvando, disabled: valorNum <= 0, icon: _jsx(Banknote, { className: "w-4 h-4" }), children: "Confirmar Adiantamento" })] })] })] }) }));
};
//# sourceMappingURL=AdiantamentoModal.js.map