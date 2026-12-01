import React from 'react';
import type { PatrimonioBem } from '../types/index.js';
export interface PatrimonioEtiquetaModalProps {
    isOpen: boolean;
    onClose: () => void;
    bem: PatrimonioBem | null;
    nomeEmpresa?: string;
}
export declare const PatrimonioEtiquetaModal: React.FC<PatrimonioEtiquetaModalProps>;
//# sourceMappingURL=PatrimonioEtiquetaModal.d.ts.map