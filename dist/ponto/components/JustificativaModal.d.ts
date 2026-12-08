import React from 'react';
import type { PontoTipoOcorrencia } from '../types/index.js';
export interface JustificativaModalProps {
    isOpen: boolean;
    onClose: () => void;
    dataInicial?: string;
    colaboradorNome: string;
    onSalvar: (params: {
        data_inicio: string;
        data_fim: string;
        tipo: PontoTipoOcorrencia;
        abona_horas: boolean;
        observacao?: string;
        geral?: boolean;
    }) => Promise<void>;
}
export declare const JustificativaModal: React.FC<JustificativaModalProps>;
//# sourceMappingURL=JustificativaModal.d.ts.map