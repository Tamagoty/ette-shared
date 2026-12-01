import React from 'react';
import type { PatrimonioBem, PatrimonioCategoria, PatrimonioLocal } from '../types/index.js';
export interface PatrimonioFormDrawerProps {
    isOpen: boolean;
    onClose: () => void;
    bem?: PatrimonioBem | null;
    locais: PatrimonioLocal[];
    categorias: PatrimonioCategoria[];
    onSalvar: (dados: Partial<PatrimonioBem>) => Promise<void>;
    codigoSugerido?: string;
    supabaseClient?: any;
    bucketName?: string;
}
export declare const PatrimonioFormDrawer: React.FC<PatrimonioFormDrawerProps>;
//# sourceMappingURL=PatrimonioFormDrawer.d.ts.map