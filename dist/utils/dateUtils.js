// src/utils/dateUtils.ts
/**
 * Formata data ISO (YYYY-MM-DD ou ISO String) para exibição brasileira (DD/MM/YYYY)
 */
export const formatarData = (data) => {
    if (!data)
        return 'Não informado';
    try {
        const limpo = data.split('T')[0];
        const [ano, mes, dia] = limpo.split('-');
        if (!ano || !mes || !dia)
            return data;
        return `${dia.padStart(2, '0')}/${mes.padStart(2, '0')}/${ano}`;
    }
    catch {
        return 'Data inválida';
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