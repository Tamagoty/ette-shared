import React from 'react';
import { type EnderecoBase } from '../adapters/enderecoAdapter.js';
export interface EnderecoFormValue {
    logradouroId?: string;
    cep: string;
    logradouro: string;
    bairro: string;
    numero: string;
    complemento: string;
    cidade: string;
    uf: string;
}
export interface FormEnderecoProps {
    value: EnderecoFormValue;
    onChange: (next: EnderecoFormValue) => void;
    /** Busca sugestões de logradouros já cadastrados no banco do app */
    onBuscarSugestoes?: (termo: string) => Promise<EnderecoBase[]>;
    /** Valores originais opcionais para exibir diff e botão de restaurar (ex: PC) */
    originalValues?: Partial<EnderecoFormValue>;
    /** Exibe dica orientando preenchimento de referência quando residência for S/N */
    showSemNumeroHint?: boolean;
    /** Callback opcional de notificação (para plugar react-hot-toast, etc.) */
    onNotify?: (message: string, type?: 'info' | 'error') => void;
    /** Trava edição de rua/bairro quando selecionado logradouro do banco ou CEP específico */
    lockOnSelect?: boolean;
    /** Ações extras renderizadas na linha do título "Endereço" (ex: tipo, principal, remover) */
    headerActions?: React.ReactNode;
    className?: string;
}
export declare const FormEndereco: React.FC<FormEnderecoProps>;
export default FormEndereco;
//# sourceMappingURL=FormEndereco.d.ts.map