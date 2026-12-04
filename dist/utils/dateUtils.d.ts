/**
 * Formata data ISO (YYYY-MM-DD ou ISO String ou Date) para exibição brasileira (DD/MM/YYYY)
 */
export declare const formatarData: (data?: string | Date | null, fallback?: string) => string;
/**
 * Formata data e hora para DD/MM/YYYY às HH:mm.
 */
export declare const formatarDataHora: (dateString?: string | Date | null, fallback?: string) => string;
/**
 * Formata data por extenso: "26 de abril de 2026".
 */
export declare const formatarDataExtenso: (dateString?: string | Date | null, fallback?: string) => string;
/**
 * Retorna Mês por Extenso e Ano (ex: 'Março 2026')
 */
export declare const formatarMesAno: (mes: number, ano: number) => string;
/**
 * Converte data formatada em BR ('DD/MM/YYYY') para SQL / ISO ('YYYY-MM-DD')
 */
export declare const converterDataParaSQL: (dataStr: string | null | undefined) => string;
//# sourceMappingURL=dateUtils.d.ts.map