import type { PatrimonioBem, CalculoDepreciacaoResult, ProjecaoDepreciacaoItem } from '../types/index.js';
/**
 * Calcula a diferença em meses completos entre duas datas.
 */
export declare function diferencaEmMeses(dataInicio: Date, dataFim: Date): number;
/**
 * Realiza o cálculo contábil e gerencial de depreciação de um bem patrimonial
 * em conformidade com as normas do CPC 27 (IAS 16) e Instrução Normativa RFB nº 1700/2017.
 */
export declare function calcularDepreciacao(bem: PatrimonioBem, dataReferencia?: Date | string): CalculoDepreciacaoResult;
/**
 * Gera a projeção mês a mês da depreciação futura até a liquidação contábil ou limite de meses.
 */
export declare function projetarDepreciacao(bem: PatrimonioBem, totalMeses?: number, dataInicioRef?: Date | string): ProjecaoDepreciacaoItem[];
/**
 * Simula o impacto financeiro de uma reforma ou melhoria capitalizável (Capex) no bem.
 */
export declare function simularImpactoMelhoria(bem: PatrimonioBem, valorMelhoria: number, extensaoVidaUtilMeses?: number): CalculoDepreciacaoResult;
//# sourceMappingURL=depreciacaoEngine.d.ts.map