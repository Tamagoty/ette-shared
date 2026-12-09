import React from 'react';
import type { EnderecoBase } from '../adapters/enderecoAdapter.js';
import { type PessoaDetalhesTab } from './components/PessoaDetalhesDrawer.js';
import type { PessoaCanonica, PessoasDataProvider, PessoasFeatureFlags } from './types.js';
export interface PessoasPageProps {
    provider: PessoasDataProvider;
    features?: PessoasFeatureFlags;
    itensPorPagina?: number;
    searchPlaceholder?: string;
    novoLabel?: string;
    loadingText?: string;
    emptyText?: string;
    /** Busca sugestões de logradouros para o FormEndereco interno */
    onBuscarSugestoesEndereco?: (termo: string) => Promise<EnderecoBase[]>;
    /** Busca empresas (PJ) cadastradas para vínculo profissional */
    onBuscarEmpresas?: (termo: string) => Promise<Array<{
        id: string;
        nome: string;
        apelido?: string | null;
        isEmpresaPropria?: boolean;
    }>>;
    /** Slot para ações extras na barra superior (ex: botão Google Sync, Exportar) */
    renderHeaderActions?: (ctx: {
        recarregar: () => void;
    }) => React.ReactNode;
    /** Slot para ações em lote quando cards/linhas estão selecionados via Avatar */
    renderSelectionActions?: (ctx: {
        selectedIds: string[];
        selectedPessoas: PessoaCanonica[];
        clearSelection: () => void;
        recarregar: () => void;
    }) => React.ReactNode;
    /** Badges extras no PessoaCard */
    renderExtraBadges?: (pessoa: PessoaCanonica) => React.ReactNode;
    /** Seções extras no PessoaFormDrawer */
    renderExtraFormSections?: (ctx: {
        pessoa: PessoaCanonica;
        onChange: (patch: Partial<PessoaCanonica>) => void;
    }) => React.ReactNode;
    /** Abas extras na PessoaDetalhesDrawer compartilhada */
    detalhesExtraTabs?: PessoaDetalhesTab[];
    /** Seções extras na aba Cadastro da PessoaDetalhesDrawer compartilhada */
    renderExtraDetalhesSections?: (pessoa: PessoaCanonica) => React.ReactNode;
    /** Válvula de escape: substitui a PessoaDetalhesDrawer padrão por uma gaveta customizada */
    renderDetalhesDrawer?: (ctx: {
        isOpen: boolean;
        pessoa: PessoaCanonica | null;
        onClose: () => void;
        onEditar: (pessoa: PessoaCanonica) => void;
        recarregar: () => void;
    }) => React.ReactNode;
    /** Permite abrir a ficha de detalhes de um ID específico vindo de outra rota (ex: EnderecosPage) */
    abrirDetalhesId?: string | null;
    onLimparAbrirDetalhesId?: () => void;
    /** Chave incremental opcional para forçar recarregamento externo de tags e pessoas */
    refreshKey?: number;
}
export declare const PessoasPage: React.FC<PessoasPageProps>;
export default PessoasPage;
//# sourceMappingURL=PessoasPage.d.ts.map