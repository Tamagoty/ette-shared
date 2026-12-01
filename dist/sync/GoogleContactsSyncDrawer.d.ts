import React from 'react';
export interface GoogleContactsSyncDrawerProps {
    isOpen: boolean;
    onClose: () => void;
    onSuccess?: () => void;
    supabase: any;
    appName?: string;
    groupName?: string;
    entityLabel?: string;
    appIdKey?: string;
    tabelaPessoas?: string;
    tabelaConfiguracoes?: string;
    storageBucket?: string;
    /**
     * Quando `true`, inclui o ícone/emoji da tag no nome do marcador/grupo criado e buscado
     * no Google Contacts (ex: `"VIP ⭐"` em vez de `"VIP"`).
     * Padrão: `false` (mantém compatibilidade com apps que usam apenas o nome da tag no marcador).
     */
    incluirIconeNasTagsGoogle?: boolean;
    exportarDados: (...args: any[]) => Promise<{
        data: any[] | null;
        error: any;
    }>;
    buscarRelacionamentos?: (...args: any[]) => Promise<{
        data: any[] | null;
        error: any;
    }>;
    listarTags?: (...args: any[]) => Promise<{
        data: any[] | null;
        error: any;
    }>;
    getAvatarUrl?: (path: string | null) => string | null;
    atualizarFotoPerfil?: (pessoaId: string, blob: Blob, oldPath?: string | null) => Promise<{
        path: string | null;
        error: any;
    }>;
    adicionarRelacionamento?: (pessoaId: string, relacionadoId: string, tipo: string) => Promise<{
        error: any;
    }>;
    salvarPessoaCompleta?: (payload: any) => Promise<{
        data?: any;
        error: any;
    }>;
    renderFormDrawer?: (props: {
        isOpen: boolean;
        initialData: any;
        onClose: () => void;
        onSuccess: () => void;
    }) => React.ReactNode;
}
export declare const DEFAULT_TAG_EMOJIS: Record<string, string>;
export declare const isPhoneType: (tipo: string | null | undefined) => boolean;
export declare const isEmailType: (tipo: string | null | undefined) => boolean;
export default function GoogleContactsSyncDrawer({ isOpen, onClose, onSuccess, supabase, appName, groupName, entityLabel, appIdKey, tabelaPessoas, tabelaConfiguracoes, storageBucket, incluirIconeNasTagsGoogle, exportarDados, buscarRelacionamentos, listarTags, getAvatarUrl, atualizarFotoPerfil, adicionarRelacionamento, salvarPessoaCompleta, renderFormDrawer, }: GoogleContactsSyncDrawerProps): React.JSX.Element | null;
//# sourceMappingURL=GoogleContactsSyncDrawer.d.ts.map