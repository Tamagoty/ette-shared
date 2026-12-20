import type { EnderecoBase } from '../adapters/enderecoAdapter.js';
export type PessoaTipo = 'pf' | 'pj';
export type PessoaStatus = 'ativo' | 'inativo' | 'bloqueado' | 'pediu_remocao';
export type ContatoTipo = 'whatsapp' | 'celular' | 'telefone' | 'email' | 'instagram' | 'site' | 'telegram' | 'facebook' | 'tiktok' | 'outro';
export type ChavePixTipo = 'cpf' | 'cnpj' | 'telefone' | 'email' | 'aleatoria';
export interface ContatoCanonico {
    id?: string;
    tipo: ContatoTipo;
    rotulo?: string;
    valor: string;
    principal: boolean;
    ativo?: boolean;
    erro?: string;
}
export interface ChavePixCanonica {
    id?: string;
    tipo: ChavePixTipo;
    chave: string;
    rotulo?: string;
    principal: boolean;
}
export interface TagCanonica {
    id: string;
    nome: string;
    cor?: string | null;
    emoji?: string | null;
    icone?: string | null;
}
export interface RelacionamentoCanonico {
    id?: string;
    relacionadoId: string;
    relacionadoNome?: string | null;
    relacionadoApelido?: string | null;
    relacionadoAvatarUrl?: string | null;
    tipo: string;
    observacao?: string | null;
}
export interface PessoaCanonica {
    id?: string;
    tipo: PessoaTipo;
    nome: string;
    apelido?: string | null;
    documento?: string | null;
    rgIe?: string | null;
    dataNascimento?: string | null;
    avatarUrl?: string | null;
    status: PessoaStatus;
    ativo: boolean;
    solicitouRemocao?: boolean;
    falecido?: boolean;
    empresa?: string | null;
    empresaPjId?: string | null;
    departamento?: string | null;
    funcao?: string | null;
    observacoes?: string | null;
    role?: string | null;
    contatos: ContatoCanonico[];
    contatoAlternativo?: {
        nome: string;
        telefone: string;
        tipo?: string;
    } | null;
    chavesPix: ChavePixCanonica[];
    tags: TagCanonica[];
    enderecos: EnderecoBase[];
    relacionamentos?: RelacionamentoCanonico[];
    criadoEm?: string | null;
    /** Registro original do app (para callbacks/slots específicos) */
    raw?: Record<string, any>;
}
export interface PessoasFeatureFlags {
    suportarPJ?: boolean;
    suportarRG?: boolean;
    suportarProfissional?: boolean;
    suportarObservacoes?: boolean;
    suportarTags?: boolean;
    suportarEnderecos?: 'unico' | 'multiplos' | false;
    suportarRelacionamentos?: boolean;
    suportarPix?: 'unico' | 'multiplos' | false;
    suportarStatusRemocao?: boolean;
    suportarStatusBloqueado?: boolean;
    suportarModoTabela?: boolean;
    suportarGoogleSync?: boolean;
    suportarIndiceAlfabetico?: boolean;
    tiposContatoPermitidos?: ContatoTipo[];
}
export interface ListarPessoasParams {
    pagina: number;
    termoBusca: string;
    itensPorPagina: number;
    status?: PessoaStatus | PessoaStatus[] | 'todos';
    tipo?: PessoaTipo | PessoaTipo[] | 'todos';
    tagIds?: string[];
    letraInicial?: string | null;
    ordenacao?: 'nome' | 'recente';
}
export interface ListarPessoasResult {
    data: PessoaCanonica[];
    total?: number;
    hasMore: boolean;
}
export interface PessoasDataProvider {
    listarPessoas: (params: ListarPessoasParams) => Promise<ListarPessoasResult>;
    obterPessoaPorId?: (id: string) => Promise<PessoaCanonica | null>;
    salvarPessoa: (pessoa: PessoaCanonica) => Promise<PessoaCanonica | void>;
    excluirPessoa?: (id: string) => Promise<void>;
    toggleStatusPessoa?: (id: string, novoAtivo: boolean) => Promise<void>;
    listarTags?: () => Promise<TagCanonica[]>;
    criarTag?: (nome: string) => Promise<TagCanonica>;
    uploadAvatar?: (file: File, pessoaId?: string) => Promise<string>;
}
//# sourceMappingURL=types.d.ts.map