import React from 'react';
import type { EnderecoBase } from '../../adapters/enderecoAdapter.js';
import { type EmpresaPjSugestao } from '../sections/ProfissionalSection.js';
import type { PessoaCanonica, PessoasFeatureFlags, TagCanonica } from '../types.js';
export interface PessoaFormDrawerProps {
    isOpen: boolean;
    onClose: () => void;
    /** Quando informado, abre em modo edição (com id) ou pré-preenchido (sem id, ex: Google Sync) */
    pessoaInicial?: PessoaCanonica | null;
    features?: PessoasFeatureFlags;
    tagsDisponiveis?: TagCanonica[];
    onSave: (pessoa: PessoaCanonica) => Promise<void>;
    onBuscarSugestoesEndereco?: (termo: string) => Promise<EnderecoBase[]>;
    onBuscarEmpresas?: (termo: string) => Promise<EmpresaPjSugestao[]>;
    onUploadAvatar?: (file: File, pessoaId?: string) => Promise<string>;
    onCreateTag?: (nome: string) => Promise<TagCanonica>;
    onImageChange?: (file: File) => void;
    onImageRemove?: () => void;
    isCompressingAvatar?: boolean;
    /** Slot para seções exclusivas de cada app (ex: configurações de gastos no VV, vínculos no CM&M) */
    renderExtraFormSections?: (ctx: {
        pessoa: PessoaCanonica;
        onChange: (patch: Partial<PessoaCanonica>) => void;
    }) => React.ReactNode;
}
export declare const PessoaFormDrawer: React.FC<PessoaFormDrawerProps>;
export default PessoaFormDrawer;
//# sourceMappingURL=PessoaFormDrawer.d.ts.map