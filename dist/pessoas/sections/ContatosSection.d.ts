import React from 'react';
import type { ContatoCanonico, ContatoTipo } from '../types.js';
export interface ContatosSectionProps {
    contatos: ContatoCanonico[];
    onChange: (contatos: ContatoCanonico[]) => void;
    tiposPermitidos?: ContatoTipo[];
    titulo?: string;
    disabled?: boolean;
}
export declare const formatarValorContato: (tipo: ContatoTipo, valor: string) => string;
export declare const ContatosSection: React.FC<ContatosSectionProps>;
export default ContatosSection;
//# sourceMappingURL=ContatosSection.d.ts.map