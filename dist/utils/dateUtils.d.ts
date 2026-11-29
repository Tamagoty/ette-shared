/**
 * Formata data ISO (YYYY-MM-DD ou ISO String) para exibição brasileira (DD/MM/YYYY)
 */
export declare const formatarData: (data: string | null | undefined) => string;
/**
 * Retorna Mês por Extenso e Ano (ex: 'Março 2026')
 */
export declare const formatarMesAno: (mes: number, ano: number) => string;
/**
 * Converte data formatada em BR ('DD/MM/YYYY') para SQL / ISO ('YYYY-MM-DD')
 */
export declare const converterDataParaSQL: (dataStr: string | null | undefined) => string;
//# sourceMappingURL=dateUtils.d.ts.map