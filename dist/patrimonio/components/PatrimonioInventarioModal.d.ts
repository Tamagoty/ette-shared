import React from 'react';
import type { PatrimonioBem, PatrimonioLocal, CondicaoFisica } from '../types/index.js';
export interface PatrimonioInventarioModalProps {
    isOpen: boolean;
    onClose: () => void;
    bens: PatrimonioBem[];
    locais: PatrimonioLocal[];
    onRegistrarConferencia: (dados: {
        bemId: string;
        localEncontradoId?: string;
        houveDivergenciaLocal: boolean;
        condicaoEncontrada: CondicaoFisica;
        observacoes?: string;
    }) => Promise<void>;
}
export declare const PatrimonioInventarioModal: React.FC<PatrimonioInventarioModalProps>;
//# sourceMappingURL=PatrimonioInventarioModal.d.ts.map