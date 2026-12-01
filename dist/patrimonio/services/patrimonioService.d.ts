import type { PatrimonioBem, PatrimonioCategoria, PatrimonioLocal, PatrimonioMovimentacao, PatrimonioManutencao, PatrimonioInventario, PatrimonioInventarioItem } from '../types/index.js';
export interface FiltrosBens {
    categoria_id?: string;
    status?: string;
    local_id?: string;
    busca?: string;
    empresa_id?: string | null;
}
export declare const patrimonioService: {
    /**
     * Lista todos os bens patrimoniais aplicando filtros e relacionamentos
     */
    listarBens(supabase: any, filtros?: FiltrosBens): Promise<PatrimonioBem[]>;
    /**
     * Obtém detalhes completos de um bem com manutenções e histórico de movimentações
     */
    obterBemPorId(supabase: any, id: string): Promise<PatrimonioBem | null>;
    /**
     * Obtém um bem patrimonial buscando pelo código de tombamento (usado no leitor de QR Code)
     */
    obterBemPorCodigo(supabase: any, codigo: string): Promise<PatrimonioBem | null>;
    /**
     * Cadastra ou atualiza um bem patrimonial
     */
    salvarBem(supabase: any, bem: Partial<PatrimonioBem>): Promise<PatrimonioBem>;
    /**
     * Helper para extrair o caminho/nome do arquivo salvo no Supabase Storage a partir de sua URL pública
     */
    extrairNomeArquivoStorage(url?: string | null, bucket?: string): string | null;
    /**
     * Remove uma foto do Supabase Storage se ela pertencer ao bucket configurado
     */
    removerFotoStorage(supabase: any, url?: string | null, bucket?: string): Promise<void>;
    /**
     * Faz upload de uma foto para o Supabase Storage e retorna a URL pública gerada
     */
    uploadFotoStorage(supabase: any, file: File | Blob, prefixo?: string, bucket?: string): Promise<string>;
    /**
     * Exclui um bem patrimonial e remove sua foto do bucket caso exista
     */
    excluirBem(supabase: any, id: string, fotoUrl?: string, bucket?: string): Promise<void>;
    /**
     * Gera o próximo código patrimonial sequencial formatado (ex: PAT-2026-0001)
     */
    gerarProximoCodigoPatrimonio(supabase: any, prefixo?: string): Promise<string>;
    /**
     * Lista todas as categorias cadastradas
     */
    listarCategorias(supabase: any): Promise<PatrimonioCategoria[]>;
    /**
     * Lista todos os locais de alocação de patrimônio
     */
    listarLocais(supabase: any, empresa_id?: string | null): Promise<PatrimonioLocal[]>;
    /**
     * Salva um local físico
     */
    salvarLocal(supabase: any, local: Partial<PatrimonioLocal>): Promise<PatrimonioLocal>;
    /**
     * Registra uma movimentação (transferência de local, troca de responsável, mudança de status ou baixa)
     */
    registrarMovimentacao(supabase: any, movimentacao: Partial<PatrimonioMovimentacao>, atualizarBem?: boolean): Promise<PatrimonioMovimentacao>;
    /**
     * Registra uma manutenção ou melhoria capitalizável
     */
    registrarManutencao(supabase: any, manutencao: Partial<PatrimonioManutencao>): Promise<PatrimonioManutencao>;
    /**
     * Lista as manutenções de um determinado bem
     */
    listarManutencoes(supabase: any, bem_id: string): Promise<PatrimonioManutencao[]>;
    /**
     * Lista histórico de movimentações de um determinado bem
     */
    listarMovimentacoes(supabase: any, bem_id: string): Promise<PatrimonioMovimentacao[]>;
    /**
     * Cria ou atualiza uma campanha de auditoria/inventário físico
     */
    salvarInventario(supabase: any, inventario: Partial<PatrimonioInventario>): Promise<PatrimonioInventario>;
    /**
     * Registra a conferência de um bem durante auditoria de inventário
     */
    conferirItemInventario(supabase: any, inventario_id: string, bem_id: string, dadosConferencia: {
        local_encontrado_id?: string | null;
        houve_divergencia_local?: boolean;
        condicao_encontrada?: string;
        conferido_por?: string;
        observacoes?: string;
    }): Promise<PatrimonioInventarioItem>;
};
//# sourceMappingURL=patrimonioService.d.ts.map