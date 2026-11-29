// src/utils/formatters.ts

/**
 * Formata CPF: 000.000.000-00
 */
export const formatarCPF = (cpfUnmasked: string | number | null | undefined): string => {
  if (!cpfUnmasked && cpfUnmasked !== 0) return '';
  let v = String(cpfUnmasked).replace(/\D/g, '');
  if (v.length > 11) v = v.slice(0, 11);

  if (v.length <= 3) return v;
  if (v.length <= 6) return `${v.slice(0, 3)}.${v.slice(3)}`;
  if (v.length <= 9) return `${v.slice(0, 3)}.${v.slice(3, 6)}.${v.slice(6)}`;
  return `${v.slice(0, 3)}.${v.slice(3, 6)}.${v.slice(6, 9)}-${v.slice(9)}`;
};

// Alias para manter compatibilidade com nomes antigos
export const formatCPF = formatarCPF;

/**
 * Formata CNPJ: XX.XXX.XXX/XXXX-99
 * Suporta modelo tradicional ou alfanumérico da Receita Federal (IN RFB 2.229/2024)
 */
export const mascaraCNPJ = (value?: string | number | null): string => {
  if (!value && value !== 0) return '';
  const limpo = String(value).toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 14);

  if (limpo.length <= 2) return limpo;
  if (limpo.length <= 5) return `${limpo.slice(0, 2)}.${limpo.slice(2)}`;
  if (limpo.length <= 8) return `${limpo.slice(0, 2)}.${limpo.slice(2, 5)}.${limpo.slice(5)}`;
  if (limpo.length <= 12) return `${limpo.slice(0, 2)}.${limpo.slice(2, 5)}.${limpo.slice(5, 8)}/${limpo.slice(8)}`;
  return `${limpo.slice(0, 2)}.${limpo.slice(2, 5)}.${limpo.slice(5, 8)}/${limpo.slice(8, 12)}-${limpo.slice(12)}`;
};

export const formatarCNPJ = mascaraCNPJ;

/**
 * Formata dinamicamente documento CPF ou CNPJ (numérico ou alfanumérico)
 */
export const mascaraCPFouCNPJ = (value?: string | number | null): string => {
  if (!value && value !== 0) return '';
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
export const formatarCEP = (cepUnmasked: string | null | undefined): string => {
  if (!cepUnmasked) return '';
  const digitos = String(cepUnmasked).replace(/\D/g, '').slice(0, 8);
  if (digitos.length !== 8) return digitos;
  return digitos.replace(/^(\d{5})(\d{3})$/, '$1-$2');
};

/**
 * Formata Celular / Telefone: (00) 90000-0000 ou (00) 0000-0000
 */
export const formatarCelular = (celUnmasked: string | null | undefined): string => {
  if (!celUnmasked) return '';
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
export const formatarMoedaBR = (valor: number): string => {
  if (isNaN(valor)) return 'R$ 0,00';
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(valor);
};

/**
 * Retorna base inteira e centavos separados para design refinado
 */
export const formatarMoedaBR_Separado = (valor: number): { base: string; centavos: string } => {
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
export const converterMoedaParaNumero = (valorStr: string | null | undefined): number => {
  if (!valorStr) return 0;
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
export const aplicarMascara = (valor: string, mascara: (valor: string) => string): string => {
  return mascara(valor);
};
