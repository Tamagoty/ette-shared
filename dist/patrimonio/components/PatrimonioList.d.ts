import React from 'react';
import type { PatrimonioBem } from '../types/index.js';
export interface PatrimonioListProps {
    bens: PatrimonioBem[];
    isLoading?: boolean;
    onNovoBem: () => void;
    onVisualizarBem: (bem: PatrimonioBem) => void;
    onEditarBem: (bem: PatrimonioBem) => void;
    onExcluirBem?: (bem: PatrimonioBem) => void;
    onImprimirEtiqueta: (bem: PatrimonioBem) => void;
    onImprimirEtiquetasLote?: (bensSelecionados?: PatrimonioBem[]) => void;
    onAbrirInventario?: () => void;
    onAbrirRelatorio?: () => void;
    className?: string;
}
export declare const CategoriaIcones: Record<string, React.ElementType>;
export declare const PatrimonioList: React.FC<PatrimonioListProps>;
//# sourceMappingURL=PatrimonioList.d.ts.map