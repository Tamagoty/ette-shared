import React from 'react';
import type { PessoaCanonica } from '../types.js';
export interface PessoasTableProps {
    pessoas: PessoaCanonica[];
    onClickDetalhes?: (pessoa: PessoaCanonica) => void;
    onEditar?: (pessoa: PessoaCanonica) => void;
    onToggleStatus?: (pessoa: PessoaCanonica, novoAtivo: boolean) => void | Promise<void>;
    onExcluir?: (pessoa: PessoaCanonica) => void;
    selectedIds?: Set<string>;
    onToggleSelect?: (pessoa: PessoaCanonica) => void;
    mostrarColunaPix?: boolean;
    renderExtraActions?: (pessoa: PessoaCanonica) => React.ReactNode;
}
export declare const PessoasTable: React.FC<PessoasTableProps>;
export default PessoasTable;
//# sourceMappingURL=PessoasTable.d.ts.map