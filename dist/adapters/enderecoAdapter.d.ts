export interface EnderecoBase {
    id?: string;
    tipo?: string | null;
    principal?: boolean;
    cep: string | null;
    logradouro: string;
    bairro: string | null;
    cidade: string | null;
    uf: string | null;
    numero?: string | null;
    complemento?: string | null;
    totalMoradores?: number;
}
export interface MoradorContatoAlternativo {
    nome: string;
    telefone: string;
    tipo?: string;
    ativo?: boolean;
    solicitouRemocao?: boolean;
}
export interface MoradorBase {
    id: string;
    nome: string;
    apelido?: string | null;
    avatarUrl?: string | null;
    ativo?: boolean;
    solicitouRemocao?: boolean;
    telefone?: string | null;
    instagram?: string | null;
    contatoAlternativo?: MoradorContatoAlternativo | null;
    categoria?: string | null;
    numero?: string | null;
    complemento?: string | null;
    raw?: Record<string, any>;
}
export interface ViaCepResponse {
    encontrado: boolean;
    isGenerico: boolean;
    endereco: Omit<EnderecoBase, 'id' | 'totalMoradores'> | null;
    erro?: string;
}
/**
 * Máscara progressiva de CEP no padrão brasileiro com ponto: 00.000-000
 */
export declare const mascaraCEPPonto: (valor?: string | null) => string;
/**
 * Adapter para converter registros de 'logradouros' do Vai e Volta (VV) para EnderecoBase.
 * Suporta tanto o retorno de cards (cidade_nome / estado_uf) quanto joins aninhados (cidade.nome / cidade.estado.uf).
 */
export declare const adaptarEnderecoVV: (registro: Record<string, any>) => EnderecoBase;
/**
 * Adapter para converter registros de 'addresses' do PostaCanga (PC) para EnderecoBase.
 */
export declare const adaptarEnderecoPC: (registro: Record<string, any>) => EnderecoBase;
/**
 * Adapter para converter retorno bruto da API ViaCEP para EnderecoBase + flag de CEP genérico
 */
export declare const adaptarViaCep: (data: Record<string, any>, cepOriginal?: string) => ViaCepResponse;
/**
 * Consulta padronizada ao ViaCEP com tratamento de erros e detecção de CEP genérico
 */
export declare const buscarCepViaCep: (cep: string) => Promise<ViaCepResponse>;
/**
 * Adapter para moradores do Vai e Volta (VV)
 */
export declare const adaptarMoradorVV: (registro: Record<string, any>, resolverAvatarUrl?: (path: string | null | undefined) => string | null) => MoradorBase;
/**
 * Adapter para moradores do PostaCanga (PC)
 */
export declare const adaptarMoradorPC: (registro: Record<string, any>, resolverAvatarUrl?: (path: string | null | undefined) => string | null) => MoradorBase;
/**
 * Formata um EnderecoBase em uma linha legível (ex: "Rua A, 120 (Apto 2) - Centro, Salvador/BA")
 */
export declare const formatarEnderecoLinha: (endereco?: Partial<EnderecoBase> | null) => string;
//# sourceMappingURL=enderecoAdapter.d.ts.map