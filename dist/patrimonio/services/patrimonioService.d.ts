import type { PatrimonioBem, PatrimonioCategoria, PatrimonioLocal, PatrimonioMovimentacao, PatrimonioManutencao, PatrimonioInventario, PatrimonioInventarioItem, PatrimonioLancamento, TipoLancamentoPatrimonio } from '../types/index.js';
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
     * Obtém detalhes completos de um bem com manutenções, lançamentos operacionais e histórico de movimentações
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
    /**
     * Lista lançamentos de custos e operações (abastecimento, manutenção, mão de obra, uso, etc.)
     */
    listarLancamentos(supabase: any, bem_id: string, filtros?: {
        tipo?: TipoLancamentoPatrimonio | "todos";
    }): Promise<PatrimonioLancamento[]>;
    /**
     * Registra ou atualiza um lançamento operacional/custo em um bem patrimonial.
     * Opcionalmente atualiza automaticamente o horímetro/hodômetro no `atributos_especificos` do bem.
     */
    registrarLancamento(supabase: any, lancamento: Partial<PatrimonioLancamento>, options?: {
        atualizarMedidorNoBem?: boolean;
    }): Promise<PatrimonioLancamento>;
    /**
     * Exclui um lançamento operacional/custo
     */
    excluirLancamento(supabase: any, id: string): Promise<void>;
    /**
     * Vincula uma referência externa (ex: ID de uma despesa ou compra do sistema hospedeiro) a um lançamento
     */
    vincularReferenciaExterna(supabase: any, lancamentoId: string, referencia: {
        origem_sistema: string;
        referencia_externa_id: string;
        referencia_externa_tipo?: string;
    }): Promise<PatrimonioLancamento>;
};
//# sourceMappingURL=patrimonioService.d.ts.map