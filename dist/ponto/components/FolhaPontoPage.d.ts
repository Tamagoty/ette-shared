import React from 'react';
import { type PontoSupabaseClient } from '../services/pontoService.js';
import type { PontoColaboradorResumo, PontoFeatureFlags } from '../types/index.js';
export interface FolhaPontoPageProps {
    supabase: PontoSupabaseClient;
    colaboradores: PontoColaboradorResumo[];
    empresaNome?: string;
    features?: PontoFeatureFlags;
    hideHeader?: boolean;
    /** Callback obrigatório no app host para lançar o adiantamento no módulo de Despesas */
    onLancarDespesaAdiantamento?: (params: {
        colaborador: PontoColaboradorResumo;
        competencia: string;
        valor: number;
        data: string;
        formaPagamento: string;
        observacao?: string;
    }) => Promise<{
        faturaId: string;
    }>;
    /** Callback para cancelar uma despesa vinculada (adiantamento cancelado ou folha reaberta) */
    onCancelarDespesa?: (faturaId: string, motivo?: string) => Promise<void>;
    /** Callback para lançar o saldo líquido do salário no fechamento mensal em Despesas */
    onLancarDespesaSalario?: (params: {
        colaborador: PontoColaboradorResumo;
        competencia: string;
        valorLiquido: number;
        valorBruto: number;
        valorAdiantamentos: number;
    }) => Promise<{
        faturaId: string;
    }>;
}
export declare const FolhaPontoPage: React.FC<FolhaPontoPageProps>;
export default FolhaPontoPage;
//# sourceMappingURL=FolhaPontoPage.d.ts.map