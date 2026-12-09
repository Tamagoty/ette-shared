import React from 'react';
import type { PessoaCanonica } from '../types.js';
export interface EmpresaPjSugestao {
    id: string;
    nome: string;
    apelido?: string | null;
    isEmpresaPropria?: boolean;
}
export interface ProfissionalSectionProps {
    pessoa: PessoaCanonica;
    onChange: (patch: Partial<PessoaCanonica>) => void;
    onBuscarEmpresas?: (termo: string) => Promise<EmpresaPjSugestao[]>;
    disabled?: boolean;
}
export declare const ProfissionalSection: React.FC<ProfissionalSectionProps>;
export default ProfissionalSection;
//# sourceMappingURL=ProfissionalSection.d.ts.map