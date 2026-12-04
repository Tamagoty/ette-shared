/**
 * Validação Oficial de CPF (Módulo 11)
 */
export declare const isCpfValido: (cpf: string | null | undefined) => boolean;
/**
 * Validação de CNPJ (Suporte a numérico clássico ou alfanumérico da IN RFB 2.229/2024)
 */
export declare const isCnpjValido: (cnpj: string | null | undefined) => boolean;
/**
 * Validação de e-mail com regex padrão RFC 5322 simplificada
 */
export declare const isEmailValido: (email: string | null | undefined) => boolean;
/**
 * Validação de telefone (10 ou 11 dígitos)
 */
export declare const isTelefoneValido: (telefone: string | null | undefined) => boolean;
/**
 * Validação combinada CPF / CNPJ (campos vazios são aceitos como opcionais)
 */
export declare const validarDocumento: (doc: string | null | undefined, tipoPessoa?: "pf" | "pj") => boolean;
//# sourceMappingURL=validators.d.ts.map