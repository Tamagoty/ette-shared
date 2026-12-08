import React from 'react';
import type { PontoDiaCalculado, PontoTipoBatida, PontoTipoDiaria } from '../types/index.js';
export interface AjustePontoModalProps {
    isOpen: boolean;
    onClose: () => void;
    dia: PontoDiaCalculado | null;
    colaboradorNome: string;
    suportarDiaristas?: boolean;
    valorDiariaPadrao?: number | null;
    onAdicionarBatida: (params: {
        data_referencia: string;
        tipo: PontoTipoBatida;
        horaHHMM: string;
        observacao?: string;
        motivo_ajuste?: string;
    }) => Promise<void>;
    onRegistrarDiaria: (params: {
        data_referencia: string;
        tipo_diaria: PontoTipoDiaria;
        valor_diaria_aplicado?: number | null;
        observacao?: string;
    }) => Promise<void>;
    onExcluirRegistro: (id: string) => Promise<void>;
}
export declare const AjustePontoModal: React.FC<AjustePontoModalProps>;
//# sourceMappingURL=AjustePontoModal.d.ts.map