import React from 'react';
import { type PontoSupabaseClient } from '../services/pontoService.js';
import type { PontoColaboradorResumo, PontoFeatureFlags } from '../types/index.js';
export interface FolhaPontoPageProps {
    supabase: PontoSupabaseClient;
    colaboradores: PontoColaboradorResumo[];
    empresaNome?: string;
    features?: PontoFeatureFlags;
    hideHeader?: boolean;
}
export declare const FolhaPontoPage: React.FC<FolhaPontoPageProps>;
export default FolhaPontoPage;
//# sourceMappingURL=FolhaPontoPage.d.ts.map