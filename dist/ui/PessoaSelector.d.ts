import React from 'react';
import type { PessoaBase } from '../adapters/pessoaAdapter.js';
export interface PessoaSearchResult {
    items: PessoaBase[];
    hasMore?: boolean;
    totalCount?: number;
}
export interface PessoaSelectorProps {
    label?: string;
    value?: string | null;
    /** Callback principal ao selecionar ou limpar */
    onChange?: (id: string | null, pessoa: PessoaBase | null) => void;
    /** Busca sob demanda (suporta paginação opcional) */
    onSearch: (termo: string, page: number) => Promise<PessoaSearchResult | PessoaBase[]>;
    /** Carrega os dados da pessoa quando `value` já vem preenchido (ex: edição) */
    onLoadById?: (id: string) => Promise<PessoaBase | null>;
    /** Quando true, limpa o campo após selecionar (ideal para adicionar múltiplos itens) */
    clearOnSelect?: boolean;
    /** IDs a ocultar dos resultados */
    excludeIds?: string[];
    placeholder?: string;
    required?: boolean;
    /** Mínimo de caracteres para disparar a busca (0 permite buscar ao focar) */
    minChars?: number;
    /** Texto do cabeçalho do dropdown */
    headerLabel?: string;
    /** Ícone de filtro PJ no input */
    isPjFilter?: boolean;
    /** Exibe badges de PF/PJ/Base/Remoção/Desativado */
    showBadges?: boolean;
    /** Ação opcional à direita do input quando não há selecionado (ex: botão '+' cadastrar) */
    inputRightAction?: React.ReactNode;
    /** Rodapé customizado dentro do dropdown (ex: Criar Contato Base ou Cadastrar Pessoa) */
    renderDropdownFooter?: (context: {
        termo: string;
        loading: boolean;
        hasResults: boolean;
        selectPessoa: (pessoa: PessoaBase) => void;
        closeDropdown: () => void;
    }) => React.ReactNode;
    className?: string;
}
export declare const PessoaSelector: React.FC<PessoaSelectorProps>;
export declare const PessoaAutocomplete: React.FC<PessoaSelectorProps>;
export default PessoaSelector;
//# sourceMappingURL=PessoaSelector.d.ts.map