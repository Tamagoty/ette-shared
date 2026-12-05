import React from 'react';
import { type EnderecoBase } from '../adapters/enderecoAdapter.js';
import type { AtualizarLogradouroPayload } from './types.js';
export interface ModalEditarLogradouroProps {
    endereco: EnderecoBase;
    onClose: () => void;
    onSave: (id: string, payload: AtualizarLogradouroPayload) => Promise<void>;
    onSuccess?: (payload: AtualizarLogradouroPayload) => void;
}
export declare const ModalEditarLogradouro: React.FC<ModalEditarLogradouroProps>;
export default ModalEditarLogradouro;
//# sourceMappingURL=ModalEditarLogradouro.d.ts.map