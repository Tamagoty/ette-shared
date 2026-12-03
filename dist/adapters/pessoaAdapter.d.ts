export interface PessoaBase {
    id: string;
    nome: string;
    apelido?: string | null;
    documento?: string | null;
    telefone?: string | null;
    avatarUrl?: string | null;
    categoria?: string | null;
    tipoPessoa?: 'pf' | 'pj';
    ativo?: boolean;
    isBase?: boolean;
    solicitouRemocao?: boolean;
    raw?: Record<string, any>;
}
/**
 * Adapter para converter registro de 'pessoas' do Vai e Volta para PessoaBase
 */
export declare const adaptarPessoaVV: (registro: Record<string, any>, resolveAvatar?: (path: string | null) => string | null) => PessoaBase;
/**
 * Adapter para converter registro de 'customers' do PostaCanga para PessoaBase
 */
export declare const adaptarCustomerPC: (registro: Record<string, any>, resolveAvatar?: (path: string | null) => string | null) => PessoaBase;
//# sourceMappingURL=pessoaAdapter.d.ts.map