import React from 'react';
import type { PontoColaboradorResumo, PontoResumoMensal } from '../types/index.js';
export interface FolhaPontoPrintModalProps {
    isOpen: boolean;
    onClose: () => void;
    empresaNome?: string;
    colaborador: PontoColaboradorResumo;
    resumo: PontoResumoMensal;
}
export declare const FolhaPontoPrintModal: React.FC<FolhaPontoPrintModalProps>;
//# sourceMappingURL=FolhaPontoPrintModal.d.ts.map