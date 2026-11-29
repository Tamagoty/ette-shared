export declare const normalizarNome: (txt: string) => string;
export declare const limparCheckmark: (txt: string) => string;
export declare const normalizarTelefoneParaVV: (phone: string) => string;
export declare const normalizarTelefoneParaGoogle: (phone: string) => string;
export declare const obterGoogleContactType: (rotulo: string | null | undefined, defaultType: string) => string;
/**
 * Mapeia o tipo de vínculo familiar do V&V para o formato aceito pelo Google Contacts (relations)
 */
export declare const mapearVinculoParaGoogleRelation: (tipoVinculo: string, nomeParente: string, observacao?: string) => {
    person: string;
    type: string;
    formattedType?: string;
};
/**
 * Converte um relation do Google Contacts para o tipo de vínculo do V&V
 */
export declare const mapearGoogleRelationParaTipoVinculo: (type: string, formattedType?: string) => {
    relationship_type: string;
    notes?: string;
};
export interface ParsedEndereco {
    logradouro: string;
    numero: string;
    complemento: string;
}
/**
 * Separa de forma inteligente a rua/logradouro, número e complemento de um endereço vindo do Google Contacts
 */
export declare const extrairLogradouroNumeroComplemento: (rawStreet: string) => ParsedEndereco;
/**
 * Extrai o caminho relativo no bucket de storage a partir de URL pública ou path
 */
export declare const extrairCaminhoArquivoStorage: (urlOuPath?: string | null) => string | null;
/**
 * Helper para baixar foto do Google com tripla camada de fallback (CORS / Referer / Canvas)
 */
export declare const baixarFotoGoogleBlob: (photoUrl: string, token?: string | null) => Promise<Blob | null>;
export interface GoogleContactInfo {
    resourceName: string;
    etag: string;
    name: string;
    norm_name: string;
    nickname?: string;
    has_photo: boolean;
    photo_url?: string;
    emails: string[];
    phones: string[];
    group_ids: string[];
    relations: Array<{
        person: string;
        type: string;
        formattedType?: string;
    }>;
    organizations: Array<{
        name?: string;
        title?: string;
        department?: string;
        jobDescription?: string;
    }>;
    userDefined: Array<{
        key: string;
        value: string;
    }>;
    addresses: any[];
    birthdays: any[];
    urls: any[];
    socialProfiles: any[];
    raw: any;
}
export declare const googleContactsService: {
    /**
     * Helper para requisições fetch com retry automático em caso de erro 429 (Too Many Requests)
     */
    fetchWithRetry(url: string, options: RequestInit, maxRetries?: number, initialDelay?: number, onRetry?: (message: string) => void): Promise<Response>;
    /**
     * Carrega o script oficial do Google Identity Services (GSI) dinamicamente
     */
    loadGsiScript(): Promise<void>;
    /**
     * Inicia o fluxo de obtenção do Access Token do Google via pop-up
     */
    obterAccessToken(clientId: string): Promise<string>;
    /**
     * Obtém ou cria o grupo de contatos "V&V" no Google Contacts
     */
    obterOuCriarGrupoVV(accessToken: string, onRetry?: (msg: string) => void): Promise<string>;
    /**
     * Lista todos os contatos do Google Contacts do usuário com campos corporativos e suporte a syncToken
     */
    listarContatosGoogle(accessToken: string, options?: {
        syncToken?: string;
        onRetry?: (msg: string) => void;
    } | ((msg: string) => void)): Promise<GoogleContactInfo[]>;
    /**
     * Cria contatos no Google em lote (máximo de 200 por requisição)
     */
    criarContatosEmLote(accessToken: string, contatos: any[], onRetry?: (msg: string) => void): Promise<void>;
    /**
     * Atualiza contatos no Google em lote com fallback para atualização unitária em caso de erro 400
     */
    atualizarContatosEmLote(accessToken: string, contatos: {
        resourceName: string;
        etag: string;
        [key: string]: any;
    }[], onRetry?: (msg: string) => void): Promise<void>;
    /**
     * Remove contatos no Google em lote
     */
    deletarContatosEmLote(accessToken: string, resourceNames: string[], onRetry?: (msg: string) => void): Promise<void>;
    /**
     * Atualiza a foto de um contato enviando os bytes convertidos em Base64
     */
    atualizarFotoContato(accessToken: string, resourceName: string, avatarUrl: string, onRetry?: (msg: string) => void): Promise<boolean>;
    /**
     * Remove a foto de um contato no Google
     */
    deletarFotoContato(accessToken: string, resourceName: string, onRetry?: (msg: string) => void): Promise<boolean>;
    /**
     * Obtém a versão mais recente de uma lista de contatos para obter os etags atuais
     */
    obterEtagsAtuais(accessToken: string, resourceNames: string[], onRetry?: (msg: string) => void): Promise<Record<string, {
        etag: string;
        raw: any;
    }>>;
};
//# sourceMappingURL=googleContactsService.d.ts.map