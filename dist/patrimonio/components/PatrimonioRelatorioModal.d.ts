import React from 'react';
import type { PatrimonioBem, PatrimonioLocal, PatrimonioCategoria } from '../types/index.js';
export interface PatrimonioRelatorioModalProps {
    isOpen: boolean;
    onClose: () => void;
    bens: PatrimonioBem[];
    locais: PatrimonioLocal[];
    categorias: PatrimonioCategoria[];
    nomeEmpresa?: string;
}
export declare const PatrimonioRelatorioModal: React.FC<PatrimonioRelatorioModalProps>;
//# sourceMappingURL=PatrimonioRelatorioModal.d.ts.map