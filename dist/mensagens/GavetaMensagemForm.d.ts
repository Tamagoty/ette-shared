import React from 'react';
import type { ModeloMensagemBase, VariavelMensagem, BlocoEspecialMensagem } from './types.js';
export interface GavetaMensagemFormProps<T extends ModeloMensagemBase = ModeloMensagemBase> {
    isOpen: boolean;
    onClose: () => void;
    modeloInicial?: Partial<T> | null;
    onSalvar: (modelo: Partial<T>) => Promise<T | void>;
    onSucesso: () => void;
    /** Lista de variáveis clicáveis para inserção na posição do cursor */
    variaveis?: VariavelMensagem[];
    /** Blocos especiais / condicionais clicáveis (opcional) */
    blocosEspeciais?: BlocoEspecialMensagem[];
    placeholderNome?: string;
    placeholderConteudo?: string;
}
export declare function GavetaMensagemForm<T extends ModeloMensagemBase = ModeloMensagemBase>({ isOpen, onClose, modeloInicial, onSalvar, onSucesso, variaveis, blocosEspeciais, placeholderNome, placeholderConteudo, }: GavetaMensagemFormProps<T>): React.ReactPortal;
//# sourceMappingURL=GavetaMensagemForm.d.ts.map