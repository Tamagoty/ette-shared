// src/utils/validators.ts
/**
 * Validação Oficial de CPF (Módulo 11)
 */
export const isCpfValido = (cpf) => {
    if (!cpf)
        return false;
    const strCPF = String(cpf).replace(/\D/g, '');
    if (strCPF.length !== 11 || /^(\d)\1{10}$/.test(strCPF))
        return false;
    let soma = 0;
    let resto;
    for (let i = 1; i <= 9; i++) {
        soma += parseInt(strCPF.substring(i - 1, i), 10) * (11 - i);
    }
    resto = (soma * 10) % 11;
    if (resto === 10 || resto === 11)
        resto = 0;
    if (resto !== parseInt(strCPF.substring(9, 10), 10))
        return false;
    soma = 0;
    for (let i = 1; i <= 10; i++) {
        soma += parseInt(strCPF.substring(i - 1, i), 10) * (12 - i);
    }
    resto = (soma * 10) % 11;
    if (resto === 10 || resto === 11)
        resto = 0;
    if (resto !== parseInt(strCPF.substring(10, 11), 10))
        return false;
    return true;
};
/**
 * Validação de CNPJ (Suporte a numérico clássico ou alfanumérico da IN RFB 2.229/2024)
 */
export const isCnpjValido = (cnpj) => {
    if (!cnpj)
        return false;
    const limpo = String(cnpj).toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (limpo.length !== 14)
        return false;
    // Se for puramente numérico, valida dígitos verificadores clássicos
    if (/^\d{14}$/.test(limpo)) {
        if (/^(\d)\1{13}$/.test(limpo))
            return false;
        let tamanho = 12;
        let numeros = limpo.substring(0, tamanho);
        const digitos = limpo.substring(tamanho);
        let soma = 0;
        let pos = tamanho - 7;
        for (let i = tamanho; i >= 1; i--) {
            soma += parseInt(numeros.charAt(tamanho - i), 10) * pos--;
            if (pos < 2)
                pos = 9;
        }
        let resultado = soma % 11 < 2 ? 0 : 11 - (soma % 11);
        if (resultado !== parseInt(digitos.charAt(0), 10))
            return false;
        tamanho = 13;
        numeros = limpo.substring(0, tamanho);
        soma = 0;
        pos = tamanho - 7;
        for (let i = tamanho; i >= 1; i--) {
            soma += parseInt(numeros.charAt(tamanho - i), 10) * pos--;
            if (pos < 2)
                pos = 9;
        }
        resultado = soma % 11 < 2 ? 0 : 11 - (soma % 11);
        if (resultado !== parseInt(digitos.charAt(1), 10))
            return false;
        return true;
    }
    // Se contiver letras (CNPJ Alfanumérico da Receita Federal):
    // As 12 primeiras posições são alfanuméricas e as 2 últimas são os dígitos verificadores
    return /^[A-Z0-9]{12}\d{2}$/.test(limpo);
};
/**
 * Validação de e-mail com regex padrão RFC 5322 simplificada
 */
export const isEmailValido = (email) => {
    if (!email)
        return false;
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(String(email).trim().toLowerCase());
};
/**
 * Validação de telefone (10 ou 11 dígitos)
 */
export const isTelefoneValido = (telefone) => {
    if (!telefone)
        return false;
    const digitos = String(telefone).replace(/\D/g, '');
    return digitos.length >= 10 && digitos.length <= 11;
};
/**
 * Validação combinada CPF / CNPJ (campos vazios são aceitos como opcionais)
 */
export const validarDocumento = (doc, tipoPessoa = 'pf') => {
    if (!doc)
        return true;
    if (tipoPessoa === 'pj') {
        return isCnpjValido(doc);
    }
    return isCpfValido(doc);
};
//# sourceMappingURL=validators.js.map