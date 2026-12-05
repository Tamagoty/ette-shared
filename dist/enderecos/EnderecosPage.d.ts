import React from 'react';
import type { EnderecoBase, MoradorBase } from '../adapters/enderecoAdapter.js';
import type { EnderecosDataProvider } from './types.js';
export interface EnderecosPageProps {
    provider: EnderecosDataProvider;
    /** Quantidade de itens por página no scroll infinito (padrão: 24) */
    itensPorPagina?: number;
    /** Placeholder do campo de busca */
    searchPlaceholder?: string;
    /** Texto exibido durante o carregamento inicial */
    loadingText?: string;
    /** Texto exibido quando nenhum endereço é encontrado */
    emptyText?: string;
    /** Exibe filtro de "removidos" na gaveta de moradores */
    suportarRemovidos?: boolean;
    /** Exibe filtros de telefone na gaveta de moradores */
    suportarFiltroTelefone?: boolean;
    /** Callback ao clicar no nome de um morador na gaveta */
    onAbrirPerfilMorador?: (morador: MoradorBase) => void | Promise<void>;
    /** Callback ao clicar em Notificar (quando não usar renderNotificacao) */
    onNotificarMoradores?: (moradoresSelecionados: MoradorBase[], endereco: EnderecoBase) => void;
    /** Slot opcional para renderizar gaveta/modal de notificação em massa */
    renderNotificacao?: (params: {
        isOpen: boolean;
        onClose: () => void;
        moradoresSelecionados: MoradorBase[];
        endereco: EnderecoBase;
    }) => React.ReactNode;
    /** Incrementar para forçar recarregamento da gaveta de moradores */
    moradoresRefreshKey?: number;
}
export declare const EnderecosPage: React.FC<EnderecosPageProps>;
export default EnderecosPage;
//# sourceMappingURL=EnderecosPage.d.ts.map