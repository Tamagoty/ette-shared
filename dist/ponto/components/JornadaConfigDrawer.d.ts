import React from 'react';
import type { PontoJornada } from '../types/index.js';
export interface JornadaConfigDrawerProps {
    isOpen: boolean;
    onClose: () => void;
    jornadas: PontoJornada[];
    onSalvarJornada: (payload: Partial<PontoJornada>) => Promise<void>;
    onExcluirJornada: (id: string) => Promise<void>;
}
export declare const JornadaConfigDrawer: React.FC<JornadaConfigDrawerProps>;
//# sourceMappingURL=JornadaConfigDrawer.d.ts.map