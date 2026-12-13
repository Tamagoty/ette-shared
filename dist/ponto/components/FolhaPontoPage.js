import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
// src/ponto/components/FolhaPontoPage.tsx
import { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import toast from 'react-hot-toast';
import { Clock, Calendar, Settings, Printer, Lock, Unlock, Loader2, Users, Sun, AlertTriangle, CheckCircle2, ChevronLeft, ChevronRight, Wallet, Banknote, Trash2, ArrowRightCircle, Receipt, } from 'lucide-react';
import { clsx } from 'clsx';
import { Button } from '../../ui/Button.js';
import { Avatar } from '../../ui/Avatar.js';
import { calcularEspelhoMensal, formatarMinutosHHMM, } from '../engine/pontoEngine.js';
import { pontoService } from '../services/pontoService.js';
import { EspelhoPontoMensal } from './EspelhoPontoMensal.js';
import { AjustePontoModal } from './AjustePontoModal.js';
import { JustificativaModal } from './JustificativaModal.js';
import { JornadaConfigDrawer } from './JornadaConfigDrawer.js';
import { AdiantamentoModal } from './AdiantamentoModal.js';
import { FolhaPontoPrintModal } from './FolhaPontoPrintModal.js';
function competenciaAtualISO() {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
}
function deslocarCompetencia(comp, deltaMeses) {
    const [ano, mes] = comp.split('-').map(Number);
    const dt = new Date(ano, (mes || 1) - 1 + deltaMeses, 1);
    return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}`;
}
const MESES_PT = [
    'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
    'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro',
];
export const FolhaPontoPage = ({ supabase, colaboradores, empresaNome = 'Empresa', features = {}, hideHeader = false, onLancarDespesaAdiantamento, onCancelarDespesa, onLancarDespesaSalario, }) => {
    const suportarDiaristas = features.suportarDiaristas !== false;
    const [competencia, setCompetencia] = useState(competenciaAtualISO);
    const [colaboradorId, setColaboradorId] = useState('');
    const [jornadas, setJornadas] = useState([]);
    const [vinculoJornada, setVinculoJornada] = useState(null);
    const [registros, setRegistros] = useState([]);
    const [ocorrencias, setOcorrencias] = useState([]);
    const [adiantamentos, setAdiantamentos] = useState([]);
    const [fechamento, setFechamento] = useState(null);
    const [loading, setLoading] = useState(false);
    // Modais / Drawers
    const [dataEditando, setDataEditando] = useState(null);
    const [dataJustificativa, setDataJustificativa] = useState(null);
    const [jornadaDrawerAberto, setJornadaDrawerAberto] = useState(false);
    const [adiantamentoModalAberto, setAdiantamentoModalAberto] = useState(false);
    const [printModalAberto, setPrintModalAberto] = useState(false);
    const [salvandoFechamento, setSalvandoFechamento] = useState(false);
    const [cancelandoAdiantamentoId, setCancelandoAdiantamentoId] = useState(null);
    const [diasProcessando, setDiasProcessando] = useState(() => new Set());
    const diasProcessandoRef = useRef(new Set());
    const iniciarProcessamentoDia = useCallback((data) => {
        if (diasProcessandoRef.current.has(data))
            return false;
        diasProcessandoRef.current.add(data);
        setDiasProcessando(new Set(diasProcessandoRef.current));
        return true;
    }, []);
    const finalizarProcessamentoDia = useCallback((data) => {
        diasProcessandoRef.current.delete(data);
        setDiasProcessando(new Set(diasProcessandoRef.current));
    }, []);
    // Seleciona primeiro colaborador automaticamente
    useEffect(() => {
        if (!colaboradorId && colaboradores.length > 0) {
            setColaboradorId(colaboradores[0].id);
        }
    }, [colaboradores, colaboradorId]);
    const colaboradorSelecionado = useMemo(() => colaboradores.find((c) => c.id === colaboradorId) || null, [colaboradores, colaboradorId]);
    const carregarJornadas = useCallback(async () => {
        try {
            const list = await pontoService.listarJornadas(supabase);
            setJornadas(list);
        }
        catch (err) {
            toast.error(err?.message || 'Erro ao carregar jornadas.');
        }
    }, [supabase]);
    useEffect(() => {
        carregarJornadas();
    }, [carregarJornadas]);
    const carregarDadosColaborador = useCallback(async () => {
        if (!colaboradorId)
            return;
        setLoading(true);
        try {
            const [vinc, regs, ocs, fech, adts] = await Promise.all([
                pontoService.obterJornadaColaborador(supabase, colaboradorId),
                pontoService.listarRegistrosCompetencia(supabase, colaboradorId, competencia),
                pontoService.listarOcorrenciasCompetencia(supabase, colaboradorId, competencia),
                pontoService.obterFechamento(supabase, colaboradorId, competencia),
                pontoService
                    .listarAdiantamentosCompetencia(supabase, colaboradorId, competencia)
                    .catch(() => []),
            ]);
            setVinculoJornada(vinc);
            setRegistros(regs);
            setOcorrencias(ocs);
            setFechamento(fech);
            setAdiantamentos(adts);
        }
        catch (err) {
            toast.error(err?.message || 'Erro ao carregar espelho de ponto.');
        }
        finally {
            setLoading(false);
        }
    }, [supabase, colaboradorId, competencia]);
    useEffect(() => {
        carregarDadosColaborador();
    }, [carregarDadosColaborador]);
    const resumo = useMemo(() => calcularEspelhoMensal({
        competencia,
        registros,
        ocorrencias,
        jornada: vinculoJornada?.jornada || null,
        valorDiariaColaborador: vinculoJornada?.valor_diaria ?? null,
        salarioBase: colaboradorSelecionado?.salario_base ?? null,
    }), [competencia, registros, ocorrencias, vinculoJornada, colaboradorSelecionado]);
    const diaEditando = useMemo(() => (dataEditando ? resumo.dias.find((d) => d.data === dataEditando) || null : null), [dataEditando, resumo.dias]);
    const isFechado = fechamento?.status === 'fechado' || fechamento?.status === 'assinado';
    // Cálculos financeiros consolidados (Salário / Diárias - Adiantamentos + Rollover)
    const remuneracaoBrutaMes = useMemo(() => {
        if (resumo.salarioBase > 0)
            return resumo.valorRemunerado;
        return resumo.valorTotalDiarias;
    }, [resumo.salarioBase, resumo.valorRemunerado, resumo.valorTotalDiarias]);
    const adiantamentosAtivos = useMemo(() => adiantamentos.filter((a) => a.status !== 'cancelado'), [adiantamentos]);
    const totalAdiantamentosMes = useMemo(() => Number(adiantamentosAtivos.reduce((acc, a) => acc + Number(a.valor || 0), 0).toFixed(2)), [adiantamentosAtivos]);
    const saldoLiquidoPagar = useMemo(() => Math.max(0, Number((remuneracaoBrutaMes - totalAdiantamentosMes).toFixed(2))), [remuneracaoBrutaMes, totalAdiantamentosMes]);
    const excedenteProximoMes = useMemo(() => Math.max(0, Number((totalAdiantamentosMes - remuneracaoBrutaMes).toFixed(2))), [remuneracaoBrutaMes, totalAdiantamentosMes]);
    const handleConcederAdiantamento = async (params) => {
        if (!colaboradorId || !colaboradorSelecionado)
            return;
        let faturaId = null;
        if (onLancarDespesaAdiantamento) {
            const resDespesa = await onLancarDespesaAdiantamento({
                colaborador: colaboradorSelecionado,
                competencia,
                valor: params.valor,
                data: params.data_adiantamento,
                formaPagamento: params.forma_pagamento,
                observacao: params.observacao,
            });
            faturaId = resDespesa?.faturaId || null;
        }
        const novo = await pontoService.criarAdiantamento(supabase, {
            pessoa_id: colaboradorId,
            competencia,
            data_adiantamento: params.data_adiantamento,
            valor: params.valor,
            forma_pagamento: params.forma_pagamento,
            observacao: params.observacao ?? null,
            status: 'pago',
            eh_saldo_anterior: false,
            fatura_id: faturaId,
        });
        setAdiantamentos((prev) => [...prev, novo]);
        toast.success(faturaId
            ? 'Adiantamento registrado e lançado em Despesas!'
            : 'Adiantamento registrado na folha!');
    };
    const handleCancelarAdiantamento = async (adt) => {
        if (isFechado || adt.eh_saldo_anterior)
            return;
        setCancelandoAdiantamentoId(adt.id);
        try {
            if (adt.fatura_id && onCancelarDespesa) {
                await onCancelarDespesa(adt.fatura_id, `Adiantamento cancelado na folha de ponto (${competencia}).`);
            }
            await pontoService.atualizarStatusAdiantamento(supabase, adt.id, 'cancelado');
            setAdiantamentos((prev) => prev.map((item) => (item.id === adt.id ? { ...item, status: 'cancelado' } : item)));
            toast.success('Adiantamento e despesa vinculada cancelados.');
        }
        catch (err) {
            toast.error(err?.message || 'Erro ao cancelar adiantamento.');
        }
        finally {
            setCancelandoAdiantamentoId(null);
        }
    };
    const handleAdicionarBatida = async (params) => {
        if (!colaboradorId)
            return;
        const novo = await pontoService.registrarBatida(supabase, {
            pessoa_id: colaboradorId,
            data_referencia: params.data_referencia,
            tipo: params.tipo,
            horario: `${params.data_referencia}T${params.horaHHMM}:00`,
            origem: 'gestor',
            observacao: params.observacao,
            motivo_ajuste: params.motivo_ajuste,
        });
        setRegistros((prev) => [...prev, novo]);
        toast.success('Batida registrada!');
    };
    const handleRegistrarDiaria = async (params) => {
        if (!colaboradorId)
            return;
        if (!iniciarProcessamentoDia(params.data_referencia))
            return;
        try {
            const novo = await pontoService.registrarDiaria(supabase, {
                pessoa_id: colaboradorId,
                data_referencia: params.data_referencia,
                tipo_diaria: params.tipo_diaria,
                valor_diaria_aplicado: params.valor_diaria_aplicado,
                observacao: params.observacao,
            });
            setRegistros((prev) => [
                ...prev.filter((r) => r.data_referencia !== params.data_referencia),
                novo,
            ]);
            toast.success(params.tipo_diaria === 'meia_diaria' ? 'Meia-diária registrada!' : 'Diária registrada!');
        }
        catch (err) {
            toast.error(err?.message || 'Erro ao registrar diária.');
        }
        finally {
            finalizarProcessamentoDia(params.data_referencia);
        }
    };
    const handleLancarDiariaRapida = async (data, tipo) => {
        const baseValor = vinculoJornada?.valor_diaria ?? vinculoJornada?.jornada?.valor_diaria_padrao ?? null;
        const valorAplicado = baseValor != null
            ? tipo === 'meia_diaria'
                ? Number((baseValor / 2).toFixed(2))
                : Number(baseValor)
            : null;
        await handleRegistrarDiaria({
            data_referencia: data,
            tipo_diaria: tipo,
            valor_diaria_aplicado: valorAplicado,
        });
    };
    const handleExcluirRegistro = async (id) => {
        await pontoService.excluirRegistro(supabase, id);
        setRegistros((prev) => prev.filter((r) => r.id !== id));
        toast.success('Registro removido.');
    };
    const handleExcluirRegistrosDia = async (data) => {
        if (!colaboradorId)
            return;
        if (!iniciarProcessamentoDia(data))
            return;
        try {
            await pontoService.excluirRegistrosDia(supabase, colaboradorId, data);
            setRegistros((prev) => prev.filter((r) => r.data_referencia !== data));
            toast.success('Marcação do dia removida.');
        }
        catch (err) {
            toast.error(err?.message || 'Erro ao remover marcação do dia.');
        }
        finally {
            finalizarProcessamentoDia(data);
        }
    };
    const handleSalvarOcorrencia = async (params) => {
        const nova = await pontoService.salvarOcorrencia(supabase, {
            pessoa_id: params.geral ? null : colaboradorId,
            data_inicio: params.data_inicio,
            data_fim: params.data_fim,
            tipo: params.tipo,
            abona_horas: params.abona_horas,
            observacao: params.observacao,
        });
        setOcorrencias((prev) => [...prev, nova]);
        toast.success('Ocorrência registrada!');
    };
    const handleExcluirOcorrencia = async (id) => {
        await pontoService.excluirOcorrencia(supabase, id);
        setOcorrencias((prev) => prev.filter((o) => o.id !== id));
        toast.success('Ocorrência removida.');
    };
    const handleVincularJornada = async (jornadaId) => {
        if (!colaboradorId || !jornadaId)
            return;
        const j = jornadas.find((item) => item.id === jornadaId);
        const novoVinculo = await pontoService.vincularJornadaColaborador(supabase, {
            pessoa_id: colaboradorId,
            jornada_id: jornadaId,
            valor_diaria: j?.valor_diaria_padrao ?? null,
        });
        setVinculoJornada(novoVinculo);
        toast.success('Jornada vinculada ao colaborador!');
    };
    const handleToggleFechamento = async () => {
        if (!colaboradorId || !colaboradorSelecionado)
            return;
        setSalvandoFechamento(true);
        try {
            const novoStatus = isFechado ? 'aberto' : 'fechado';
            if (novoStatus === 'fechado') {
                let faturaSalarioId = fechamento?.fatura_salario_id ?? null;
                // 1. Lançar saldo líquido do salário em Despesas (se > 0 e ainda não lançado)
                if (saldoLiquidoPagar > 0 && !faturaSalarioId && onLancarDespesaSalario) {
                    const resSal = await onLancarDespesaSalario({
                        colaborador: colaboradorSelecionado,
                        competencia,
                        valorLiquido: saldoLiquidoPagar,
                        valorBruto: remuneracaoBrutaMes,
                        valorAdiantamentos: totalAdiantamentosMes,
                    });
                    faturaSalarioId = resSal?.faturaId || null;
                }
                // 2. Salvar fechamento com snapshot financeiro
                const saved = await pontoService.salvarFechamento(supabase, {
                    pessoa_id: colaboradorId,
                    competencia,
                    total_trabalhado_min: resumo.totalTrabalhadoMin,
                    total_previsto_min: resumo.totalPrevistoMin,
                    horas_extras_50_min: resumo.totalExtras50Min,
                    horas_extras_100_min: resumo.totalExtras100Min,
                    adicional_noturno_min: resumo.totalNoturnoMin,
                    atrasos_faltas_min: resumo.totalAtrasosFaltasMin,
                    saldo_banco_horas_min: resumo.saldoFinalMin,
                    total_diarias: resumo.totalDiarias,
                    valor_total_diarias: resumo.valorTotalDiarias,
                    valor_remunerado: remuneracaoBrutaMes,
                    valor_adiantamentos: totalAdiantamentosMes,
                    valor_liquido_pagar: saldoLiquidoPagar,
                    valor_excedente_proximo_mes: excedenteProximoMes,
                    fatura_salario_id: faturaSalarioId,
                    status: 'fechado',
                });
                // 3. Marcar adiantamentos ativos deste mês como descontados
                if (adiantamentosAtivos.length > 0) {
                    await pontoService.marcarAdiantamentosComoDescontados(supabase, adiantamentosAtivos.map((a) => a.id));
                    setAdiantamentos((prev) => prev.map((a) => (a.status !== 'cancelado' ? { ...a, status: 'descontado' } : a)));
                }
                // 4. Se adiantamentos ultrapassaram o salário, transportar excedente para a próxima competência
                if (excedenteProximoMes > 0) {
                    const proxComp = deslocarCompetencia(competencia, 1);
                    await pontoService.criarAdiantamento(supabase, {
                        pessoa_id: colaboradorId,
                        competencia: proxComp,
                        data_adiantamento: `${proxComp}-01`,
                        valor: excedenteProximoMes,
                        forma_pagamento: 'compensacao',
                        observacao: `Saldo excedente de adiantamento da competência ${labelCompetencia}`,
                        status: 'pago',
                        eh_saldo_anterior: true,
                        origem_fechamento_id: saved.id,
                        fatura_id: null,
                    });
                }
                setFechamento(saved);
                if (excedenteProximoMes > 0) {
                    toast.success(`Folha fechada! Excedente de R$ ${excedenteProximoMes.toLocaleString('pt-BR', { minimumFractionDigits: 2 })} transportado para a próxima folha.`);
                }
                else if (faturaSalarioId) {
                    toast.success(`Folha fechada e saldo de R$ ${saldoLiquidoPagar.toLocaleString('pt-BR', { minimumFractionDigits: 2 })} lançado em Despesas!`);
                }
                else {
                    toast.success('Folha de ponto fechada!');
                }
            }
            else {
                // Reabrindo folha: cancelar fatura de saldo salarial (se houver), remover rollover e reverter adiantamentos
                if (fechamento?.fatura_salario_id && onCancelarDespesa) {
                    await onCancelarDespesa(fechamento.fatura_salario_id, `Folha de ponto reaberta (${competencia}).`);
                }
                if (fechamento?.id) {
                    await pontoService.removerRolloverPorFechamento(supabase, fechamento.id);
                }
                await pontoService.reverterAdiantamentosDescontados(supabase, colaboradorId, competencia);
                setAdiantamentos((prev) => prev.map((a) => (a.status === 'descontado' ? { ...a, status: 'pago' } : a)));
                const saved = await pontoService.salvarFechamento(supabase, {
                    pessoa_id: colaboradorId,
                    competencia,
                    total_trabalhado_min: resumo.totalTrabalhadoMin,
                    total_previsto_min: resumo.totalPrevistoMin,
                    horas_extras_50_min: resumo.totalExtras50Min,
                    horas_extras_100_min: resumo.totalExtras100Min,
                    adicional_noturno_min: resumo.totalNoturnoMin,
                    atrasos_faltas_min: resumo.totalAtrasosFaltasMin,
                    saldo_banco_horas_min: resumo.saldoFinalMin,
                    total_diarias: resumo.totalDiarias,
                    valor_total_diarias: resumo.valorTotalDiarias,
                    valor_remunerado: remuneracaoBrutaMes,
                    valor_adiantamentos: totalAdiantamentosMes,
                    valor_liquido_pagar: saldoLiquidoPagar,
                    valor_excedente_proximo_mes: excedenteProximoMes,
                    fatura_salario_id: null,
                    status: 'aberto',
                });
                setFechamento(saved);
                toast.success('Folha reaberta e lançamentos de fechamento revertidos.');
            }
        }
        catch (err) {
            toast.error(err?.message || 'Erro ao atualizar fechamento.');
        }
        finally {
            setSalvandoFechamento(false);
        }
    };
    const [anoComp, mesComp] = competencia.split('-').map(Number);
    const labelCompetencia = `${MESES_PT[(mesComp || 1) - 1]} / ${anoComp}`;
    const proxCompISO = deslocarCompetencia(competencia, 1);
    const [anoProx, mesProx] = proxCompISO.split('-').map(Number);
    const labelProximaCompetencia = `${MESES_PT[(mesProx || 1) - 1]} / ${anoProx}`;
    return (_jsxs("div", { className: "space-y-5 min-w-0", children: [!hideHeader && (_jsx("div", { className: "flex flex-col md:flex-row md:items-center justify-between gap-3", children: _jsxs("div", { children: [_jsxs("h2", { className: "font-heading text-xl font-bold text-surface-light flex items-center gap-2", children: [_jsx(Clock, { className: "w-6 h-6 text-brand-primary" }), " Folha de Ponto"] }), _jsx("p", { className: "text-xs text-cosmic-light/80", children: "Controle de frequ\u00EAncia, jornadas, di\u00E1rias e fechamento mensal" })] }) })), _jsx("div", { className: "bg-surface-dark/50 p-4 rounded-3xl border border-cosmic-light/15 space-y-3", children: _jsxs("div", { className: "flex flex-col lg:flex-row gap-3 items-stretch lg:items-center justify-between", children: [_jsxs("div", { className: "flex items-center gap-2.5 flex-1 min-w-0", children: [colaboradorSelecionado && (_jsx(Avatar, { src: colaboradorSelecionado.avatar_url, fallback: colaboradorSelecionado.nome, size: "sm" })), _jsxs("select", { value: colaboradorId, onChange: (e) => setColaboradorId(e.target.value), className: "flex-1 min-w-0 max-w-md rounded-xl bg-cosmic-void/70 border border-cosmic-light/20 px-3 py-2 text-xs font-bold text-surface-light focus:outline-none focus:border-brand-primary", children: [colaboradores.length === 0 && _jsx("option", { value: "", children: "Nenhum colaborador dispon\u00EDvel" }), colaboradores.map((c) => (_jsxs("option", { value: c.id, children: [c.nome, c.cargo ? ` — ${c.cargo}` : ''] }, c.id)))] }), colaboradorId && jornadas.length > 0 && (_jsxs("select", { value: vinculoJornada?.jornada_id || '', onChange: (e) => handleVincularJornada(e.target.value), disabled: isFechado, title: "Jornada / Escala do colaborador", className: "hidden sm:block rounded-xl bg-cosmic-void/70 border border-cosmic-light/20 px-3 py-2 text-xs text-cosmic-light focus:outline-none focus:border-brand-primary", children: [_jsx("option", { value: "", children: "Sem jornada vinculada" }), jornadas.map((j) => (_jsx("option", { value: j.id, children: j.nome }, j.id)))] }))] }), _jsxs("div", { className: "flex flex-wrap items-center gap-2 justify-end", children: [_jsxs("div", { className: "flex items-center gap-1 bg-cosmic-void/70 border border-cosmic-light/15 rounded-xl p-1", children: [_jsx("button", { type: "button", onClick: () => setCompetencia((c) => deslocarCompetencia(c, -1)), className: "p-1.5 rounded-lg text-cosmic-light hover:text-white hover:bg-cosmic-light/10 cursor-pointer", title: "M\u00EAs anterior", children: _jsx(ChevronLeft, { className: "w-4 h-4" }) }), _jsxs("span", { className: "px-2.5 text-xs font-bold text-surface-light flex items-center gap-1.5 whitespace-nowrap", children: [_jsx(Calendar, { className: "w-3.5 h-3.5 text-brand-primary" }), labelCompetencia] }), _jsx("button", { type: "button", onClick: () => setCompetencia((c) => deslocarCompetencia(c, 1)), className: "p-1.5 rounded-lg text-cosmic-light hover:text-white hover:bg-cosmic-light/10 cursor-pointer", title: "Pr\u00F3ximo m\u00EAs", children: _jsx(ChevronRight, { className: "w-4 h-4" }) })] }), _jsx(Button, { variant: "outline", size: "sm", icon: _jsx(Settings, { className: "w-4 h-4" }), onClick: () => setJornadaDrawerAberto(true), children: "Jornadas" }), colaboradorSelecionado && (_jsxs(_Fragment, { children: [_jsx(Button, { variant: "outline", size: "sm", disabled: isFechado, icon: _jsx(Banknote, { className: "w-4 h-4 text-amber-400" }), onClick: () => setAdiantamentoModalAberto(true), children: "Adiantamento" }), _jsx(Button, { variant: "secondary", size: "sm", icon: _jsx(Printer, { className: "w-4 h-4" }), onClick: () => setPrintModalAberto(true), children: "Imprimir" }), _jsx(Button, { variant: isFechado ? 'outline' : 'brand', size: "sm", isLoading: salvandoFechamento, icon: isFechado ? _jsx(Unlock, { className: "w-4 h-4" }) : _jsx(Lock, { className: "w-4 h-4" }), onClick: handleToggleFechamento, children: isFechado ? 'Reabrir' : 'Fechar Mês' })] }))] })] }) }), colaboradorSelecionado && (_jsxs("div", { className: clsx('grid grid-cols-2 gap-3', resumo.salarioBase > 0 || totalAdiantamentosMes > 0 ? 'lg:grid-cols-5' : 'lg:grid-cols-4'), children: [_jsxs("div", { className: "p-3.5 rounded-2xl bg-surface-dark/60 border border-cosmic-light/15", children: [_jsxs("span", { className: "text-[10px] uppercase font-bold text-cosmic-light/70", children: ["Trabalhado (", resumo.diasTrabalhados, "d)"] }), _jsx("p", { className: "text-lg font-mono font-extrabold text-surface-light mt-0.5", children: formatarMinutosHHMM(resumo.totalTrabalhadoMin) })] }), _jsxs("div", { className: "p-3.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/25", children: [_jsx("span", { className: "text-[10px] uppercase font-bold text-emerald-300", children: "Saldo / Banco de Horas" }), _jsx("p", { className: clsx('text-lg font-mono font-extrabold mt-0.5', resumo.saldoFinalMin >= 0 ? 'text-emerald-400' : 'text-rose-400'), children: formatarMinutosHHMM(resumo.saldoFinalMin, true) })] }), _jsxs("div", { className: "p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/25", children: [_jsxs("span", { className: "text-[10px] uppercase font-bold text-amber-300 flex items-center gap-1", children: [_jsx(Sun, { className: "w-3 h-3" }), " Di\u00E1rias no M\u00EAs"] }), _jsxs("p", { className: "text-lg font-mono font-extrabold text-amber-300 mt-0.5", children: [resumo.totalDiarias, " d", resumo.valorTotalDiarias > 0 && (_jsxs("span", { className: "text-xs font-semibold ml-1.5 opacity-90", children: ["(R$ ", resumo.valorTotalDiarias.toFixed(2), ")"] }))] })] }), (resumo.salarioBase > 0 || totalAdiantamentosMes > 0) && (_jsxs("div", { className: "p-3.5 rounded-2xl bg-sky-500/10 border border-sky-500/25", children: [_jsxs("span", { className: "text-[10px] uppercase font-bold text-sky-300 flex items-center gap-1", children: [_jsx(Wallet, { className: "w-3 h-3" }), " Saldo a Pagar"] }), _jsxs("p", { className: "text-lg font-mono font-extrabold text-sky-200 mt-0.5", children: ["R$ ", saldoLiquidoPagar.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })] }), _jsxs("p", { className: "text-[10px] text-cosmic-light/70 mt-0.5 truncate", children: ["L\u00EDq. Ponto: R$ ", remuneracaoBrutaMes.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }), totalAdiantamentosMes > 0 && (_jsxs("span", { className: "text-amber-300 font-bold ml-1", children: ["(-R$ ", totalAdiantamentosMes.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }), " vale)"] }))] }), excedenteProximoMes > 0 && (_jsxs("p", { className: "text-[10px] text-amber-400 font-bold mt-0.5 truncate", children: ["Pr\u00F3x. folha: -R$ ", excedenteProximoMes.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })] }))] })), _jsxs("div", { className: "p-3.5 rounded-2xl bg-cosmic-void/60 border border-cosmic-light/15", children: [_jsx("span", { className: "text-[10px] uppercase font-bold text-cosmic-light/70", children: "Status da Compet\u00EAncia" }), _jsx("div", { className: "mt-1 flex items-center gap-1.5", children: isFechado ? (_jsxs("span", { className: "inline-flex items-center gap-1 text-xs font-bold text-emerald-400", children: [_jsx(CheckCircle2, { className: "w-4 h-4" }), " Fechada"] })) : resumo.diasInconsistentes > 0 ? (_jsxs("span", { className: "inline-flex items-center gap-1 text-xs font-bold text-amber-400", children: [_jsx(AlertTriangle, { className: "w-4 h-4" }), " ", resumo.diasInconsistentes, " inconsist\u00EAncia(s)"] })) : (_jsx("span", { className: "text-xs font-bold text-sky-300", children: "Em aberto" })) })] })] })), colaboradorSelecionado && adiantamentos.length > 0 && (_jsxs("div", { className: "bg-surface-dark/50 p-4 rounded-3xl border border-amber-500/20 space-y-3", children: [_jsxs("div", { className: "flex items-center justify-between gap-2", children: [_jsxs("div", { className: "flex items-center gap-2", children: [_jsx(Banknote, { className: "w-4 h-4 text-amber-400" }), _jsxs("h3", { className: "text-xs font-bold uppercase tracking-wider text-surface-light", children: ["Adiantamentos na Compet\u00EAncia (", adiantamentosAtivos.length, ")"] })] }), _jsxs("span", { className: "text-xs font-mono font-extrabold text-amber-300", children: ["Total: R$ ", totalAdiantamentosMes.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })] })] }), _jsx("div", { className: "divide-y divide-cosmic-light/10", children: adiantamentos.map((adt) => {
                            const isCancelado = adt.status === 'cancelado';
                            return (_jsxs("div", { className: clsx('py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs', isCancelado && 'opacity-45 line-through'), children: [_jsxs("div", { className: "flex items-center gap-2.5 min-w-0", children: [_jsx("span", { className: "font-mono text-[11px] text-cosmic-light/80", children: adt.data_adiantamento.split('-').reverse().join('/') }), _jsxs("span", { className: "font-mono font-bold text-amber-300", children: ["R$ ", adt.valor.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })] }), adt.eh_saldo_anterior ? (_jsxs("span", { className: "inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-purple-500/15 text-purple-300 border border-purple-500/30", children: [_jsx(ArrowRightCircle, { className: "w-3 h-3" }), " Saldo m\u00EAs anterior"] })) : (_jsx("span", { className: "px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase bg-cosmic-void/70 text-cosmic-light/80 border border-cosmic-light/15", children: adt.forma_pagamento })), adt.fatura_id && !isCancelado && (_jsxs("span", { className: "inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-500/10 text-emerald-300 border border-emerald-500/25", children: [_jsx(Receipt, { className: "w-3 h-3" }), " Em Despesas"] })), adt.observacao && (_jsx("span", { className: "text-[11px] text-cosmic-light/70 truncate max-w-xs", children: adt.observacao }))] }), _jsxs("div", { className: "flex items-center gap-2", children: [_jsx("span", { className: clsx('px-2 py-0.5 rounded-full text-[10px] font-bold uppercase', adt.status === 'descontado'
                                                    ? 'bg-emerald-500/15 text-emerald-300'
                                                    : adt.status === 'cancelado'
                                                        ? 'bg-rose-500/15 text-rose-300'
                                                        : 'bg-amber-500/15 text-amber-300'), children: adt.status }), !isFechado && !isCancelado && !adt.eh_saldo_anterior && (_jsx("button", { type: "button", disabled: cancelandoAdiantamentoId === adt.id, onClick: () => handleCancelarAdiantamento(adt), title: "Cancelar adiantamento e estornar despesa", className: "p-1.5 rounded-lg text-rose-400 hover:bg-rose-500/15 transition-colors cursor-pointer disabled:opacity-40", children: cancelandoAdiantamentoId === adt.id ? (_jsx(Loader2, { className: "w-3.5 h-3.5 animate-spin" })) : (_jsx(Trash2, { className: "w-3.5 h-3.5" })) }))] })] }, adt.id));
                        }) })] })), colaboradores.length === 0 ? (_jsxs("div", { className: "flex flex-col items-center justify-center py-16 rounded-3xl bg-surface-dark/40 border border-dashed border-cosmic-light/20 text-cosmic-light/70", children: [_jsx(Users, { className: "w-10 h-10 mb-3 opacity-50" }), _jsx("p", { className: "text-sm font-semibold", children: "Nenhum colaborador cadastrado para controle de ponto." })] })) : loading ? (_jsxs("div", { className: "flex items-center justify-center py-16 text-brand-primary gap-2", children: [_jsx(Loader2, { className: "w-6 h-6 animate-spin" }), _jsx("span", { className: "text-xs font-bold text-cosmic-light", children: "Carregando espelho de ponto..." })] })) : (_jsx(EspelhoPontoMensal, { resumo: resumo, bloqueado: isFechado, suportarDiaristas: suportarDiaristas, diasProcessando: diasProcessando, onEditarDia: (dia) => setDataEditando(dia.data), onLancarJustificativa: (data) => setDataJustificativa(data), onLancarDiariaRapida: handleLancarDiariaRapida, onExcluirRegistrosDia: handleExcluirRegistrosDia, onExcluirOcorrencia: handleExcluirOcorrencia })), _jsx(AjustePontoModal, { isOpen: Boolean(diaEditando), onClose: () => setDataEditando(null), dia: diaEditando, colaboradorNome: colaboradorSelecionado?.nome || '', suportarDiaristas: suportarDiaristas, valorDiariaPadrao: vinculoJornada?.valor_diaria ?? vinculoJornada?.jornada?.valor_diaria_padrao ?? null, onAdicionarBatida: handleAdicionarBatida, onRegistrarDiaria: handleRegistrarDiaria, onExcluirRegistro: handleExcluirRegistro }), _jsx(JustificativaModal, { isOpen: Boolean(dataJustificativa), onClose: () => setDataJustificativa(null), dataInicial: dataJustificativa || undefined, colaboradorNome: colaboradorSelecionado?.nome || '', onSalvar: handleSalvarOcorrencia }), _jsx(JornadaConfigDrawer, { isOpen: jornadaDrawerAberto, onClose: () => setJornadaDrawerAberto(false), jornadas: jornadas, onSalvarJornada: async (payload) => {
                    await pontoService.salvarJornada(supabase, payload);
                    toast.success('Jornada salva!');
                    await carregarJornadas();
                }, onExcluirJornada: async (id) => {
                    await pontoService.excluirJornada(supabase, id);
                    toast.success('Jornada excluída.');
                    await carregarJornadas();
                } }), colaboradorSelecionado && (_jsx(AdiantamentoModal, { isOpen: adiantamentoModalAberto, onClose: () => setAdiantamentoModalAberto(false), colaboradorNome: colaboradorSelecionado.nome, competenciaLabel: labelCompetencia, proximaCompetenciaLabel: labelProximaCompetencia, remuneracaoAtualMes: remuneracaoBrutaMes, adiantamentosJaConcedidos: totalAdiantamentosMes, onConfirmar: handleConcederAdiantamento })), colaboradorSelecionado && (_jsx(FolhaPontoPrintModal, { isOpen: printModalAberto, onClose: () => setPrintModalAberto(false), empresaNome: empresaNome, colaborador: colaboradorSelecionado, resumo: resumo }))] }));
};
export default FolhaPontoPage;
//# sourceMappingURL=FolhaPontoPage.js.map