// src/utils/formatters.ts
/**
 * Formata CPF: 000.000.000-00
 */
export const formatarCPF = (cpfUnmasked) => {
    if (!cpfUnmasked && cpfUnmasked !== 0)
        return '';
    let v = String(cpfUnmasked).replace(/\D/g, '');
    if (v.length > 11)
        v = v.slice(0, 11);
    if (v.length <= 3)
        return v;
    if (v.length <= 6)
        return `${v.slice(0, 3)}.${v.slice(3)}`;
    if (v.length <= 9)
        return `${v.slice(0, 3)}.${v.slice(3, 6)}.${v.slice(6)}`;
    return `${v.slice(0, 3)}.${v.slice(3, 6)}.${v.slice(6, 9)}-${v.slice(9)}`;
};
// Alias para manter compatibilidade com nomes antigos
export const formatCPF = formatarCPF;
/**
 * Formata CNPJ: XX.XXX.XXX/XXXX-99
 * Suporta modelo tradicional ou alfanumérico da Receita Federal (IN RFB 2.229/2024)
 */
export const mascaraCNPJ = (value) => {
    if (!value && value !== 0)
        return '';
    const limpo = String(value).toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 14);
    if (limpo.length <= 2)
        return limpo;
    if (limpo.length <= 5)
        return `${limpo.slice(0, 2)}.${limpo.slice(2)}`;
    if (limpo.length <= 8)
        return `${limpo.slice(0, 2)}.${limpo.slice(2, 5)}.${limpo.slice(5)}`;
    if (limpo.length <= 12)
        return `${limpo.slice(0, 2)}.${limpo.slice(2, 5)}.${limpo.slice(5, 8)}/${limpo.slice(8)}`;
    return `${limpo.slice(0, 2)}.${limpo.slice(2, 5)}.${limpo.slice(5, 8)}/${limpo.slice(8, 12)}-${limpo.slice(12)}`;
};
export const formatarCNPJ = mascaraCNPJ;
/**
 * Formata dinamicamente documento CPF ou CNPJ (numérico ou alfanumérico)
 */
export const mascaraCPFouCNPJ = (value) => {
    if (!value && value !== 0)
        return '';
    const limpo = String(value).toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (limpo.length > 11 || /[A-Z]/.test(limpo)) {
        return mascaraCNPJ(limpo);
    }
    return formatarCPF(limpo);
};
export const formatarDocumento = mascaraCPFouCNPJ;
/**
 * Formata CEP: 00000-000
 */
export const formatarCEP = (cepUnmasked) => {
    if (!cepUnmasked)
        return '';
    const digitos = String(cepUnmasked).replace(/\D/g, '').slice(0, 8);
    if (digitos.length !== 8)
        return digitos;
    return digitos.replace(/^(\d{5})(\d{3})$/, '$1-$2');
};
/**
 * Formata Celular / Telefone: (00) 90000-0000 ou (00) 0000-0000
 */
export const formatarCelular = (celUnmasked) => {
    if (!celUnmasked)
        return '';
    const digitos = String(celUnmasked).replace(/\D/g, '');
    if (digitos.length === 11) {
        return digitos.replace(/^(\d{2})(\d{1})(\d{4})(\d{4})$/, '($1) $2.$3-$4');
    }
    if (digitos.length === 10) {
        return digitos.replace(/^(\d{2})(\d{4})(\d{4})$/, '($1) $2-$3');
    }
    return String(celUnmasked);
};
export const formatarTelefone = formatarCelular;
/**
 * Formata número em Real Brasileiro (R$ 1.234,56)
 */
export const formatarMoedaBR = (valor) => {
    if (isNaN(valor))
        return 'R$ 0,00';
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(valor);
};
/**
 * Retorna base inteira e centavos separados para design refinado
 */
export const formatarMoedaBR_Separado = (valor) => {
    const formatado = formatarMoedaBR(valor);
    const partes = formatado.split(',');
    if (partes.length === 2) {
        return { base: partes[0], centavos: ',' + partes[1] };
    }
    return { base: formatado, centavos: '' };
};
/**
 * Converte string formatada em Real ('R$ 1.250,50') para número (1250.50)
 */
export const converterMoedaParaNumero = (valorStr) => {
    if (!valorStr)
        return 0;
    const valorLimpo = String(valorStr)
        .replace('R$', '')
        .replace(/\./g, '')
        .replace(',', '.')
        .trim();
    const valorNum = parseFloat(valorLimpo);
    return isNaN(valorNum) ? 0 : valorNum;
};
/**
 * Aplica máscara genérica customizada
 */
export const aplicarMascara = (valor, mascara) => {
    return mascara(valor);
};
/**
 * Máscara progressiva de CPF: 000.000.000-00
 */
export const mascaraCPF = formatarCPF;
/**
 * Máscara progressiva de Telefone / Celular: (74) 9.9979-6574 ou (74) 3641-1234
 */
export const formatPhone = (value) => {
    if (!value && value !== 0)
        return '';
    let limpo = String(value).replace(/\D/g, '');
    if (limpo.startsWith('55') && limpo.length > 11) {
        limpo = limpo.substring(2);
    }
    if (limpo.startsWith('0') && limpo.length > 10) {
        limpo = limpo.substring(1);
    }
    if (limpo.length > 11)
        limpo = limpo.slice(0, 11);
    if (limpo.length <= 2)
        return limpo;
    if (limpo.length <= 6)
        return `(${limpo.slice(0, 2)}) ${limpo.slice(2)}`;
    if (limpo.length <= 10)
        return `(${limpo.slice(0, 2)}) ${limpo.slice(2, 6)}-${limpo.slice(6)}`;
    return `(${limpo.slice(0, 2)}) ${limpo.slice(2, 3)}.${limpo.slice(3, 7)}-${limpo.slice(7)}`;
};
export const mascaraCelular = formatPhone;
/**
 * Máscara progressiva de CEP com ponto: 44.910-365
 */
export const formatCEP = (value) => {
    if (!value && value !== 0)
        return '';
    const v = String(value).replace(/\D/g, '').slice(0, 8);
    if (v.length <= 2)
        return v;
    if (v.length <= 5)
        return `${v.slice(0, 2)}.${v.slice(2)}`;
    return `${v.slice(0, 2)}.${v.slice(2, 5)}-${v.slice(5)}`;
};
export const mascaraCEP = formatCEP;
/**
 * Formata contatos (Telefone/Celular com máscara, @instagram, @tiktok, @whatsapp ou celular, URLs)
 */
export const formatarHandleRedeSocial = (tipo, valor) => {
    if (!valor)
        return '';
    const limpo = valor.trim();
    if (tipo === 'celular' || tipo === 'telefone') {
        return formatPhone(limpo);
    }
    if (tipo === 'instagram' || tipo === 'tiktok') {
        if (limpo.length > 0 && !limpo.startsWith('@')) {
            return `@${limpo.replace(/\s+/g, '')}`;
        }
        return limpo.replace(/\s+/g, '');
    }
    if (tipo === 'whatsapp') {
        if (limpo.startsWith('@')) {
            return limpo.replace(/\s+/g, '');
        }
        if (/^[a-zA-Z]/.test(limpo)) {
            return `@${limpo.replace(/\s+/g, '')}`;
        }
        if (/^\d/.test(limpo) || /^\(\d/.test(limpo)) {
            return formatPhone(limpo);
        }
        return limpo;
    }
    if (tipo === 'site' || tipo === 'website') {
        if (limpo.length > 0 && !limpo.startsWith('http://') && !limpo.startsWith('https://')) {
            return `https://${limpo}`;
        }
        return limpo;
    }
    return limpo;
};
/**
 * Remove acentos e converte para minúsculas (útil para buscas locais)
 */
export const removerAcentos = (texto) => {
    if (!texto)
        return '';
    return String(texto)
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase();
};
/**
 * Sanitiza o nome do cliente removendo sufixos numéricos usados para diferenciar homônimos
 * Ex: "Pedro Exemplo (1)" -> "Pedro Exemplo"
 */
export const sanitizarNomeParaEnvio = (nome) => {
    if (!nome)
        return '';
    return nome
        .replace(/\s*(\(\s*\d+\s*\)|\[\s*\d+\s*\]|-\s*\d+|#\s*\d+)\s*$/gi, '')
        .trim();
};
/**
 * Retorna o primeiro nome sanitizado para mensagens
 */
export const extrairPrimeiroNome = (nome) => {
    const limpo = sanitizarNomeParaEnvio(nome);
    return limpo ? limpo.split(' ')[0] : '';
};
//# sourceMappingURL=formatters.js.map