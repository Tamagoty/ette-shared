export type PontoTipoBatida = 'entrada' | 'saida_intervalo' | 'retorno_intervalo' | 'saida' | 'extra_entrada' | 'extra_saida';
export type PontoOrigemRegistro = 'gestor' | 'pwa' | 'web' | 'manual' | 'importado';
export type PontoModalidade = 'horista_mensalista' | 'diarista';
export type PontoTipoDiaria = 'diaria' | 'meia_diaria';
export type PontoTipoOcorrencia = 'atestado' | 'falta_justificada' | 'falta_injustificada' | 'folga' | 'ferias' | 'feriado' | 'abono';
export type PontoStatusFechamento = 'aberto' | 'fechado' | 'assinado';
export type PontoStatusAdiantamento = 'pendente' | 'pago' | 'descontado' | 'cancelado';
export interface PontoAdiantamento {
    id: string;
    pessoa_id: string;
    competencia: string;
    data_adiantamento: string;
    valor: number;
    forma_pagamento: string;
    observacao?: string | null;
    status: PontoStatusAdiantamento;
    eh_saldo_anterior: boolean;
    origem_fechamento_id?: string | null;
    fatura_id?: string | null;
    criado_por?: string | null;
    created_at?: string;
    updated_at?: string;
}
export interface PontoDiaSemanaConfig {
    /** 0 = Domingo, 1 = Segunda, ..., 6 = Sábado */
    diaSemana: number;
    ativo: boolean;
    entrada?: string;
    saidaIntervalo?: string;
    retornoIntervalo?: string;
    saida?: string;
    cargaMinutos: number;
}
export interface PontoJornada {
    id: string;
    nome: string;
    descricao?: string | null;
    modalidade: PontoModalidade;
    carga_diaria_minutos: number;
    tolerancia_minutos: number;
    dias_semana: PontoDiaSemanaConfig[];
    banco_horas_ativo: boolean;
    valor_diaria_padrao?: number | null;
    ativo: boolean;
    created_at?: string;
    updated_at?: string;
}
export interface PontoColaboradorResumo {
    id: string;
    nome: string;
    apelido?: string | null;
    avatar_url?: string | null;
    cargo?: string | null;
    salario_base?: number | null;
    ativo?: boolean;
}
export interface PontoColaboradorJornada {
    id: string;
    pessoa_id: string;
    jornada_id: string;
    data_inicio: string;
    data_fim?: string | null;
    valor_hora?: number | null;
    valor_diaria?: number | null;
    ativo: boolean;
    jornada?: PontoJornada | null;
    created_at?: string;
}
export interface PontoRegistro {
    id: string;
    pessoa_id: string;
    data_referencia: string;
    tipo: PontoTipoBatida;
    horario: string;
    origem: PontoOrigemRegistro;
    /** Campos para modo diarista */
    tipo_diaria?: PontoTipoDiaria | null;
    valor_diaria_aplicado?: number | null;
    /** Campos em standby para futura captura via PWA */
    latitude?: number | null;
    longitude?: number | null;
    foto_url?: string | null;
    observacao?: string | null;
    ajustado_por?: string | null;
    motivo_ajuste?: string | null;
    created_at?: string;
    updated_at?: string;
}
export interface PontoOcorrencia {
    id: string;
    pessoa_id?: string | null;
    data_inicio: string;
    data_fim: string;
    tipo: PontoTipoOcorrencia;
    abona_horas: boolean;
    anexo_url?: string | null;
    observacao?: string | null;
    aprovado_por?: string | null;
    created_at?: string;
}
export interface PontoFechamento {
    id: string;
    pessoa_id: string;
    competencia: string;
    total_trabalhado_min: number;
    total_previsto_min: number;
    horas_extras_50_min: number;
    horas_extras_100_min: number;
    adicional_noturno_min: number;
    atrasos_faltas_min: number;
    saldo_banco_horas_min: number;
    total_diarias: number;
    valor_total_diarias: number;
    valor_remunerado?: number;
    valor_adiantamentos?: number;
    valor_liquido_pagar?: number;
    valor_excedente_proximo_mes?: number;
    fatura_salario_id?: string | null;
    status: PontoStatusFechamento;
    fechado_em?: string | null;
    fechado_por?: string | null;
    observacoes?: string | null;
    created_at?: string;
}
export interface PontoDiaCalculado {
    data: string;
    diaSemana: number;
    registros: PontoRegistro[];
    ocorrencia?: PontoOcorrencia | null;
    previstoMin: number;
    trabalhadoMin: number;
    extras50Min: number;
    extras100Min: number;
    atrasoFaltaMin: number;
    noturnoMin: number;
    saldoMin: number;
    /** Modo diarista */
    diariaPeso: number;
    diariaValor: number;
    inconsistente: boolean;
    statusDia: 'normal' | 'inconsistente' | 'falta' | 'folga' | 'feriado' | 'atestado' | 'ferias' | 'diaria' | 'meia_diaria' | 'futuro';
}
export interface PontoResumoMensal {
    competencia: string;
    dias: PontoDiaCalculado[];
    totalPrevistoMin: number;
    totalTrabalhadoMin: number;
    totalExtras50Min: number;
    totalExtras100Min: number;
    totalNoturnoMin: number;
    totalAtrasosFaltasMin: number;
    saldoFinalMin: number;
    totalDiarias: number;
    valorTotalDiarias: number;
    diasInconsistentes: number;
    diasTrabalhados: number;
    diasFalta: number;
    salarioBase: number;
    cargaSemanalMin: number;
    descontoFaltas: number;
    valorRemunerado: number;
}
export interface PontoFeatureFlags {
    /** Por padrão false: gestor lança/controla o ponto. Ativar quando colaboradores baterem ponto no PWA */
    permitirAutoRegistro?: boolean;
    /** Em standby por padrão (false): grava lat/lng na batida */
    capturarGeolocalizacao?: boolean;
    /** Em standby por padrão (false): captura selfie na batida */
    capturarFotoBatida?: boolean;
    /** Habilita modo diarista / meia-diária (padrão true) */
    suportarDiaristas?: boolean;
    /** Habilita banco de horas (padrão true) */
    suportarBancoHoras?: boolean;
    /** Habilita cadastro de feriados (padrão true) */
    suportarFeriados?: boolean;
}
//# sourceMappingURL=index.d.ts.map