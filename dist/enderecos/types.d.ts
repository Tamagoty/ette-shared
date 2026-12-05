import type { EnderecoBase, MoradorBase } from '../adapters/enderecoAdapter.js';
export interface AtualizarLogradouroPayload {
    cep: string | null;
    logradouro: string;
    bairro: string | null;
}
export interface ListarEnderecosParams {
    /** Página 0-based (0, 1, 2...) */
    pagina: number;
    termoBusca: string;
    semMoradores: boolean;
    itensPorPagina: number;
}
export interface ListarEnderecosResult {
    data: EnderecoBase[];
    hasMore: boolean;
}
export interface EnderecosDataProvider {
    listarEnderecos: (params: ListarEnderecosParams) => Promise<ListarEnderecosResult>;
    listarMoradores: (enderecoId: string) => Promise<MoradorBase[]>;
    atualizarLogradouro: (enderecoId: string, payload: AtualizarLogradouroPayload) => Promise<void>;
    excluirLogradouro: (enderecoId: string) => Promise<void>;
    /** Opcional: alterna o status ativo/inativo de um morador na gaveta */
    toggleStatusMorador?: (moradorId: string, novoStatusAtivo: boolean) => Promise<void>;
    /** Opcional: exclui definitivamente um morador na gaveta */
    excluirMorador?: (moradorId: string) => Promise<void>;
}
//# sourceMappingURL=types.d.ts.map