import React from 'react';
export interface AdiantamentoModalProps {
    isOpen: boolean;
    onClose: () => void;
    colaboradorNome: string;
    competenciaLabel: string;
    proximaCompetenciaLabel: string;
    remuneracaoAtualMes: number;
    adiantamentosJaConcedidos: number;
    onConfirmar: (params: {
        valor: number;
        data_adiantamento: string;
        forma_pagamento: string;
        observacao?: string;
    }) => Promise<void>;
}
export declare const AdiantamentoModal: React.FC<AdiantamentoModalProps>;
//# sourceMappingURL=AdiantamentoModal.d.ts.map