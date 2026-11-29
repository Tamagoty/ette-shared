import React from 'react';
import type { FamilyRelationSyncItem } from '../types.js';
interface TabFamiliaProps {
    relations: FamilyRelationSyncItem[];
    isSyncing: boolean;
    appName?: string;
    entityLabel?: string;
    getAvatarUrl?: (path: string | null) => string | null;
    onVincularFamiliar: (item: FamilyRelationSyncItem) => Promise<void>;
    onEnviarRelacaoAoGoogle?: (item: FamilyRelationSyncItem) => Promise<void>;
    onEnviarTodasRelacoesAoGoogle?: () => Promise<void>;
}
export declare const TabFamilia: React.FC<TabFamiliaProps>;
export default TabFamilia;
//# sourceMappingURL=TabFamilia.d.ts.map