import React from 'react';
import type { PessoaCanonica } from '../types.js';
export interface ProfissionalSectionProps {
    pessoa: PessoaCanonica;
    onChange: (patch: Partial<PessoaCanonica>) => void;
    disabled?: boolean;
}
export declare const ProfissionalSection: React.FC<ProfissionalSectionProps>;
export default ProfissionalSection;
//# sourceMappingURL=ProfissionalSection.d.ts.map