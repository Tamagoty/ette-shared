import React from 'react';
import type { ChavePixCanonica, ChavePixTipo } from '../types.js';
export interface PixSugestoesFormulario {
    cpfCnpj?: string | null;
    telefones?: string[];
    emails?: string[];
}
export interface PixSectionProps {
    chaves: ChavePixCanonica[];
    onChange: (chaves: ChavePixCanonica[]) => void;
    /** 'unico' permite no máximo 1 chave; 'multiplos' permite várias chaves */
    modo?: 'unico' | 'multiplos';
    /** Dados já informados no formulário de pessoa para cadastro em 1 clique */
    sugestoes?: PixSugestoesFormulario;
    titulo?: string;
    disabled?: boolean;
}
export declare const formatarChavePix: (tipo: ChavePixTipo, valor: string) => string;
export declare const PixSection: React.FC<PixSectionProps>;
export default PixSection;
//# sourceMappingURL=PixSection.d.ts.map