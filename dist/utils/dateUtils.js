// src/utils/dateUtils.ts
/**
 * Formata data ISO (YYYY-MM-DD ou ISO String ou Date) para exibição brasileira (DD/MM/YYYY)
 */
export const formatarData = (data, fallback = 'Não informado') => {
    if (!data)
        return fallback;
    if (typeof data === 'string' && data.includes('/')) {
        return data;
    }
    try {
        if (typeof data === 'string') {
            const limpo = data.split('T')[0];
            const parts = limpo.split('-');
            if (parts.length === 3) {
                const [ano, mes, dia] = parts;
                if (ano && mes && dia) {
                    return `${dia.padStart(2, '0')}/${mes.padStart(2, '0')}/${ano}`;
                }
            }
        }
        const d = new Date(data);
        if (isNaN(d.getTime()))
            return fallback;
        const dia = String(d.getDate()).padStart(2, '0');
        const mes = String(d.getMonth() + 1).padStart(2, '0');
        const ano = d.getFullYear();
        return `${dia}/${mes}/${ano}`;
    }
    catch {
        return 'Data inválida';
    }
};
/**
 * Formata data e hora para DD/MM/YYYY às HH:mm.
 */
export const formatarDataHora = (dateString, fallback = 'Não informada') => {
    if (!dateString)
        return fallback;
    try {
        const d = new Date(dateString);
        if (isNaN(d.getTime()))
            return fallback;
        const dia = String(d.getDate()).padStart(2, '0');
        const mes = String(d.getMonth() + 1).padStart(2, '0');
        const ano = d.getFullYear();
        const hora = String(d.getHours()).padStart(2, '0');
        const min = String(d.getMinutes()).padStart(2, '0');
        return `${dia}/${mes}/${ano} às ${hora}:${min}`;
    }
    catch {
        return fallback;
    }
};
/**
 * Formata data por extenso: "26 de abril de 2026".
 */
export const formatarDataExtenso = (dateString, fallback = 'Não informada') => {
    if (!dateString)
        return fallback;
    try {
        const d = new Date(dateString);
        if (isNaN(d.getTime()))
            return fallback;
        return new Intl.DateTimeFormat('pt-BR', {
            day: 'numeric',
            month: 'long',
            year: 'numeric',
        }).format(d);
    }
    catch {
        return fallback;
    }
};
/**
 * Retorna Mês por Extenso e Ano (ex: 'Março 2026')
 */
export const formatarMesAno = (mes, ano) => {
    try {
        const data = new Date(ano, mes - 1, 1);
        const nomeMes = data.toLocaleString('pt-BR', { month: 'long' });
        const mesFormatado = nomeMes.charAt(0).toUpperCase() + nomeMes.slice(1);
        return `${mesFormatado} ${ano}`;
    }
    catch {
        return `${mes}/${ano}`;
    }
};
/**
 * Converte data formatada em BR ('DD/MM/YYYY') para SQL / ISO ('YYYY-MM-DD')
 */
export const converterDataParaSQL = (dataStr) => {
    if (!dataStr)
        return '';
    const partes = dataStr.trim().split('/');
    if (partes.length !== 3)
        return '';
    const [dia, mes, ano] = partes;
    if (dia.length !== 2 || mes.length !== 2 || ano.length !== 4)
        return '';
    const dataISO = `${ano}-${mes}-${dia}`;
    const dataObj = new Date(dataISO + 'T12:00:00Z');
    if (isNaN(dataObj.getTime()))
        return '';
    if (dataObj.toISOString().startsWith(dataISO)) {
        return dataISO;
    }
    return '';
};
//# sourceMappingURL=dateUtils.js.map