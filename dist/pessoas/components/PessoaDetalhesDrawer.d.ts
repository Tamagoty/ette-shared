import React from 'react';
import type { PessoaCanonica } from '../types.js';
export interface PessoaDetalhesTab {
    id: string;
    label: string;
    icon?: React.ReactNode;
    badge?: number | string;
    render: (pessoa: PessoaCanonica) => React.ReactNode;
}
export interface PessoaDetalhesDrawerProps {
    isOpen: boolean;
    onClose: () => void;
    pessoa: PessoaCanonica | null;
    onEditar?: (pessoa: PessoaCanonica) => void;
    onToggleStatus?: (pessoa: PessoaCanonica, novoAtivo: boolean) => void | Promise<void>;
    onExcluir?: (pessoa: PessoaCanonica) => void;
    /** Abas extras específicas de cada app (ex: Faturas no VV, Pacotes no PC) */
    extraTabs?: PessoaDetalhesTab[];
    /** Seções extras renderizadas logo abaixo dos dados cadastrais na aba Cadastro */
    renderExtraSections?: (pessoa: PessoaCanonica) => React.ReactNode;
}
export declare const PessoaDetalhesDrawer: React.FC<PessoaDetalhesDrawerProps>;
export default PessoaDetalhesDrawer;
//# sourceMappingURL=PessoaDetalhesDrawer.d.ts.map