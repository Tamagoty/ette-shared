import React from 'react';
import type { PatrimonioBem, PatrimonioLancamento, TipoLancamentoPatrimonio } from '../types/index.js';
export interface PatrimonioDetailTab {
    id: string;
    label: string;
    badge?: number | string;
    render: (bem: PatrimonioBem) => React.ReactNode;
}
export interface PatrimonioDetailDrawerProps {
    isOpen: boolean;
    onClose: () => void;
    bem: PatrimonioBem | null;
    onEditar?: (bem: PatrimonioBem) => void;
    onImprimirEtiqueta: (bem: PatrimonioBem) => void;
    onRegistrarManutencao?: (bem: PatrimonioBem) => void;
    onNovoLancamento?: (bem: PatrimonioBem, tipoInicial?: TipoLancamentoPatrimonio) => void;
    onExcluirLancamento?: (lancamento: PatrimonioLancamento) => void;
    onTransferir?: (bem: PatrimonioBem) => void;
    extraTabs?: PatrimonioDetailTab[];
}
export declare const PatrimonioDetailDrawer: React.FC<PatrimonioDetailDrawerProps>;
//# sourceMappingURL=PatrimonioDetailDrawer.d.ts.map