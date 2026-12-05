import React from 'react';
import type { EnderecoBase } from '../../adapters/enderecoAdapter.js';
import type { PessoaCanonica, PessoasFeatureFlags, TagCanonica } from '../types.js';
export interface PessoaFormDrawerProps {
    isOpen: boolean;
    onClose: () => void;
    /** Quando informado, abre em modo edição; caso contrário, criação */
    pessoaInicial?: PessoaCanonica | null;
    features?: PessoasFeatureFlags;
    tagsDisponiveis?: TagCanonica[];
    onSave: (pessoa: PessoaCanonica) => Promise<void>;
    onBuscarSugestoesEndereco?: (termo: string) => Promise<EnderecoBase[]>;
    onImageChange?: (file: File) => void;
    onImageRemove?: () => void;
    isCompressingAvatar?: boolean;
    /** Slot para seções exclusivas de cada app (ex: configurações de gastos no VV) */
    renderExtraFormSections?: (ctx: {
        pessoa: PessoaCanonica;
        onChange: (patch: Partial<PessoaCanonica>) => void;
    }) => React.ReactNode;
}
export declare const PessoaFormDrawer: React.FC<PessoaFormDrawerProps>;
export default PessoaFormDrawer;
//# sourceMappingURL=PessoaFormDrawer.d.ts.map