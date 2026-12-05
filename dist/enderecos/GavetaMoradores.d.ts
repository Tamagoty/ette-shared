import React from 'react';
import type { EnderecoBase, MoradorBase } from '../adapters/enderecoAdapter.js';
export interface GavetaMoradoresProps {
    isOpen: boolean;
    onClose: () => void;
    endereco: EnderecoBase | null;
    listarMoradores: (enderecoId: string) => Promise<MoradorBase[]>;
    /** Exibe o filtro de "removidos" (usado quando o app possui flag solicitouRemocao) */
    suportarRemovidos?: boolean;
    /** Exibe filtros de telefone e seleção focada em notificação via WhatsApp */
    suportarFiltroTelefone?: boolean;
    /** Callback ao clicar no nome do morador para abrir ficha/edição */
    onAbrirPerfil?: (morador: MoradorBase) => void | Promise<void>;
    /** Callback opcional para ativar/inativar morador */
    onToggleStatus?: (morador: MoradorBase, novoStatusAtivo: boolean) => Promise<void>;
    /** Callback opcional para excluir morador */
    onExcluirMorador?: (morador: MoradorBase) => Promise<void>;
    /** Callback opcional ao clicar em "Notificar (N)" */
    onNotificar?: (moradoresSelecionados: MoradorBase[], endereco: EnderecoBase) => void;
    /** Slot opcional para renderizar gaveta/modal de notificação filho */
    renderNotificacao?: (params: {
        isOpen: boolean;
        onClose: () => void;
        moradoresSelecionados: MoradorBase[];
        endereco: EnderecoBase;
    }) => React.ReactNode;
    /** Incrementar para forçar recarregamento da lista de moradores */
    refreshKey?: number;
}
export declare const GavetaMoradores: React.FC<GavetaMoradoresProps>;
export default GavetaMoradores;
//# sourceMappingURL=GavetaMoradores.d.ts.map