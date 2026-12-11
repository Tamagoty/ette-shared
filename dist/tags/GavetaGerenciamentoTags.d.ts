import React from 'react';
import type { TagsDataProvider } from './types.js';
export interface GavetaGerenciamentoTagsProps {
    isOpen: boolean;
    onClose: () => void;
    provider: TagsDataProvider;
    onSuccess?: () => void;
    titulo?: string;
    subtitulo?: string;
}
export declare const GavetaGerenciamentoTags: React.FC<GavetaGerenciamentoTagsProps>;
export default GavetaGerenciamentoTags;
//# sourceMappingURL=GavetaGerenciamentoTags.d.ts.map