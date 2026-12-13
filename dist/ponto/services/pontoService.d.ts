import type { PontoAdiantamento, PontoColaboradorJornada, PontoFechamento, PontoJornada, PontoOcorrencia, PontoOrigemRegistro, PontoRegistro, PontoStatusAdiantamento, PontoTipoBatida, PontoTipoDiaria, PontoTipoOcorrencia } from '../types/index.js';
/** Interface mínima compatível com @supabase/supabase-js sem acoplar versão */
export interface PontoSupabaseClient {
    from: (table: string) => any;
    auth?: {
        getUser?: () => Promise<{
            data?: {
                user?: {
                    id?: string;
                } | null;
            };
        }>;
    };
}
export declare const pontoService: {
    listarJornadas(supabase: PontoSupabaseClient): Promise<PontoJornada[]>;
    salvarJornada(supabase: PontoSupabaseClient, payload: Partial<PontoJornada>): Promise<PontoJornada>;
    excluirJornada(supabase: PontoSupabaseClient, id: string): Promise<void>;
    obterJornadaColaborador(supabase: PontoSupabaseClient, pessoaId: string): Promise<PontoColaboradorJornada | null>;
    vincularJornadaColaborador(supabase: PontoSupabaseClient, params: {
        pessoa_id: string;
        jornada_id: string;
        valor_hora?: number | null;
        valor_diaria?: number | null;
        data_inicio?: string;
    }): Promise<PontoColaboradorJornada>;
    listarRegistrosCompetencia(supabase: PontoSupabaseClient, pessoaId: string, competencia: string): Promise<PontoRegistro[]>;
    registrarBatida(supabase: PontoSupabaseClient, params: {
        pessoa_id: string;
        data_referencia: string;
        tipo: PontoTipoBatida;
        horario: string;
        origem?: PontoOrigemRegistro;
        tipo_diaria?: PontoTipoDiaria | null;
        valor_diaria_aplicado?: number | null;
        latitude?: number | null;
        longitude?: number | null;
        foto_url?: string | null;
        observacao?: string | null;
        motivo_ajuste?: string | null;
    }): Promise<PontoRegistro>;
    registrarDiaria(supabase: PontoSupabaseClient, params: {
        pessoa_id: string;
        data_referencia: string;
        tipo_diaria: PontoTipoDiaria;
        valor_diaria_aplicado?: number | null;
        observacao?: string | null;
        latitude?: number | null;
        longitude?: number | null;
        foto_url?: string | null;
    }): Promise<PontoRegistro>;
    excluirRegistro(supabase: PontoSupabaseClient, id: string): Promise<void>;
    excluirRegistrosDia(supabase: PontoSupabaseClient, pessoaId: string, dataReferencia: string): Promise<void>;
    listarOcorrenciasCompetencia(supabase: PontoSupabaseClient, pessoaId: string, competencia: string): Promise<PontoOcorrencia[]>;
    salvarOcorrencia(supabase: PontoSupabaseClient, params: {
        pessoa_id?: string | null;
        data_inicio: string;
        data_fim: string;
        tipo: PontoTipoOcorrencia;
        abona_horas?: boolean;
        anexo_url?: string | null;
        observacao?: string | null;
    }): Promise<PontoOcorrencia>;
    excluirOcorrencia(supabase: PontoSupabaseClient, id: string): Promise<void>;
    obterFechamento(supabase: PontoSupabaseClient, pessoaId: string, competencia: string): Promise<PontoFechamento | null>;
    salvarFechamento(supabase: PontoSupabaseClient, payload: Omit<PontoFechamento, "id" | "created_at">): Promise<PontoFechamento>;
    listarAdiantamentosCompetencia(supabase: PontoSupabaseClient, pessoaId: string, competencia: string): Promise<PontoAdiantamento[]>;
    criarAdiantamento(supabase: PontoSupabaseClient, params: {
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
    }): Promise<PontoAdiantamento>;
    atualizarStatusAdiantamento(supabase: PontoSupabaseClient, id: string, status: PontoStatusAdiantamento): Promise<void>;
    marcarAdiantamentosComoDescontados(supabase: PontoSupabaseClient, ids: string[]): Promise<void>;
    reverterAdiantamentosDescontados(supabase: PontoSupabaseClient, pessoaId: string, competencia: string): Promise<void>;
    removerRolloverPorFechamento(supabase: PontoSupabaseClient, fechamentoId: string): Promise<void>;
};
//# sourceMappingURL=pontoService.d.ts.map