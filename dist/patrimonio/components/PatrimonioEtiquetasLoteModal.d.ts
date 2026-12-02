import React from 'react';
import type { PatrimonioBem, PatrimonioLocal, PatrimonioCategoria } from '../types/index.js';
export type LayoutGradeA4 = '2x4' | '2x5' | '3x7';
export interface PatrimonioEtiquetasLoteModalProps {
    isOpen: boolean;
    onClose: () => void;
    bens: PatrimonioBem[];
    bensIniciaisSelecionados?: string[];
    locais?: PatrimonioLocal[];
    categorias?: PatrimonioCategoria[];
    nomeEmpresa?: string;
    baseUrlQrCode?: string;
}
export declare const PatrimonioEtiquetasLoteModal: React.FC<PatrimonioEtiquetasLoteModalProps>;
//# sourceMappingURL=PatrimonioEtiquetasLoteModal.d.ts.map