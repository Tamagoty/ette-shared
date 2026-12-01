import React from 'react';
import type { PatrimonioBem } from '../types/index.js';
export interface PatrimonioDetailDrawerProps {
    isOpen: boolean;
    onClose: () => void;
    bem: PatrimonioBem | null;
    onEditar?: (bem: PatrimonioBem) => void;
    onImprimirEtiqueta: (bem: PatrimonioBem) => void;
    onRegistrarManutencao?: (bem: PatrimonioBem) => void;
    onTransferir?: (bem: PatrimonioBem) => void;
}
export declare const PatrimonioDetailDrawer: React.FC<PatrimonioDetailDrawerProps>;
//# sourceMappingURL=PatrimonioDetailDrawer.d.ts.map