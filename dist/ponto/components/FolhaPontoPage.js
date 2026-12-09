import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
// src/ponto/components/FolhaPontoPage.tsx
import { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import toast from 'react-hot-toast';
import { Clock, Calendar, Settings, Printer, Lock, Unlock, Loader2, Users, Sun, AlertTriangle, CheckCircle2, ChevronLeft, ChevronRight, Wallet, } from 'lucide-react';
import { clsx } from 'clsx';
import { Button } from '../../ui/Button.js';
import { Avatar } from '../../ui/Avatar.js';
import { calcularEspelhoMensal, formatarMinutosHHMM, } from '../engine/pontoEngine.js';
import { pontoService } from '../services/pontoService.js';
import { EspelhoPontoMensal } from './EspelhoPontoMensal.js';
import { AjustePontoModal } from './AjustePontoModal.js';
import { JustificativaModal } from './JustificativaModal.js';
import { JornadaConfigDrawer } from './JornadaConfigDrawer.js';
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
export const FolhaPontoPage = ({ supabase, colaboradores, empresaNome = 'Empresa', features = {}, hideHeader = false, }) => {
    const suportarDiaristas = features.suportarDiaristas !== false;
    const [competencia, setCompetencia] = useState(competenciaAtualISO);
    const [colaboradorId, setColaboradorId] = useState('');
    const [jornadas, setJornadas] = useState([]);
    const [vinculoJornada, setVinculoJornada] = useState(null);
    const [registros, setRegistros] = useState([]);
    const [ocorrencias, setOcorrencias] = useState([]);
    const [fechamento, setFechamento] = useState(null);
    const [loading, setLoading] = useState(false);
    // Modais / Drawers
    const [dataEditando, setDataEditando] = useState(null);
    const [dataJustificativa, setDataJustificativa] = useState(null);
    const [jornadaDrawerAberto, setJornadaDrawerAberto] = useState(false);
    const [printModalAberto, setPrintModalAberto] = useState(false);
    const [salvandoFechamento, setSalvandoFechamento] = useState(false);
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
            const [vinc, regs, ocs, fech] = await Promise.all([
                pontoService.obterJornadaColaborador(supabase, colaboradorId),
                pontoService.listarRegistrosCompetencia(supabase, colaboradorId, competencia),
                pontoService.listarOcorrenciasCompetencia(supabase, colaboradorId, competencia),
                pontoService.obterFechamento(supabase, colaboradorId, competencia),
            ]);
            setVinculoJornada(vinc);
            setRegistros(regs);
            setOcorrencias(ocs);
            setFechamento(fech);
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
        if (!colaboradorId)
            return;
        setSalvandoFechamento(true);
        try {
            const novoStatus = isFechado ? 'aberto' : 'fechado';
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
                status: novoStatus,
            });
            setFechamento(saved);
            toast.success(novoStatus === 'fechado' ? 'Folha de ponto fechada!' : 'Folha reaberta.');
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
    return (_jsxs("div", { className: "space-y-5 min-w-0", children: [!hideHeader && (_jsx("div", { className: "flex flex-col md:flex-row md:items-center justify-between gap-3", children: _jsxs("div", { children: [_jsxs("h2", { className: "font-heading text-xl font-bold text-surface-light flex items-center gap-2", children: [_jsx(Clock, { className: "w-6 h-6 text-brand-primary" }), " Folha de Ponto"] }), _jsx("p", { className: "text-xs text-cosmic-light/80", children: "Controle de frequ\u00EAncia, jornadas, di\u00E1rias e fechamento mensal" })] }) })), _jsx("div", { className: "bg-surface-dark/50 p-4 rounded-3xl border border-cosmic-light/15 space-y-3", children: _jsxs("div", { className: "flex flex-col lg:flex-row gap-3 items-stretch lg:items-center justify-between", children: [_jsxs("div", { className: "flex items-center gap-2.5 flex-1 min-w-0", children: [colaboradorSelecionado && (_jsx(Avatar, { src: colaboradorSelecionado.avatar_url, fallback: colaboradorSelecionado.nome, size: "sm" })), _jsxs("select", { value: colaboradorId, onChange: (e) => setColaboradorId(e.target.value), className: "flex-1 min-w-0 max-w-md rounded-xl bg-cosmic-void/70 border border-cosmic-light/20 px-3 py-2 text-xs font-bold text-surface-light focus:outline-none focus:border-brand-primary", children: [colaboradores.length === 0 && _jsx("option", { value: "", children: "Nenhum colaborador dispon\u00EDvel" }), colaboradores.map((c) => (_jsxs("option", { value: c.id, children: [c.nome, c.cargo ? ` — ${c.cargo}` : ''] }, c.id)))] }), colaboradorId && jornadas.length > 0 && (_jsxs("select", { value: vinculoJornada?.jornada_id || '', onChange: (e) => handleVincularJornada(e.target.value), disabled: isFechado, title: "Jornada / Escala do colaborador", className: "hidden sm:block rounded-xl bg-cosmic-void/70 border border-cosmic-light/20 px-3 py-2 text-xs text-cosmic-light focus:outline-none focus:border-brand-primary", children: [_jsx("option", { value: "", children: "Sem jornada vinculada" }), jornadas.map((j) => (_jsx("option", { value: j.id, children: j.nome }, j.id)))] }))] }), _jsxs("div", { className: "flex flex-wrap items-center gap-2 justify-end", children: [_jsxs("div", { className: "flex items-center gap-1 bg-cosmic-void/70 border border-cosmic-light/15 rounded-xl p-1", children: [_jsx("button", { type: "button", onClick: () => setCompetencia((c) => deslocarCompetencia(c, -1)), className: "p-1.5 rounded-lg text-cosmic-light hover:text-white hover:bg-cosmic-light/10 cursor-pointer", title: "M\u00EAs anterior", children: _jsx(ChevronLeft, { className: "w-4 h-4" }) }), _jsxs("span", { className: "px-2.5 text-xs font-bold text-surface-light flex items-center gap-1.5 whitespace-nowrap", children: [_jsx(Calendar, { className: "w-3.5 h-3.5 text-brand-primary" }), labelCompetencia] }), _jsx("button", { type: "button", onClick: () => setCompetencia((c) => deslocarCompetencia(c, 1)), className: "p-1.5 rounded-lg text-cosmic-light hover:text-white hover:bg-cosmic-light/10 cursor-pointer", title: "Pr\u00F3ximo m\u00EAs", children: _jsx(ChevronRight, { className: "w-4 h-4" }) })] }), _jsx(Button, { variant: "outline", size: "sm", icon: _jsx(Settings, { className: "w-4 h-4" }), onClick: () => setJornadaDrawerAberto(true), children: "Jornadas" }), colaboradorSelecionado && (_jsxs(_Fragment, { children: [_jsx(Button, { variant: "secondary", size: "sm", icon: _jsx(Printer, { className: "w-4 h-4" }), onClick: () => setPrintModalAberto(true), children: "Imprimir" }), _jsx(Button, { variant: isFechado ? 'outline' : 'brand', size: "sm", isLoading: salvandoFechamento, icon: isFechado ? _jsx(Unlock, { className: "w-4 h-4" }) : _jsx(Lock, { className: "w-4 h-4" }), onClick: handleToggleFechamento, children: isFechado ? 'Reabrir' : 'Fechar Mês' })] }))] })] }) }), colaboradorSelecionado && (_jsxs("div", { className: clsx('grid grid-cols-2 gap-3', resumo.salarioBase > 0 ? 'lg:grid-cols-5' : 'lg:grid-cols-4'), children: [_jsxs("div", { className: "p-3.5 rounded-2xl bg-surface-dark/60 border border-cosmic-light/15", children: [_jsxs("span", { className: "text-[10px] uppercase font-bold text-cosmic-light/70", children: ["Trabalhado (", resumo.diasTrabalhados, "d)"] }), _jsx("p", { className: "text-lg font-mono font-extrabold text-surface-light mt-0.5", children: formatarMinutosHHMM(resumo.totalTrabalhadoMin) })] }), _jsxs("div", { className: "p-3.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/25", children: [_jsx("span", { className: "text-[10px] uppercase font-bold text-emerald-300", children: "Saldo / Banco de Horas" }), _jsx("p", { className: clsx('text-lg font-mono font-extrabold mt-0.5', resumo.saldoFinalMin >= 0 ? 'text-emerald-400' : 'text-rose-400'), children: formatarMinutosHHMM(resumo.saldoFinalMin, true) })] }), _jsxs("div", { className: "p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/25", children: [_jsxs("span", { className: "text-[10px] uppercase font-bold text-amber-300 flex items-center gap-1", children: [_jsx(Sun, { className: "w-3 h-3" }), " Di\u00E1rias no M\u00EAs"] }), _jsxs("p", { className: "text-lg font-mono font-extrabold text-amber-300 mt-0.5", children: [resumo.totalDiarias, " d", resumo.valorTotalDiarias > 0 && (_jsxs("span", { className: "text-xs font-semibold ml-1.5 opacity-90", children: ["(R$ ", resumo.valorTotalDiarias.toFixed(2), ")"] }))] })] }), resumo.salarioBase > 0 && (_jsxs("div", { className: "p-3.5 rounded-2xl bg-sky-500/10 border border-sky-500/25", children: [_jsxs("span", { className: "text-[10px] uppercase font-bold text-sky-300 flex items-center gap-1", children: [_jsx(Wallet, { className: "w-3 h-3" }), " Remunerado"] }), _jsxs("p", { className: "text-lg font-mono font-extrabold text-sky-200 mt-0.5", children: ["R$ ", resumo.valorRemunerado.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })] }), _jsxs("p", { className: "text-[10px] text-cosmic-light/70 mt-0.5 truncate", children: ["Base: R$ ", resumo.salarioBase.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }), resumo.descontoFaltas > 0 && (_jsxs("span", { className: "text-rose-400 font-bold ml-1", children: ["(-R$ ", resumo.descontoFaltas.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }), ")"] }))] })] })), _jsxs("div", { className: "p-3.5 rounded-2xl bg-cosmic-void/60 border border-cosmic-light/15", children: [_jsx("span", { className: "text-[10px] uppercase font-bold text-cosmic-light/70", children: "Status da Compet\u00EAncia" }), _jsx("div", { className: "mt-1 flex items-center gap-1.5", children: isFechado ? (_jsxs("span", { className: "inline-flex items-center gap-1 text-xs font-bold text-emerald-400", children: [_jsx(CheckCircle2, { className: "w-4 h-4" }), " Fechada"] })) : resumo.diasInconsistentes > 0 ? (_jsxs("span", { className: "inline-flex items-center gap-1 text-xs font-bold text-amber-400", children: [_jsx(AlertTriangle, { className: "w-4 h-4" }), " ", resumo.diasInconsistentes, " inconsist\u00EAncia(s)"] })) : (_jsx("span", { className: "text-xs font-bold text-sky-300", children: "Em aberto" })) })] })] })), colaboradores.length === 0 ? (_jsxs("div", { className: "flex flex-col items-center justify-center py-16 rounded-3xl bg-surface-dark/40 border border-dashed border-cosmic-light/20 text-cosmic-light/70", children: [_jsx(Users, { className: "w-10 h-10 mb-3 opacity-50" }), _jsx("p", { className: "text-sm font-semibold", children: "Nenhum colaborador cadastrado para controle de ponto." })] })) : loading ? (_jsxs("div", { className: "flex items-center justify-center py-16 text-brand-primary gap-2", children: [_jsx(Loader2, { className: "w-6 h-6 animate-spin" }), _jsx("span", { className: "text-xs font-bold text-cosmic-light", children: "Carregando espelho de ponto..." })] })) : (_jsx(EspelhoPontoMensal, { resumo: resumo, bloqueado: isFechado, suportarDiaristas: suportarDiaristas, diasProcessando: diasProcessando, onEditarDia: (dia) => setDataEditando(dia.data), onLancarJustificativa: (data) => setDataJustificativa(data), onLancarDiariaRapida: handleLancarDiariaRapida, onExcluirRegistrosDia: handleExcluirRegistrosDia, onExcluirOcorrencia: handleExcluirOcorrencia })), _jsx(AjustePontoModal, { isOpen: Boolean(diaEditando), onClose: () => setDataEditando(null), dia: diaEditando, colaboradorNome: colaboradorSelecionado?.nome || '', suportarDiaristas: suportarDiaristas, valorDiariaPadrao: vinculoJornada?.valor_diaria ?? vinculoJornada?.jornada?.valor_diaria_padrao ?? null, onAdicionarBatida: handleAdicionarBatida, onRegistrarDiaria: handleRegistrarDiaria, onExcluirRegistro: handleExcluirRegistro }), _jsx(JustificativaModal, { isOpen: Boolean(dataJustificativa), onClose: () => setDataJustificativa(null), dataInicial: dataJustificativa || undefined, colaboradorNome: colaboradorSelecionado?.nome || '', onSalvar: handleSalvarOcorrencia }), _jsx(JornadaConfigDrawer, { isOpen: jornadaDrawerAberto, onClose: () => setJornadaDrawerAberto(false), jornadas: jornadas, onSalvarJornada: async (payload) => {
                    await pontoService.salvarJornada(supabase, payload);
                    toast.success('Jornada salva!');
                    await carregarJornadas();
                }, onExcluirJornada: async (id) => {
                    await pontoService.excluirJornada(supabase, id);
                    toast.success('Jornada excluída.');
                    await carregarJornadas();
                } }), colaboradorSelecionado && (_jsx(FolhaPontoPrintModal, { isOpen: printModalAberto, onClose: () => setPrintModalAberto(false), empresaNome: empresaNome, colaborador: colaboradorSelecionado, resumo: resumo }))] }));
};
export default FolhaPontoPage;
//# sourceMappingURL=FolhaPontoPage.js.map