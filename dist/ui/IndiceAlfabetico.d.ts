import React from 'react';
export interface IndiceAlfabeticoProps {
    letraAtiva: string | null;
    letrasDisponiveis?: string[];
    onSelecionarLetra: (letra: string | null) => void;
}
/**
 * Régua alfabética vertical A–Z estilo agenda de smartphone.
 * Permite clique ou arraste contínuo (touch/mouse) com preview flutuante.
 */
export declare const IndiceAlfabetico: React.FC<IndiceAlfabeticoProps>;
export default IndiceAlfabetico;
//# sourceMappingURL=IndiceAlfabetico.d.ts.map