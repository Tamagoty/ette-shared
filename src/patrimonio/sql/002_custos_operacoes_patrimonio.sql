-- ============================================================================
-- MIGRATION 002 (@ette/shared/patrimonio): CUSTOS, OPERACOES, ABASTECIMENTO,
-- MAO DE OBRA, MOTORISTA/OPERADOR E PONTE COM FINANCEIRO EXTERNO
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.patrimonio_lancamentos (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  bem_id UUID REFERENCES public.patrimonio_bens(id) ON DELETE CASCADE NOT NULL,

  -- Classificacao do lancamento
  -- 'manutencao_preventiva' | 'manutencao_corretiva' | 'abastecimento'
  -- 'mao_de_obra' | 'pecas' | 'seguro_imposto' | 'melhoria_capex' | 'uso_operacao' | 'outro'
  tipo VARCHAR(40) NOT NULL DEFAULT 'manutencao_preventiva',
  titulo VARCHAR(180) NOT NULL,
  descricao TEXT,
  data_lancamento DATE NOT NULL DEFAULT CURRENT_DATE,

  -- Quantidade e valores
  quantidade NUMERIC(12,3),
  unidade VARCHAR(20), -- 'L', 'h', 'km', 'un', 'diaria'
  valor_unitario NUMERIC(12,4),
  custo_total NUMERIC(14,2) NOT NULL DEFAULT 0.00,

  -- Impacto contabil (CAPEX / CPC 27)
  agrega_valor_ao_bem BOOLEAN DEFAULT false,
  extensao_vida_util_meses INT DEFAULT 0,

  -- Pessoas / Operacao (Motorista, Operador, Tecnico, Fornecedor)
  operador_id UUID,
  operador_nome VARCHAR(150),
  fornecedor_id UUID,
  fornecedor_nome VARCHAR(150),

  -- Medidor (Horimetro / Hodometro) e revisao
  leitura_medidor NUMERIC(12,1),
  unidade_medidor VARCHAR(20), -- 'horas', 'km', 'ciclos'
  proxima_revisao_data DATE,
  proxima_revisao_leitura NUMERIC(12,1),

  -- Ponte de integracao com sistemas hospedeiros (Financeiro, OS, Compras)
  origem_sistema VARCHAR(60),
  referencia_externa_id VARCHAR(120),
  referencia_externa_tipo VARCHAR(60), -- 'despesa', 'compra', 'ordem_servico', 'viagem'
  centro_custo_id UUID,

  status VARCHAR(30) DEFAULT 'concluido', -- 'agendado', 'em_andamento', 'concluido', 'cancelado'
  comprovante_url TEXT,
  metadados JSONB DEFAULT '{}'::jsonb,
  empresa_id UUID,

  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_patrimonio_lanc_bem ON public.patrimonio_lancamentos(bem_id);
CREATE INDEX IF NOT EXISTS idx_patrimonio_lanc_tipo ON public.patrimonio_lancamentos(tipo);
CREATE INDEX IF NOT EXISTS idx_patrimonio_lanc_data ON public.patrimonio_lancamentos(data_lancamento DESC);
CREATE INDEX IF NOT EXISTS idx_patrimonio_lanc_operador ON public.patrimonio_lancamentos(operador_id);
CREATE INDEX IF NOT EXISTS idx_patrimonio_lanc_ref_ext ON public.patrimonio_lancamentos(referencia_externa_id);
CREATE INDEX IF NOT EXISTS idx_patrimonio_lanc_meta_gin ON public.patrimonio_lancamentos USING gin (metadados);

ALTER TABLE public.patrimonio_lancamentos ENABLE ROW LEVEL SECURITY;

DO $$
BEGIN
  DROP POLICY IF EXISTS "patrimonio_lancamentos_all_auth" ON public.patrimonio_lancamentos;
  CREATE POLICY "patrimonio_lancamentos_all_auth"
    ON public.patrimonio_lancamentos
    FOR ALL
    TO authenticated
    USING (true)
    WITH CHECK (true);
END $$;
