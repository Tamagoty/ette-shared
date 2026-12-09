// src/ponto/components/FolhaPontoPage.tsx
import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import toast from 'react-hot-toast';
import {
  Clock,
  Calendar,
  Settings,
  Printer,
  Lock,
  Unlock,
  Loader2,
  Users,
  Sun,
  AlertTriangle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Wallet,
} from 'lucide-react';
import { clsx } from 'clsx';
import { Button } from '../../ui/Button.js';
import { Avatar } from '../../ui/Avatar.js';
import {
  calcularEspelhoMensal,
  formatarMinutosHHMM,
} from '../engine/pontoEngine.js';
import { pontoService, type PontoSupabaseClient } from '../services/pontoService.js';
import { EspelhoPontoMensal } from './EspelhoPontoMensal.js';
import { AjustePontoModal } from './AjustePontoModal.js';
import { JustificativaModal } from './JustificativaModal.js';
import { JornadaConfigDrawer } from './JornadaConfigDrawer.js';
import { FolhaPontoPrintModal } from './FolhaPontoPrintModal.js';
import type {
  PontoColaboradorJornada,
  PontoColaboradorResumo,
  PontoDiaCalculado,
  PontoFeatureFlags,
  PontoFechamento,
  PontoJornada,
  PontoOcorrencia,
  PontoRegistro,
  PontoTipoBatida,
  PontoTipoDiaria,
  PontoTipoOcorrencia,
} from '../types/index.js';

export interface FolhaPontoPageProps {
  supabase: PontoSupabaseClient;
  colaboradores: PontoColaboradorResumo[];
  empresaNome?: string;
  features?: PontoFeatureFlags;
  hideHeader?: boolean;
}

function competenciaAtualISO(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
}

function deslocarCompetencia(comp: string, deltaMeses: number): string {
  const [ano, mes] = comp.split('-').map(Number);
  const dt = new Date(ano, (mes || 1) - 1 + deltaMeses, 1);
  return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}`;
}

const MESES_PT = [
  'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
  'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro',
];

export const FolhaPontoPage: React.FC<FolhaPontoPageProps> = ({
  supabase,
  colaboradores,
  empresaNome = 'Empresa',
  features = {},
  hideHeader = false,
}) => {
  const suportarDiaristas = features.suportarDiaristas !== false;
  const [competencia, setCompetencia] = useState(competenciaAtualISO);
  const [colaboradorId, setColaboradorId] = useState<string>('');
  const [jornadas, setJornadas] = useState<PontoJornada[]>([]);
  const [vinculoJornada, setVinculoJornada] = useState<PontoColaboradorJornada | null>(null);
  const [registros, setRegistros] = useState<PontoRegistro[]>([]);
  const [ocorrencias, setOcorrencias] = useState<PontoOcorrencia[]>([]);
  const [fechamento, setFechamento] = useState<PontoFechamento | null>(null);
  const [loading, setLoading] = useState(false);

  // Modais / Drawers
  const [dataEditando, setDataEditando] = useState<string | null>(null);
  const [dataJustificativa, setDataJustificativa] = useState<string | null>(null);
  const [jornadaDrawerAberto, setJornadaDrawerAberto] = useState(false);
  const [printModalAberto, setPrintModalAberto] = useState(false);
  const [salvandoFechamento, setSalvandoFechamento] = useState(false);
  const [diasProcessando, setDiasProcessando] = useState<Set<string>>(() => new Set());
  const diasProcessandoRef = useRef<Set<string>>(new Set());

  const iniciarProcessamentoDia = useCallback((data: string): boolean => {
    if (diasProcessandoRef.current.has(data)) return false;
    diasProcessandoRef.current.add(data);
    setDiasProcessando(new Set(diasProcessandoRef.current));
    return true;
  }, []);

  const finalizarProcessamentoDia = useCallback((data: string) => {
    diasProcessandoRef.current.delete(data);
    setDiasProcessando(new Set(diasProcessandoRef.current));
  }, []);

  // Seleciona primeiro colaborador automaticamente
  useEffect(() => {
    if (!colaboradorId && colaboradores.length > 0) {
      setColaboradorId(colaboradores[0].id);
    }
  }, [colaboradores, colaboradorId]);

  const colaboradorSelecionado = useMemo(
    () => colaboradores.find((c) => c.id === colaboradorId) || null,
    [colaboradores, colaboradorId]
  );

  const carregarJornadas = useCallback(async () => {
    try {
      const list = await pontoService.listarJornadas(supabase);
      setJornadas(list);
    } catch (err: any) {
      toast.error(err?.message || 'Erro ao carregar jornadas.');
    }
  }, [supabase]);

  useEffect(() => {
    carregarJornadas();
  }, [carregarJornadas]);

  const carregarDadosColaborador = useCallback(async () => {
    if (!colaboradorId) return;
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
    } catch (err: any) {
      toast.error(err?.message || 'Erro ao carregar espelho de ponto.');
    } finally {
      setLoading(false);
    }
  }, [supabase, colaboradorId, competencia]);

  useEffect(() => {
    carregarDadosColaborador();
  }, [carregarDadosColaborador]);

  const resumo = useMemo(
    () =>
      calcularEspelhoMensal({
        competencia,
        registros,
        ocorrencias,
        jornada: vinculoJornada?.jornada || null,
        valorDiariaColaborador: vinculoJornada?.valor_diaria ?? null,
        salarioBase: colaboradorSelecionado?.salario_base ?? null,
      }),
    [competencia, registros, ocorrencias, vinculoJornada, colaboradorSelecionado]
  );

  const diaEditando = useMemo<PontoDiaCalculado | null>(
    () => (dataEditando ? resumo.dias.find((d) => d.data === dataEditando) || null : null),
    [dataEditando, resumo.dias]
  );

  const isFechado = fechamento?.status === 'fechado' || fechamento?.status === 'assinado';

  const handleAdicionarBatida = async (params: {
    data_referencia: string;
    tipo: PontoTipoBatida;
    horaHHMM: string;
    observacao?: string;
    motivo_ajuste?: string;
  }) => {
    if (!colaboradorId) return;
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

  const handleRegistrarDiaria = async (params: {
    data_referencia: string;
    tipo_diaria: PontoTipoDiaria;
    valor_diaria_aplicado?: number | null;
    observacao?: string;
  }) => {
    if (!colaboradorId) return;
    if (!iniciarProcessamentoDia(params.data_referencia)) return;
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
      toast.success(
        params.tipo_diaria === 'meia_diaria' ? 'Meia-diária registrada!' : 'Diária registrada!'
      );
    } catch (err: any) {
      toast.error(err?.message || 'Erro ao registrar diária.');
    } finally {
      finalizarProcessamentoDia(params.data_referencia);
    }
  };

  const handleLancarDiariaRapida = async (data: string, tipo: 'diaria' | 'meia_diaria') => {
    const baseValor =
      vinculoJornada?.valor_diaria ?? vinculoJornada?.jornada?.valor_diaria_padrao ?? null;
    const valorAplicado =
      baseValor != null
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

  const handleExcluirRegistro = async (id: string) => {
    await pontoService.excluirRegistro(supabase, id);
    setRegistros((prev) => prev.filter((r) => r.id !== id));
    toast.success('Registro removido.');
  };

  const handleExcluirRegistrosDia = async (data: string) => {
    if (!colaboradorId) return;
    if (!iniciarProcessamentoDia(data)) return;
    try {
      await pontoService.excluirRegistrosDia(supabase, colaboradorId, data);
      setRegistros((prev) => prev.filter((r) => r.data_referencia !== data));
      toast.success('Marcação do dia removida.');
    } catch (err: any) {
      toast.error(err?.message || 'Erro ao remover marcação do dia.');
    } finally {
      finalizarProcessamentoDia(data);
    }
  };

  const handleSalvarOcorrencia = async (params: {
    data_inicio: string;
    data_fim: string;
    tipo: PontoTipoOcorrencia;
    abona_horas: boolean;
    observacao?: string;
    geral?: boolean;
  }) => {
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

  const handleExcluirOcorrencia = async (id: string) => {
    await pontoService.excluirOcorrencia(supabase, id);
    setOcorrencias((prev) => prev.filter((o) => o.id !== id));
    toast.success('Ocorrência removida.');
  };

  const handleVincularJornada = async (jornadaId: string) => {
    if (!colaboradorId || !jornadaId) return;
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
    if (!colaboradorId) return;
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
    } catch (err: any) {
      toast.error(err?.message || 'Erro ao atualizar fechamento.');
    } finally {
      setSalvandoFechamento(false);
    }
  };

  const [anoComp, mesComp] = competencia.split('-').map(Number);
  const labelCompetencia = `${MESES_PT[(mesComp || 1) - 1]} / ${anoComp}`;

  return (
    <div className="space-y-5 min-w-0">
      {!hideHeader && (
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div>
            <h2 className="font-heading text-xl font-bold text-surface-light flex items-center gap-2">
              <Clock className="w-6 h-6 text-brand-primary" /> Folha de Ponto
            </h2>
            <p className="text-xs text-cosmic-light/80">
              Controle de frequência, jornadas, diárias e fechamento mensal
            </p>
          </div>
        </div>
      )}

      {/* Barra de controles */}
      <div className="bg-surface-dark/50 p-4 rounded-3xl border border-cosmic-light/15 space-y-3">
        <div className="flex flex-col lg:flex-row gap-3 items-stretch lg:items-center justify-between">
          {/* Seletor de Colaborador */}
          <div className="flex items-center gap-2.5 flex-1 min-w-0">
            {colaboradorSelecionado && (
              <Avatar
                src={colaboradorSelecionado.avatar_url}
                fallback={colaboradorSelecionado.nome}
                size="sm"
              />
            )}
            <select
              value={colaboradorId}
              onChange={(e) => setColaboradorId(e.target.value)}
              className="flex-1 min-w-0 max-w-md rounded-xl bg-cosmic-void/70 border border-cosmic-light/20 px-3 py-2 text-xs font-bold text-surface-light focus:outline-none focus:border-brand-primary"
            >
              {colaboradores.length === 0 && <option value="">Nenhum colaborador disponível</option>}
              {colaboradores.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.nome}
                  {c.cargo ? ` — ${c.cargo}` : ''}
                </option>
              ))}
            </select>

            {/* Seletor de Jornada do Colaborador */}
            {colaboradorId && jornadas.length > 0 && (
              <select
                value={vinculoJornada?.jornada_id || ''}
                onChange={(e) => handleVincularJornada(e.target.value)}
                disabled={isFechado}
                title="Jornada / Escala do colaborador"
                className="hidden sm:block rounded-xl bg-cosmic-void/70 border border-cosmic-light/20 px-3 py-2 text-xs text-cosmic-light focus:outline-none focus:border-brand-primary"
              >
                <option value="">Sem jornada vinculada</option>
                {jornadas.map((j) => (
                  <option key={j.id} value={j.id}>
                    {j.nome}
                  </option>
                ))}
              </select>
            )}
          </div>

          {/* Seletor de Competência + Ações */}
          <div className="flex flex-wrap items-center gap-2 justify-end">
            <div className="flex items-center gap-1 bg-cosmic-void/70 border border-cosmic-light/15 rounded-xl p-1">
              <button
                type="button"
                onClick={() => setCompetencia((c) => deslocarCompetencia(c, -1))}
                className="p-1.5 rounded-lg text-cosmic-light hover:text-white hover:bg-cosmic-light/10 cursor-pointer"
                title="Mês anterior"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="px-2.5 text-xs font-bold text-surface-light flex items-center gap-1.5 whitespace-nowrap">
                <Calendar className="w-3.5 h-3.5 text-brand-primary" />
                {labelCompetencia}
              </span>
              <button
                type="button"
                onClick={() => setCompetencia((c) => deslocarCompetencia(c, 1))}
                className="p-1.5 rounded-lg text-cosmic-light hover:text-white hover:bg-cosmic-light/10 cursor-pointer"
                title="Próximo mês"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            <Button
              variant="outline"
              size="sm"
              icon={<Settings className="w-4 h-4" />}
              onClick={() => setJornadaDrawerAberto(true)}
            >
              Jornadas
            </Button>

            {colaboradorSelecionado && (
              <>
                <Button
                  variant="secondary"
                  size="sm"
                  icon={<Printer className="w-4 h-4" />}
                  onClick={() => setPrintModalAberto(true)}
                >
                  Imprimir
                </Button>
                <Button
                  variant={isFechado ? 'outline' : 'brand'}
                  size="sm"
                  isLoading={salvandoFechamento}
                  icon={isFechado ? <Unlock className="w-4 h-4" /> : <Lock className="w-4 h-4" />}
                  onClick={handleToggleFechamento}
                >
                  {isFechado ? 'Reabrir' : 'Fechar Mês'}
                </Button>
              </>
            )}
          </div>
        </div>
      </div>

      {/* KPIs do Mês */}
      {colaboradorSelecionado && (
        <div
          className={clsx(
            'grid grid-cols-2 gap-3',
            resumo.salarioBase > 0 ? 'lg:grid-cols-5' : 'lg:grid-cols-4'
          )}
        >
          <div className="p-3.5 rounded-2xl bg-surface-dark/60 border border-cosmic-light/15">
            <span className="text-[10px] uppercase font-bold text-cosmic-light/70">
              Trabalhado ({resumo.diasTrabalhados}d)
            </span>
            <p className="text-lg font-mono font-extrabold text-surface-light mt-0.5">
              {formatarMinutosHHMM(resumo.totalTrabalhadoMin)}
            </p>
          </div>
          <div className="p-3.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/25">
            <span className="text-[10px] uppercase font-bold text-emerald-300">
              Saldo / Banco de Horas
            </span>
            <p
              className={clsx(
                'text-lg font-mono font-extrabold mt-0.5',
                resumo.saldoFinalMin >= 0 ? 'text-emerald-400' : 'text-rose-400'
              )}
            >
              {formatarMinutosHHMM(resumo.saldoFinalMin, true)}
            </p>
          </div>
          <div className="p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/25">
            <span className="text-[10px] uppercase font-bold text-amber-300 flex items-center gap-1">
              <Sun className="w-3 h-3" /> Diárias no Mês
            </span>
            <p className="text-lg font-mono font-extrabold text-amber-300 mt-0.5">
              {resumo.totalDiarias} d
              {resumo.valorTotalDiarias > 0 && (
                <span className="text-xs font-semibold ml-1.5 opacity-90">
                  (R$ {resumo.valorTotalDiarias.toFixed(2)})
                </span>
              )}
            </p>
          </div>
          {resumo.salarioBase > 0 && (
            <div className="p-3.5 rounded-2xl bg-sky-500/10 border border-sky-500/25">
              <span className="text-[10px] uppercase font-bold text-sky-300 flex items-center gap-1">
                <Wallet className="w-3 h-3" /> Remunerado
              </span>
              <p className="text-lg font-mono font-extrabold text-sky-200 mt-0.5">
                R$ {resumo.valorRemunerado.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </p>
              <p className="text-[10px] text-cosmic-light/70 mt-0.5 truncate">
                Base: R$ {resumo.salarioBase.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                {resumo.descontoFaltas > 0 && (
                  <span className="text-rose-400 font-bold ml-1">
                    (-R$ {resumo.descontoFaltas.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })})
                  </span>
                )}
              </p>
            </div>
          )}
          <div className="p-3.5 rounded-2xl bg-cosmic-void/60 border border-cosmic-light/15">
            <span className="text-[10px] uppercase font-bold text-cosmic-light/70">
              Status da Competência
            </span>
            <div className="mt-1 flex items-center gap-1.5">
              {isFechado ? (
                <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-400">
                  <CheckCircle2 className="w-4 h-4" /> Fechada
                </span>
              ) : resumo.diasInconsistentes > 0 ? (
                <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-400">
                  <AlertTriangle className="w-4 h-4" /> {resumo.diasInconsistentes} inconsistência(s)
                </span>
              ) : (
                <span className="text-xs font-bold text-sky-300">Em aberto</span>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Conteúdo Principal */}
      {colaboradores.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 rounded-3xl bg-surface-dark/40 border border-dashed border-cosmic-light/20 text-cosmic-light/70">
          <Users className="w-10 h-10 mb-3 opacity-50" />
          <p className="text-sm font-semibold">Nenhum colaborador cadastrado para controle de ponto.</p>
        </div>
      ) : loading ? (
        <div className="flex items-center justify-center py-16 text-brand-primary gap-2">
          <Loader2 className="w-6 h-6 animate-spin" />
          <span className="text-xs font-bold text-cosmic-light">Carregando espelho de ponto...</span>
        </div>
      ) : (
        <EspelhoPontoMensal
          resumo={resumo}
          bloqueado={isFechado}
          suportarDiaristas={suportarDiaristas}
          diasProcessando={diasProcessando}
          onEditarDia={(dia) => setDataEditando(dia.data)}
          onLancarJustificativa={(data) => setDataJustificativa(data)}
          onLancarDiariaRapida={handleLancarDiariaRapida}
          onExcluirRegistrosDia={handleExcluirRegistrosDia}
          onExcluirOcorrencia={handleExcluirOcorrencia}
        />
      )}

      {/* Modais e Drawers */}
      <AjustePontoModal
        isOpen={Boolean(diaEditando)}
        onClose={() => setDataEditando(null)}
        dia={diaEditando}
        colaboradorNome={colaboradorSelecionado?.nome || ''}
        suportarDiaristas={suportarDiaristas}
        valorDiariaPadrao={
          vinculoJornada?.valor_diaria ?? vinculoJornada?.jornada?.valor_diaria_padrao ?? null
        }
        onAdicionarBatida={handleAdicionarBatida}
        onRegistrarDiaria={handleRegistrarDiaria}
        onExcluirRegistro={handleExcluirRegistro}
      />

      <JustificativaModal
        isOpen={Boolean(dataJustificativa)}
        onClose={() => setDataJustificativa(null)}
        dataInicial={dataJustificativa || undefined}
        colaboradorNome={colaboradorSelecionado?.nome || ''}
        onSalvar={handleSalvarOcorrencia}
      />

      <JornadaConfigDrawer
        isOpen={jornadaDrawerAberto}
        onClose={() => setJornadaDrawerAberto(false)}
        jornadas={jornadas}
        onSalvarJornada={async (payload) => {
          await pontoService.salvarJornada(supabase, payload);
          toast.success('Jornada salva!');
          await carregarJornadas();
        }}
        onExcluirJornada={async (id) => {
          await pontoService.excluirJornada(supabase, id);
          toast.success('Jornada excluída.');
          await carregarJornadas();
        }}
      />

      {colaboradorSelecionado && (
        <FolhaPontoPrintModal
          isOpen={printModalAberto}
          onClose={() => setPrintModalAberto(false)}
          empresaNome={empresaNome}
          colaborador={colaboradorSelecionado}
          resumo={resumo}
        />
      )}
    </div>
  );
};

export default FolhaPontoPage;
