import React from 'react';
import { type EnderecoBase } from '../adapters/enderecoAdapter.js';
export interface EnderecoCardProps {
    endereco: EnderecoBase;
    onVerMoradores: () => void;
    onEditar: () => void;
    onExcluir?: () => void;
    /** Quando true, exibe o botão de excluir somente quando totalMoradores === 0 */
    onlyDeleteWhenEmpty?: boolean;
    className?: string;
}
export declare const EnderecoCard: React.FC<EnderecoCardProps>;
export default EnderecoCard;
//# sourceMappingURL=EnderecoCard.d.ts.map