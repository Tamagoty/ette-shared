import type { PontoDiaCalculado, PontoJornada, PontoOcorrencia, PontoRegistro, PontoResumoMensal } from '../types/index.js';
/** Converte minutos (positivos ou negativos) em string formatada, ex: "+01:30", "-00:15", "08:00" */
export declare function formatarMinutosHHMM(minutos: number, comSinal?: boolean): string;
/** Extrai minutos desde 00:00 a partir de uma string ISO ou HH:mm */
export declare function extrairMinutosDoDia(horario: string): number;
/** Formata um timestamp ISO ou HH:mm para exibição "HH:mm" */
export declare function formatarHoraCurta(horario: string): string;
/** Gera todas as datas YYYY-MM-DD de uma competência YYYY-MM */
export declare function listarDiasCompetencia(competencia: string): string[];
/** Calcula o espelho de um único dia */
export declare function calcularDiaPonto(params: {
    data: string;
    registros: PontoRegistro[];
    ocorrencia?: PontoOcorrencia | null;
    jornada?: PontoJornada | null;
    valorDiariaColaborador?: number | null;
    hojeISO?: string;
}): PontoDiaCalculado;
/** Consolida o espelho mensal completo de um colaborador */
export declare function calcularEspelhoMensal(params: {
    competencia: string;
    registros: PontoRegistro[];
    ocorrencias: PontoOcorrencia[];
    jornada?: PontoJornada | null;
    valorDiariaColaborador?: number | null;
    salarioBase?: number | null;
    hojeISO?: string;
}): PontoResumoMensal;
//# sourceMappingURL=pontoEngine.d.ts.map