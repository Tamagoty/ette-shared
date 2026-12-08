-- ============================================================================
-- MÓDULO DE FOLHA DE PONTO (@ette/shared/ponto)
-- Schema universal e agnóstico para controle de jornadas, batidas, diaristas,
-- ocorrências/atestados e fechamento mensal de espelho de ponto.
-- ============================================================================

-- 1. Modelos de Jornada / Escala
CREATE TABLE IF NOT EXISTS public.ponto_jornadas (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nome TEXT NOT NULL,
  descricao TEXT,
  modalidade TEXT NOT NULL DEFAULT 'horista_mensalista'
    CHECK (modalidade IN ('horista_mensalista', 'diarista')),
  carga_diaria_minutos INTEGER NOT NULL DEFAULT 480,
  tolerancia_minutos INTEGER NOT NULL DEFAULT 10,
  dias_semana JSONB NOT NULL DEFAULT '[]'::jsonb,
  banco_horas_ativo BOOLEAN NOT NULL DEFAULT true,
  valor_diaria_padrao NUMERIC(12, 2),
  ativo BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. Vínculo Colaborador (pessoas.id) <-> Jornada
CREATE TABLE IF NOT EXISTS public.ponto_colaborador_jornada (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  pessoa_id UUID NOT NULL REFERENCES public.pessoas(id) ON DELETE CASCADE,
  jornada_id UUID NOT NULL REFERENCES public.ponto_jornadas(id) ON DELETE RESTRICT,
  data_inicio DATE NOT NULL DEFAULT CURRENT_DATE,
  data_fim DATE,
  valor_hora NUMERIC(12, 2),
  valor_diaria NUMERIC(12, 2),
  ativo BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_ponto_colab_jornada_pessoa
  ON public.ponto_colaborador_jornada(pessoa_id, ativo);

-- 3. Registros de Ponto (Batidas & Diárias)
-- Inclui latitude, longitude e foto_url em standby para futura captura via PWA
CREATE TABLE IF NOT EXISTS public.ponto_registros (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  pessoa_id UUID NOT NULL REFERENCES public.pessoas(id) ON DELETE CASCADE,
  data_referencia DATE NOT NULL,
  tipo TEXT NOT NULL DEFAULT 'entrada'
    CHECK (tipo IN ('entrada', 'saida_intervalo', 'retorno_intervalo', 'saida', 'extra_entrada', 'extra_saida')),
  horario TIMESTAMPTZ NOT NULL,
  origem TEXT NOT NULL DEFAULT 'gestor'
    CHECK (origem IN ('gestor', 'pwa', 'web', 'manual', 'importado')),
  tipo_diaria TEXT CHECK (tipo_diaria IN ('diaria', 'meia_diaria')),
  valor_diaria_aplicado NUMERIC(12, 2),
  latitude DOUBLE PRECISION,
  longitude DOUBLE PRECISION,
  foto_url TEXT,
  observacao TEXT,
  ajustado_por UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  motivo_ajuste TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_ponto_registros_pessoa_data
  ON public.ponto_registros(pessoa_id, data_referencia);

-- 4. Ocorrências (Atestados, Faltas, Folgas, Férias, Feriados, Abonos)
CREATE TABLE IF NOT EXISTS public.ponto_ocorrencias (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  pessoa_id UUID REFERENCES public.pessoas(id) ON DELETE CASCADE,
  data_inicio DATE NOT NULL,
  data_fim DATE NOT NULL,
  tipo TEXT NOT NULL
    CHECK (tipo IN ('atestado', 'falta_justificada', 'falta_injustificada', 'folga', 'ferias', 'feriado', 'abono')),
  abona_horas BOOLEAN NOT NULL DEFAULT true,
  anexo_url TEXT,
  observacao TEXT,
  aprovado_por UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_ponto_ocorrencias_pessoa_periodo
  ON public.ponto_ocorrencias(pessoa_id, data_inicio, data_fim);

-- 5. Fechamentos Mensais de Espelho de Ponto
CREATE TABLE IF NOT EXISTS public.ponto_fechamentos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  pessoa_id UUID NOT NULL REFERENCES public.pessoas(id) ON DELETE CASCADE,
  competencia TEXT NOT NULL, -- Formato YYYY-MM
  total_trabalhado_min INTEGER NOT NULL DEFAULT 0,
  total_previsto_min INTEGER NOT NULL DEFAULT 0,
  horas_extras_50_min INTEGER NOT NULL DEFAULT 0,
  horas_extras_100_min INTEGER NOT NULL DEFAULT 0,
  adicional_noturno_min INTEGER NOT NULL DEFAULT 0,
  atrasos_faltas_min INTEGER NOT NULL DEFAULT 0,
  saldo_banco_horas_min INTEGER NOT NULL DEFAULT 0,
  total_diarias NUMERIC(6, 2) NOT NULL DEFAULT 0,
  valor_total_diarias NUMERIC(12, 2) NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'aberto'
    CHECK (status IN ('aberto', 'fechado', 'assinado')),
  fechado_em TIMESTAMPTZ,
  fechado_por UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  observacoes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (pessoa_id, competencia)
);

-- 6. Jornadas Padrão Iniciais (Seed idempotente)
INSERT INTO public.ponto_jornadas (nome, descricao, modalidade, carga_diaria_minutos, tolerancia_minutos, dias_semana, banco_horas_ativo, valor_diaria_padrao)
SELECT * FROM (VALUES
  (
    'Comercial 40h (Seg-Sex)',
    'Jornada padrão 40h semanais: 08:00-12:00 / 13:00-17:00 de segunda a sexta.',
    'horista_mensalista',
    480,
    10,
    '[
      {"diaSemana":0,"ativo":false,"cargaMinutos":0},
      {"diaSemana":1,"ativo":true,"entrada":"08:00","saidaIntervalo":"12:00","retornoIntervalo":"13:00","saida":"17:00","cargaMinutos":480},
      {"diaSemana":2,"ativo":true,"entrada":"08:00","saidaIntervalo":"12:00","retornoIntervalo":"13:00","saida":"17:00","cargaMinutos":480},
      {"diaSemana":3,"ativo":true,"entrada":"08:00","saidaIntervalo":"12:00","retornoIntervalo":"13:00","saida":"17:00","cargaMinutos":480},
      {"diaSemana":4,"ativo":true,"entrada":"08:00","saidaIntervalo":"12:00","retornoIntervalo":"13:00","saida":"17:00","cargaMinutos":480},
      {"diaSemana":5,"ativo":true,"entrada":"08:00","saidaIntervalo":"12:00","retornoIntervalo":"13:00","saida":"17:00","cargaMinutos":480},
      {"diaSemana":6,"ativo":false,"cargaMinutos":0}
    ]'::jsonb,
    true,
    NULL::numeric
  ),
  (
    'Diarista / Campo',
    'Controle simplificado por diária inteira ou meia-diária com valor configurável.',
    'diarista',
    480,
    10,
    '[
      {"diaSemana":0,"ativo":false,"cargaMinutos":0},
      {"diaSemana":1,"ativo":true,"cargaMinutos":480},
      {"diaSemana":2,"ativo":true,"cargaMinutos":480},
      {"diaSemana":3,"ativo":true,"cargaMinutos":480},
      {"diaSemana":4,"ativo":true,"cargaMinutos":480},
      {"diaSemana":5,"ativo":true,"cargaMinutos":480},
      {"diaSemana":6,"ativo":false,"cargaMinutos":0}
    ]'::jsonb,
    false,
    150.00::numeric
  )
) AS seed(nome, descricao, modalidade, carga_diaria_minutos, tolerancia_minutos, dias_semana, banco_horas_ativo, valor_diaria_padrao)
WHERE NOT EXISTS (SELECT 1 FROM public.ponto_jornadas);

-- 7. Row Level Security (RLS)
ALTER TABLE public.ponto_jornadas ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ponto_colaborador_jornada ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ponto_registros ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ponto_ocorrencias ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ponto_fechamentos ENABLE ROW LEVEL SECURITY;

DO $$
DECLARE
  tbl TEXT;
BEGIN
  FOREACH tbl IN ARRAY ARRAY[
    'ponto_jornadas',
    'ponto_colaborador_jornada',
    'ponto_registros',
    'ponto_ocorrencias',
    'ponto_fechamentos'
  ]
  LOOP
    EXECUTE format('DROP POLICY IF EXISTS "ponto_auth_all_%s" ON public.%I', tbl, tbl);
    EXECUTE format(
      'CREATE POLICY "ponto_auth_all_%s" ON public.%I FOR ALL TO authenticated USING (true) WITH CHECK (true)',
      tbl, tbl
    );
  END LOOP;
END $$;
