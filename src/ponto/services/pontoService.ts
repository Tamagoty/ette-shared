// src/ponto/services/pontoService.ts
import type {
  PontoAdiantamento,
  PontoColaboradorJornada,
  PontoFechamento,
  PontoJornada,
  PontoOcorrencia,
  PontoOrigemRegistro,
  PontoRegistro,
  PontoStatusAdiantamento,
  PontoTipoBatida,
  PontoTipoDiaria,
  PontoTipoOcorrencia,
} from '../types/index.js';

/** Interface mínima compatível com @supabase/supabase-js sem acoplar versão */
export interface PontoSupabaseClient {
  from: (table: string) => any;
  auth?: {
    getUser?: () => Promise<{ data?: { user?: { id?: string } | null } }>;
  };
}

export const pontoService = {
  // ---------------- JORNADAS ----------------
  async listarJornadas(supabase: PontoSupabaseClient): Promise<PontoJornada[]> {
    const { data, error } = await supabase
      .from('ponto_jornadas')
      .select('*')
      .order('nome', { ascending: true });
    if (error) throw error;
    return (data || []) as PontoJornada[];
  },

  async salvarJornada(
    supabase: PontoSupabaseClient,
    payload: Partial<PontoJornada>
  ): Promise<PontoJornada> {
    const record = {
      nome: payload.nome,
      descricao: payload.descricao ?? null,
      modalidade: payload.modalidade || 'horista_mensalista',
      carga_diaria_minutos: payload.carga_diaria_minutos ?? 480,
      tolerancia_minutos: payload.tolerancia_minutos ?? 10,
      dias_semana: payload.dias_semana ?? [],
      banco_horas_ativo: payload.banco_horas_ativo ?? true,
      valor_diaria_padrao: payload.valor_diaria_padrao ?? null,
      ativo: payload.ativo ?? true,
      updated_at: new Date().toISOString(),
    };

    if (payload.id) {
      const { data, error } = await supabase
        .from('ponto_jornadas')
        .update(record)
        .eq('id', payload.id)
        .select('*')
        .single();
      if (error) throw error;
      return data as PontoJornada;
    }

    const { data, error } = await supabase
      .from('ponto_jornadas')
      .insert(record)
      .select('*')
      .single();
    if (error) throw error;
    return data as PontoJornada;
  },

  async excluirJornada(supabase: PontoSupabaseClient, id: string): Promise<void> {
    const { error } = await supabase.from('ponto_jornadas').delete().eq('id', id);
    if (error) throw error;
  },

  // ---------------- VÍNCULO COLABORADOR <-> JORNADA ----------------
  async obterJornadaColaborador(
    supabase: PontoSupabaseClient,
    pessoaId: string
  ): Promise<PontoColaboradorJornada | null> {
    const { data, error } = await supabase
      .from('ponto_colaborador_jornada')
      .select('*, jornada:ponto_jornadas(*)')
      .eq('pessoa_id', pessoaId)
      .eq('ativo', true)
      .order('data_inicio', { ascending: false })
      .limit(1)
      .maybeSingle();
    if (error) throw error;
    return (data as PontoColaboradorJornada) || null;
  },

  async vincularJornadaColaborador(
    supabase: PontoSupabaseClient,
    params: {
      pessoa_id: string;
      jornada_id: string;
      valor_hora?: number | null;
      valor_diaria?: number | null;
      data_inicio?: string;
    }
  ): Promise<PontoColaboradorJornada> {
    // Desativa vínculo anterior ativo
    await supabase
      .from('ponto_colaborador_jornada')
      .update({ ativo: false, updated_at: new Date().toISOString() })
      .eq('pessoa_id', params.pessoa_id)
      .eq('ativo', true);

    const { data, error } = await supabase
      .from('ponto_colaborador_jornada')
      .insert({
        pessoa_id: params.pessoa_id,
        jornada_id: params.jornada_id,
        data_inicio: params.data_inicio || new Date().toISOString().slice(0, 10),
        valor_hora: params.valor_hora ?? null,
        valor_diaria: params.valor_diaria ?? null,
        ativo: true,
      })
      .select('*, jornada:ponto_jornadas(*)')
      .single();
    if (error) throw error;
    return data as PontoColaboradorJornada;
  },

  // ---------------- REGISTROS DE PONTO ----------------
  async listarRegistrosCompetencia(
    supabase: PontoSupabaseClient,
    pessoaId: string,
    competencia: string // YYYY-MM
  ): Promise<PontoRegistro[]> {
    const [ano, mes] = competencia.split('-').map(Number);
    const ultimoDia = new Date(ano, mes, 0).getDate();
    const inicio = `${competencia}-01`;
    const fim = `${competencia}-${String(ultimoDia).padStart(2, '0')}`;

    const { data, error } = await supabase
      .from('ponto_registros')
      .select('*')
      .eq('pessoa_id', pessoaId)
      .gte('data_referencia', inicio)
      .lte('data_referencia', fim)
      .order('data_referencia', { ascending: true })
      .order('horario', { ascending: true });
    if (error) throw error;
    return (data || []) as PontoRegistro[];
  },

  async registrarBatida(
    supabase: PontoSupabaseClient,
    params: {
      pessoa_id: string;
      data_referencia: string;
      tipo: PontoTipoBatida;
      horario: string; // ISO
      origem?: PontoOrigemRegistro;
      tipo_diaria?: PontoTipoDiaria | null;
      valor_diaria_aplicado?: number | null;
      latitude?: number | null;
      longitude?: number | null;
      foto_url?: string | null;
      observacao?: string | null;
      motivo_ajuste?: string | null;
    }
  ): Promise<PontoRegistro> {
    let userId: string | null = null;
    try {
      const res = await supabase.auth?.getUser?.();
      userId = res?.data?.user?.id ?? null;
    } catch {
      userId = null;
    }

    const { data, error } = await supabase
      .from('ponto_registros')
      .insert({
        pessoa_id: params.pessoa_id,
        data_referencia: params.data_referencia,
        tipo: params.tipo,
        horario: params.horario,
        origem: params.origem || 'gestor',
        tipo_diaria: params.tipo_diaria ?? null,
        valor_diaria_aplicado: params.valor_diaria_aplicado ?? null,
        latitude: params.latitude ?? null,
        longitude: params.longitude ?? null,
        foto_url: params.foto_url ?? null,
        observacao: params.observacao ?? null,
        motivo_ajuste: params.motivo_ajuste ?? null,
        ajustado_por: userId,
      })
      .select('*')
      .single();
    if (error) throw error;
    return data as PontoRegistro;
  },

  async registrarDiaria(
    supabase: PontoSupabaseClient,
    params: {
      pessoa_id: string;
      data_referencia: string;
      tipo_diaria: PontoTipoDiaria;
      valor_diaria_aplicado?: number | null;
      observacao?: string | null;
      latitude?: number | null;
      longitude?: number | null;
      foto_url?: string | null;
    }
  ): Promise<PontoRegistro> {
    // Remove marcações anteriores do mesmo dia para evitar duplicidade de diária
    await supabase
      .from('ponto_registros')
      .delete()
      .eq('pessoa_id', params.pessoa_id)
      .eq('data_referencia', params.data_referencia);

    return this.registrarBatida(supabase, {
      pessoa_id: params.pessoa_id,
      data_referencia: params.data_referencia,
      tipo: 'entrada',
      horario: `${params.data_referencia}T08:00:00`,
      origem: 'gestor',
      tipo_diaria: params.tipo_diaria,
      valor_diaria_aplicado: params.valor_diaria_aplicado ?? null,
      observacao: params.observacao ?? null,
      latitude: params.latitude ?? null,
      longitude: params.longitude ?? null,
      foto_url: params.foto_url ?? null,
    });
  },

  async excluirRegistro(supabase: PontoSupabaseClient, id: string): Promise<void> {
    const { error } = await supabase.from('ponto_registros').delete().eq('id', id);
    if (error) throw error;
  },

  async excluirRegistrosDia(
    supabase: PontoSupabaseClient,
    pessoaId: string,
    dataReferencia: string
  ): Promise<void> {
    const { error } = await supabase
      .from('ponto_registros')
      .delete()
      .eq('pessoa_id', pessoaId)
      .eq('data_referencia', dataReferencia);
    if (error) throw error;
  },

  // ---------------- OCORRÊNCIAS ----------------
  async listarOcorrenciasCompetencia(
    supabase: PontoSupabaseClient,
    pessoaId: string,
    competencia: string
  ): Promise<PontoOcorrencia[]> {
    const [ano, mes] = competencia.split('-').map(Number);
    const ultimoDia = new Date(ano, mes, 0).getDate();
    const inicio = `${competencia}-01`;
    const fim = `${competencia}-${String(ultimoDia).padStart(2, '0')}`;

    const { data, error } = await supabase
      .from('ponto_ocorrencias')
      .select('*')
      .or(`pessoa_id.eq.${pessoaId},pessoa_id.is.null`)
      .lte('data_inicio', fim)
      .gte('data_fim', inicio)
      .order('data_inicio', { ascending: true });
    if (error) throw error;
    return (data || []) as PontoOcorrencia[];
  },

  async salvarOcorrencia(
    supabase: PontoSupabaseClient,
    params: {
      pessoa_id?: string | null;
      data_inicio: string;
      data_fim: string;
      tipo: PontoTipoOcorrencia;
      abona_horas?: boolean;
      anexo_url?: string | null;
      observacao?: string | null;
    }
  ): Promise<PontoOcorrencia> {
    let userId: string | null = null;
    try {
      const res = await supabase.auth?.getUser?.();
      userId = res?.data?.user?.id ?? null;
    } catch {
      userId = null;
    }

    const { data, error } = await supabase
      .from('ponto_ocorrencias')
      .insert({
        pessoa_id: params.pessoa_id ?? null,
        data_inicio: params.data_inicio,
        data_fim: params.data_fim,
        tipo: params.tipo,
        abona_horas: params.abona_horas ?? params.tipo !== 'falta_injustificada',
        anexo_url: params.anexo_url ?? null,
        observacao: params.observacao ?? null,
        aprovado_por: userId,
      })
      .select('*')
      .single();
    if (error) throw error;
    return data as PontoOcorrencia;
  },

  async excluirOcorrencia(supabase: PontoSupabaseClient, id: string): Promise<void> {
    const { error } = await supabase.from('ponto_ocorrencias').delete().eq('id', id);
    if (error) throw error;
  },

  // ---------------- FECHAMENTOS ----------------
  async obterFechamento(
    supabase: PontoSupabaseClient,
    pessoaId: string,
    competencia: string
  ): Promise<PontoFechamento | null> {
    const { data, error } = await supabase
      .from('ponto_fechamentos')
      .select('*')
      .eq('pessoa_id', pessoaId)
      .eq('competencia', competencia)
      .maybeSingle();
    if (error) throw error;
    return (data as PontoFechamento) || null;
  },

  async salvarFechamento(
    supabase: PontoSupabaseClient,
    payload: Omit<PontoFechamento, 'id' | 'created_at'>
  ): Promise<PontoFechamento> {
    let userId: string | null = null;
    try {
      const res = await supabase.auth?.getUser?.();
      userId = res?.data?.user?.id ?? null;
    } catch {
      userId = null;
    }

    const { data, error } = await supabase
      .from('ponto_fechamentos')
      .upsert(
        {
          ...payload,
          fechado_por: userId,
          fechado_em: payload.status === 'fechado' || payload.status === 'assinado'
            ? new Date().toISOString()
            : null,
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'pessoa_id,competencia' }
      )
      .select('*')
      .single();
    if (error) throw error;
    return data as PontoFechamento;
  },

  // ---------------- ADIANTAMENTOS (VALES & ROLLOVER) ----------------
  async listarAdiantamentosCompetencia(
    supabase: PontoSupabaseClient,
    pessoaId: string,
    competencia: string
  ): Promise<PontoAdiantamento[]> {
    const { data, error } = await supabase
      .from('ponto_adiantamentos')
      .select('*')
      .eq('pessoa_id', pessoaId)
      .eq('competencia', competencia)
      .order('eh_saldo_anterior', { ascending: false })
      .order('data_adiantamento', { ascending: true })
      .order('created_at', { ascending: true });
    if (error) throw error;
    return (data || []).map((row: any) => ({
      ...row,
      valor: Number(row.valor || 0),
    })) as PontoAdiantamento[];
  },

  async criarAdiantamento(
    supabase: PontoSupabaseClient,
    params: {
      pessoa_id: string;
      competencia: string;
      data_adiantamento: string;
      valor: number;
      forma_pagamento?: string;
      observacao?: string | null;
      status?: PontoStatusAdiantamento;
      eh_saldo_anterior?: boolean;
      origem_fechamento_id?: string | null;
      fatura_id?: string | null;
    }
  ): Promise<PontoAdiantamento> {
    let userId: string | null = null;
    try {
      const res = await supabase.auth?.getUser?.();
      userId = res?.data?.user?.id ?? null;
    } catch {
      userId = null;
    }

    const { data, error } = await supabase
      .from('ponto_adiantamentos')
      .insert({
        pessoa_id: params.pessoa_id,
        competencia: params.competencia,
        data_adiantamento: params.data_adiantamento,
        valor: Number(params.valor.toFixed(2)),
        forma_pagamento: params.forma_pagamento || 'pix',
        observacao: params.observacao ?? null,
        status: params.status || 'pago',
        eh_saldo_anterior: Boolean(params.eh_saldo_anterior),
        origem_fechamento_id: params.origem_fechamento_id ?? null,
        fatura_id: params.fatura_id ?? null,
        criado_por: userId,
      })
      .select('*')
      .single();
    if (error) throw error;
    return { ...data, valor: Number(data.valor || 0) } as PontoAdiantamento;
  },

  async atualizarStatusAdiantamento(
    supabase: PontoSupabaseClient,
    id: string,
    status: PontoStatusAdiantamento
  ): Promise<void> {
    const { error } = await supabase
      .from('ponto_adiantamentos')
      .update({ status, updated_at: new Date().toISOString() })
      .eq('id', id);
    if (error) throw error;
  },

  async marcarAdiantamentosComoDescontados(
    supabase: PontoSupabaseClient,
    ids: string[]
  ): Promise<void> {
    if (ids.length === 0) return;
    const { error } = await supabase
      .from('ponto_adiantamentos')
      .update({ status: 'descontado', updated_at: new Date().toISOString() })
      .in('id', ids);
    if (error) throw error;
  },

  async reverterAdiantamentosDescontados(
    supabase: PontoSupabaseClient,
    pessoaId: string,
    competencia: string
  ): Promise<void> {
    const { error } = await supabase
      .from('ponto_adiantamentos')
      .update({ status: 'pago', updated_at: new Date().toISOString() })
      .eq('pessoa_id', pessoaId)
      .eq('competencia', competencia)
      .eq('status', 'descontado');
    if (error) throw error;
  },

  async removerRolloverPorFechamento(
    supabase: PontoSupabaseClient,
    fechamentoId: string
  ): Promise<void> {
    const { error } = await supabase
      .from('ponto_adiantamentos')
      .delete()
      .eq('origem_fechamento_id', fechamentoId)
      .eq('eh_saldo_anterior', true);
    if (error) throw error;
  },
};
