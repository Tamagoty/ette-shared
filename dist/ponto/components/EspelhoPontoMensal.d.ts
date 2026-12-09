import React from 'react';
import type { PontoDiaCalculado, PontoResumoMensal } from '../types/index.js';
export interface EspelhoPontoMensalProps {
    resumo: PontoResumoMensal;
    bloqueado?: boolean;
    suportarDiaristas?: boolean;
    diasProcessando?: Set<string>;
    onEditarDia: (dia: PontoDiaCalculado) => void;
    onLancarJustificativa: (data: string) => void;
    onLancarDiariaRapida?: (data: string, tipo: 'diaria' | 'meia_diaria') => void;
    onExcluirRegistrosDia?: (data: string) => void;
    onExcluirOcorrencia?: (ocorrenciaId: string) => void;
}
export declare const EspelhoPontoMensal: React.FC<EspelhoPontoMensalProps>;
//# sourceMappingURL=EspelhoPontoMensal.d.ts.map