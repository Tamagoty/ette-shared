/**
 * Formata CPF: 000.000.000-00
 */
export declare const formatarCPF: (cpfUnmasked: string | number | null | undefined) => string;
export declare const formatCPF: (cpfUnmasked: string | number | null | undefined) => string;
/**
 * Formata CNPJ: XX.XXX.XXX/XXXX-99
 * Suporta modelo tradicional ou alfanumérico da Receita Federal (IN RFB 2.229/2024)
 */
export declare const mascaraCNPJ: (value?: string | number | null) => string;
export declare const formatarCNPJ: (value?: string | number | null) => string;
/**
 * Formata dinamicamente documento CPF ou CNPJ (numérico ou alfanumérico)
 */
export declare const mascaraCPFouCNPJ: (value?: string | number | null) => string;
export declare const formatarDocumento: (value?: string | number | null) => string;
/**
 * Formata CEP: 00000-000
 */
export declare const formatarCEP: (cepUnmasked: string | null | undefined) => string;
/**
 * Formata Celular / Telefone: (00) 90000-0000 ou (00) 0000-0000
 */
export declare const formatarCelular: (celUnmasked: string | null | undefined) => string;
export declare const formatarTelefone: (celUnmasked: string | null | undefined) => string;
/**
 * Formata número em Real Brasileiro (R$ 1.234,56)
 */
export declare const formatarMoedaBR: (valor: number) => string;
/**
 * Retorna base inteira e centavos separados para design refinado
 */
export declare const formatarMoedaBR_Separado: (valor: number) => {
    base: string;
    centavos: string;
};
/**
 * Converte string formatada em Real ('R$ 1.250,50') para número (1250.50)
 */
export declare const converterMoedaParaNumero: (valorStr: string | null | undefined) => number;
/**
 * Aplica máscara genérica customizada
 */
export declare const aplicarMascara: (valor: string, mascara: (valor: string) => string) => string;
/**
 * Máscara progressiva de CPF: 000.000.000-00
 */
export declare const mascaraCPF: (cpfUnmasked: string | number | null | undefined) => string;
/**
 * Máscara progressiva de Telefone / Celular: (74) 9.9979-6574 ou (74) 3641-1234
 */
export declare const formatPhone: (value?: string | number | null) => string;
export declare const mascaraCelular: (value?: string | number | null) => string;
/**
 * Máscara progressiva de CEP com ponto: 44.910-365
 */
export declare const formatCEP: (value?: string | number | null) => string;
export declare const mascaraCEP: (value?: string | number | null) => string;
/**
 * Formata contatos (Telefone/Celular com máscara, @instagram, @tiktok, @whatsapp ou celular, URLs)
 */
export declare const formatarHandleRedeSocial: (tipo: string, valor: string) => string;
/**
 * Remove acentos e converte para minúsculas (útil para buscas locais)
 */
export declare const removerAcentos: (texto: string | null | undefined) => string;
/**
 * Sanitiza o nome do cliente removendo sufixos numéricos usados para diferenciar homônimos
 * Ex: "Pedro Exemplo (1)" -> "Pedro Exemplo"
 */
export declare const sanitizarNomeParaEnvio: (nome?: string | null) => string;
/**
 * Retorna o primeiro nome sanitizado para mensagens
 */
export declare const extrairPrimeiroNome: (nome?: string | null) => string;
//# sourceMappingURL=formatters.d.ts.map