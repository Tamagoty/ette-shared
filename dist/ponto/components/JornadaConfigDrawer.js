import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
// src/ponto/components/JornadaConfigDrawer.tsx
import { useState, useEffect } from 'react';
import { X, Plus, Trash2, Save, Clock, Sun } from 'lucide-react';
import { clsx } from 'clsx';
import { Button } from '../../ui/Button.js';
const DIAS_PADRAO = [
    { diaSemana: 0, ativo: false, cargaMinutos: 0 },
    { diaSemana: 1, ativo: true, entrada: '08:00', saidaIntervalo: '12:00', retornoIntervalo: '13:00', saida: '17:00', cargaMinutos: 480 },
    { diaSemana: 2, ativo: true, entrada: '08:00', saidaIntervalo: '12:00', retornoIntervalo: '13:00', saida: '17:00', cargaMinutos: 480 },
    { diaSemana: 3, ativo: true, entrada: '08:00', saidaIntervalo: '12:00', retornoIntervalo: '13:00', saida: '17:00', cargaMinutos: 480 },
    { diaSemana: 4, ativo: true, entrada: '08:00', saidaIntervalo: '12:00', retornoIntervalo: '13:00', saida: '17:00', cargaMinutos: 480 },
    { diaSemana: 5, ativo: true, entrada: '08:00', saidaIntervalo: '12:00', retornoIntervalo: '13:00', saida: '17:00', cargaMinutos: 480 },
    { diaSemana: 6, ativo: false, cargaMinutos: 0 },
];
const NOMES_DIAS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
export const JornadaConfigDrawer = ({ isOpen, onClose, jornadas, onSalvarJornada, onExcluirJornada, }) => {
    const [editandoId, setEditandoId] = useState(null);
    const [nome, setNome] = useState('');
    const [descricao, setDescricao] = useState('');
    const [modalidade, setModalidade] = useState('horista_mensalista');
    const [cargaDiariaHoras, setCargaDiariaHoras] = useState('8');
    const [tolerancia, setTolerancia] = useState('10');
    const [valorDiariaPadrao, setValorDiariaPadrao] = useState('');
    const [bancoHoras, setBancoHoras] = useState(true);
    const [diasSemana, setDiasSemana] = useState(DIAS_PADRAO);
    const [salvando, setSalvando] = useState(false);
    const resetForm = () => {
        setEditandoId(null);
        setNome('');
        setDescricao('');
        setModalidade('horista_mensalista');
        setCargaDiariaHoras('8');
        setTolerancia('10');
        setValorDiariaPadrao('');
        setBancoHoras(true);
        setDiasSemana(DIAS_PADRAO);
    };
    useEffect(() => {
        if (!isOpen)
            resetForm();
    }, [isOpen]);
    if (!isOpen)
        return null;
    const carregarParaEdicao = (j) => {
        setEditandoId(j.id);
        setNome(j.nome);
        setDescricao(j.descricao || '');
        setModalidade(j.modalidade);
        setCargaDiariaHoras(String(Math.round((j.carga_diaria_minutos || 480) / 60)));
        setTolerancia(String(j.tolerancia_minutos ?? 10));
        setValorDiariaPadrao(j.valor_diaria_padrao != null ? String(j.valor_diaria_padrao) : '');
        setBancoHoras(j.banco_horas_ativo);
        setDiasSemana(j.dias_semana?.length ? j.dias_semana : DIAS_PADRAO);
    };
    const toggleDia = (diaSemana) => {
        const cargaMin = Math.max(60, Number(cargaDiariaHoras || 8) * 60);
        setDiasSemana((prev) => prev.map((d) => d.diaSemana === diaSemana
            ? { ...d, ativo: !d.ativo, cargaMinutos: !d.ativo ? cargaMin : 0 }
            : d));
    };
    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!nome.trim())
            return;
        setSalvando(true);
        try {
            const cargaMin = Math.max(60, Math.round(Number(cargaDiariaHoras || 8) * 60));
            await onSalvarJornada({
                id: editandoId || undefined,
                nome: nome.trim(),
                descricao: descricao.trim() || null,
                modalidade,
                carga_diaria_minutos: cargaMin,
                tolerancia_minutos: Number(tolerancia || 10),
                valor_diaria_padrao: valorDiariaPadrao ? Number(valorDiariaPadrao.replace(',', '.')) : null,
                banco_horas_ativo: bancoHoras,
                dias_semana: diasSemana.map((d) => ({
                    ...d,
                    cargaMinutos: d.ativo ? (d.cargaMinutos || cargaMin) : 0,
                })),
                ativo: true,
            });
            resetForm();
        }
        finally {
            setSalvando(false);
        }
    };
    return (_jsx("div", { className: "fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-sm", children: _jsxs("div", { className: "w-full max-w-xl bg-surface-dark border-l border-cosmic-light/20 h-full flex flex-col shadow-2xl", children: [_jsxs("div", { className: "flex items-center justify-between px-5 py-4 border-b border-cosmic-light/15 bg-cosmic-void/60", children: [_jsx("h3", { className: "font-heading text-base font-bold text-surface-light", children: "Jornadas & Escalas de Trabalho" }), _jsx("button", { type: "button", onClick: onClose, className: "p-1.5 rounded-xl text-cosmic-light/70 hover:text-white hover:bg-cosmic-light/10 cursor-pointer", children: _jsx(X, { className: "w-5 h-5" }) })] }), _jsxs("div", { className: "flex-1 overflow-y-auto p-5 space-y-6", children: [_jsxs("div", { className: "space-y-2", children: [_jsxs("div", { className: "flex items-center justify-between", children: [_jsxs("span", { className: "text-[11px] font-bold uppercase tracking-wider text-cosmic-light/70", children: ["Jornadas Cadastradas (", jornadas.length, ")"] }), editandoId && (_jsx("button", { type: "button", onClick: resetForm, className: "text-xs font-bold text-brand-primary hover:underline cursor-pointer", children: "+ Nova Jornada" }))] }), _jsx("div", { className: "space-y-2", children: jornadas.map((j) => (_jsxs("div", { onClick: () => carregarParaEdicao(j), className: clsx('p-3 rounded-2xl border cursor-pointer transition-all flex items-center justify-between gap-2', editandoId === j.id
                                            ? 'bg-brand-primary/15 border-brand-primary'
                                            : 'bg-cosmic-void/50 border-cosmic-light/15 hover:border-cosmic-light/35'), children: [_jsxs("div", { className: "min-w-0", children: [_jsxs("div", { className: "flex items-center gap-2", children: [j.modalidade === 'diarista' ? (_jsx(Sun, { className: "w-3.5 h-3.5 text-amber-400 shrink-0" })) : (_jsx(Clock, { className: "w-3.5 h-3.5 text-brand-primary shrink-0" })), _jsx("span", { className: "font-bold text-xs text-surface-light truncate", children: j.nome })] }), _jsx("p", { className: "text-[11px] text-cosmic-light/70 mt-0.5", children: j.modalidade === 'diarista'
                                                            ? `Diarista${j.valor_diaria_padrao ? ` • Padrão R$ ${Number(j.valor_diaria_padrao).toFixed(2)}` : ''}`
                                                            : `${Math.round(j.carga_diaria_minutos / 60)}h/dia • Tolerância ${j.tolerancia_minutos}min` })] }), _jsx("button", { type: "button", onClick: (e) => {
                                                    e.stopPropagation();
                                                    onExcluirJornada(j.id);
                                                }, className: "p-1.5 rounded-lg text-cosmic-light/60 hover:text-red-400 hover:bg-red-500/10 cursor-pointer", title: "Excluir jornada", children: _jsx(Trash2, { className: "w-3.5 h-3.5" }) })] }, j.id))) })] }), _jsx("hr", { className: "border-cosmic-light/15" }), _jsxs("form", { onSubmit: handleSubmit, className: "space-y-3.5", children: [_jsx("h4", { className: "text-xs font-bold uppercase tracking-wider text-brand-primary", children: editandoId ? 'Editar Jornada' : 'Criar Nova Jornada' }), _jsxs("div", { className: "space-y-1", children: [_jsx("label", { className: "text-xs font-bold text-cosmic-light", children: "Nome da Jornada" }), _jsx("input", { type: "text", required: true, value: nome, onChange: (e) => setNome(e.target.value), placeholder: "Ex: Campo 07h-16h / Diarista Ch\u00E1cara", className: "w-full rounded-xl bg-cosmic-void/70 border border-cosmic-light/20 px-3 py-2 text-xs text-surface-light focus:outline-none focus:border-brand-primary" })] }), _jsxs("div", { className: "grid grid-cols-2 gap-3", children: [_jsxs("div", { className: "space-y-1", children: [_jsx("label", { className: "text-xs font-bold text-cosmic-light", children: "Modalidade" }), _jsxs("select", { value: modalidade, onChange: (e) => setModalidade(e.target.value), className: "w-full rounded-xl bg-cosmic-void/70 border border-cosmic-light/20 px-3 py-2 text-xs text-surface-light focus:outline-none focus:border-brand-primary", children: [_jsx("option", { value: "horista_mensalista", children: "Horista / Mensalista" }), _jsx("option", { value: "diarista", children: "Diarista / Meia-di\u00E1ria" })] })] }), modalidade === 'diarista' ? (_jsxs("div", { className: "space-y-1", children: [_jsx("label", { className: "text-xs font-bold text-cosmic-light", children: "Valor Di\u00E1ria Padr\u00E3o (R$)" }), _jsx("input", { type: "number", step: "0.01", min: "0", value: valorDiariaPadrao, onChange: (e) => setValorDiariaPadrao(e.target.value), placeholder: "150.00", className: "w-full rounded-xl bg-cosmic-void/70 border border-cosmic-light/20 px-3 py-2 text-xs text-surface-light font-mono focus:outline-none focus:border-brand-primary" })] })) : (_jsxs("div", { className: "space-y-1", children: [_jsx("label", { className: "text-xs font-bold text-cosmic-light", children: "Carga Di\u00E1ria (horas)" }), _jsx("input", { type: "number", min: "1", max: "24", value: cargaDiariaHoras, onChange: (e) => setCargaDiariaHoras(e.target.value), className: "w-full rounded-xl bg-cosmic-void/70 border border-cosmic-light/20 px-3 py-2 text-xs text-surface-light font-mono focus:outline-none focus:border-brand-primary" })] }))] }), modalidade === 'horista_mensalista' && (_jsxs("div", { className: "grid grid-cols-2 gap-3 items-center", children: [_jsxs("div", { className: "space-y-1", children: [_jsx("label", { className: "text-xs font-bold text-cosmic-light", children: "Toler\u00E2ncia di\u00E1ria (min)" }), _jsx("input", { type: "number", min: "0", max: "60", value: tolerancia, onChange: (e) => setTolerancia(e.target.value), className: "w-full rounded-xl bg-cosmic-void/70 border border-cosmic-light/20 px-3 py-2 text-xs text-surface-light font-mono focus:outline-none focus:border-brand-primary" })] }), _jsxs("label", { className: "flex items-center gap-2 text-xs text-surface-light cursor-pointer pt-4", children: [_jsx("input", { type: "checkbox", checked: bancoHoras, onChange: (e) => setBancoHoras(e.target.checked), className: "accent-brand-primary" }), "Banco de horas ativo"] })] })), _jsxs("div", { className: "space-y-1.5", children: [_jsx("label", { className: "text-xs font-bold text-cosmic-light", children: "Dias de Trabalho Previstos" }), _jsx("div", { className: "flex flex-wrap gap-1.5", children: diasSemana.map((d) => (_jsx("button", { type: "button", onClick: () => toggleDia(d.diaSemana), className: clsx('px-3 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer', d.ativo
                                                    ? 'bg-brand-primary/20 border-brand-primary text-brand-primary'
                                                    : 'bg-cosmic-void/50 border-cosmic-light/15 text-cosmic-light/50'), children: NOMES_DIAS[d.diaSemana] }, d.diaSemana))) })] }), _jsxs("div", { className: "space-y-1", children: [_jsx("label", { className: "text-xs font-bold text-cosmic-light", children: "Descri\u00E7\u00E3o (opcional)" }), _jsx("input", { type: "text", value: descricao, onChange: (e) => setDescricao(e.target.value), className: "w-full rounded-xl bg-cosmic-void/70 border border-cosmic-light/20 px-3 py-2 text-xs text-surface-light focus:outline-none focus:border-brand-primary" })] }), _jsx("div", { className: "flex justify-end gap-2 pt-2", children: _jsx(Button, { type: "submit", variant: "brand", size: "sm", isLoading: salvando, icon: editandoId ? _jsx(Save, { className: "w-4 h-4" }) : _jsx(Plus, { className: "w-4 h-4" }), children: editandoId ? 'Salvar Alterações' : 'Criar Jornada' }) })] })] })] }) }));
};
//# sourceMappingURL=JornadaConfigDrawer.js.map