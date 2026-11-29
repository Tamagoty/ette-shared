export interface PessoaBase {
    id: string;
    nome: string;
    documento?: string | null;
    telefone?: string | null;
    avatarUrl?: string | null;
    categoria?: string | null;
    ativo?: boolean;
}
/**
 * Adapter para converter registro de 'pessoas' do Vai e Volta para PessoaBase
 */
export declare const adaptarPessoaVV: (registro: Record<string, any>) => PessoaBase;
/**
 * Adapter para converter registro de 'customers' do PostaCanga para PessoaBase
 */
export declare const adaptarCustomerPC: (registro: Record<string, any>) => PessoaBase;
//# sourceMappingURL=pessoaAdapter.d.ts.map