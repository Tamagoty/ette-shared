import React from 'react';
import type { PatrimonioBem, PatrimonioLancamento, TipoLancamentoPatrimonio, PatrimonioOperadorOption } from '../types/index.js';
export declare const TIPOS_LANCAMENTO_CONFIG: Array<{
    id: TipoLancamentoPatrimonio;
    label: string;
    curto: string;
    icone: React.ElementType;
    cor: string;
    unidadePadrao: string;
    sugestaoTitulo: string;
}>;
export interface PatrimonioLancamentoModalProps {
    isOpen: boolean;
    onClose: () => void;
    bem: PatrimonioBem | null;
    tipoInicial?: TipoLancamentoPatrimonio;
    operadores?: PatrimonioOperadorOption[];
    habilitarIntegracaoFinanceira?: boolean;
    labelIntegracaoFinanceira?: string;
    onSalvar: (dados: Partial<PatrimonioLancamento>, opcoes: {
        gerarDespesaFinanceira: boolean;
    }) => Promise<void>;
}
export declare const PatrimonioLancamentoModal: React.FC<PatrimonioLancamentoModalProps>;
//# sourceMappingURL=PatrimonioLancamentoModal.d.ts.map