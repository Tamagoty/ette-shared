import React from 'react';
import type { PessoaCanonica } from '../types.js';
export interface IdentificacaoSectionProps {
    pessoa: PessoaCanonica;
    onChange: (patch: Partial<PessoaCanonica>) => void;
    suportarPJ?: boolean;
    suportarRG?: boolean;
    suportarStatusBloqueado?: boolean;
    ocultarTogglesHeader?: boolean;
    onImageChange?: (file: File) => void;
    onImageRemove?: () => void;
    isCompressingAvatar?: boolean;
    disabled?: boolean;
}
export declare const IdentificacaoSection: React.FC<IdentificacaoSectionProps>;
export default IdentificacaoSection;
//# sourceMappingURL=IdentificacaoSection.d.ts.map