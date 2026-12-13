-- ============================================================================
-- MÓDULO DE FOLHA DE PONTO (@ette/shared/ponto) - EXTENSÃO ADIANTAMENTOS
-- Tabela de adiantamentos de salário (vales + rollover de excedente) e colunas
-- financeiras no fechamento mensal.
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.ponto_adiantamentos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  pessoa_id UUID NOT NULL REFERENCES public.pessoas(id) ON DELETE CASCADE,
  competencia TEXT NOT NULL, -- Formato YYYY-MM
  data_adiantamento DATE NOT NULL DEFAULT CURRENT_DATE,
  valor NUMERIC(12, 2) NOT NULL CHECK (valor > 0),
  forma_pagamento TEXT NOT NULL DEFAULT 'pix',
  observacao TEXT,
  status TEXT NOT NULL DEFAULT 'pago'
    CHECK (status IN ('pendente', 'pago', 'descontado', 'cancelado')),
  eh_saldo_anterior BOOLEAN NOT NULL DEFAULT false,
  origem_fechamento_id UUID REFERENCES public.ponto_fechamentos(id) ON DELETE SET NULL,
  fatura_id UUID,
  criado_por UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_ponto_adiantamentos_pessoa_comp
  ON public.ponto_adiantamentos(pessoa_id, competencia, status);

CREATE INDEX IF NOT EXISTS idx_ponto_adiantamentos_origem_fechamento
  ON public.ponto_adiantamentos(origem_fechamento_id)
  WHERE origem_fechamento_id IS NOT NULL;

ALTER TABLE public.ponto_fechamentos
  ADD COLUMN IF NOT EXISTS valor_remunerado NUMERIC(12, 2) NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS valor_adiantamentos NUMERIC(12, 2) NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS valor_liquido_pagar NUMERIC(12, 2) NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS valor_excedente_proximo_mes NUMERIC(12, 2) NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS fatura_salario_id UUID;
