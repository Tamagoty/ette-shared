-- ============================================================================
-- MODULO DE PATRIMONIO & ATIVO IMOBILIZADO (@ette/shared)
-- Reutilizavel para Gestao de Bens Moveis, Imoveis, Solar, TI, Maquinas e Frotas
-- ============================================================================

-- 1. TABELA DE CATEGORIAS DE PATRIMONIO
CREATE TABLE IF NOT EXISTS public.patrimonio_categorias (
  id VARCHAR(50) PRIMARY KEY,
  nome VARCHAR(100) NOT NULL,
  descricao TEXT,
  icone VARCHAR(50) DEFAULT 'Box',
  cor VARCHAR(30) DEFAULT 'emerald',
  vida_util_anos_padrao INT DEFAULT 10,
  taxa_depreciacao_anual_padrao NUMERIC(5,2) DEFAULT 10.00,
  permite_depreciacao BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Seed das categorias padrao com taxas normativas da Receita Federal / CPC 27
INSERT INTO public.patrimonio_categorias (id, nome, descricao, icone, cor, vida_util_anos_padrao, taxa_depreciacao_anual_padrao, permite_depreciacao)
VALUES 
  ('solar', 'Energia Solar & Sustentabilidade', 'Modulos fotovoltaicos, inversores, transformadores e sistemas de geracao', 'Sun', 'amber', 20, 5.00, true),
  ('imoveis', 'Bens Imoveis', 'Terrenos, sedes, galpoes, estufas e edificacoes', 'Building2', 'blue', 25, 4.00, true),
  ('maquinas', 'Maquinas & Equipamentos', 'Tratores, bombas de irrigacao, implementos, motores e geradores', 'Tractor', 'orange', 10, 10.00, true),
  ('ti', 'Tecnologia & Informatica', 'Computadores, notebooks, servidores, redes e celulares corporativos', 'Laptop', 'indigo', 5, 20.00, true),
  ('veiculos', 'Veiculos & Transporte', 'Carros, utilitarios, caminhoes, carretas e motos', 'Truck', 'purple', 5, 20.00, true),
  ('moveis', 'Moveis & Utensilios', 'Mesas, cadeiras, armarios, estacoes e ar-condicionado', 'Armchair', 'emerald', 10, 10.00, true),
  ('instalacoes', 'Benfeitorias & Instalacoes', 'Cercas, poços artesianos, reservatorios e redes eletricas', 'Wrench', 'cyan', 10, 10.00, true),
  ('outro', 'Outros Bens', 'Outros bens e patrimonios diversos', 'Box', 'gray', 10, 10.00, true)
ON CONFLICT (id) DO UPDATE SET
  nome = EXCLUDED.nome,
  descricao = EXCLUDED.descricao,
  icone = EXCLUDED.icone,
  cor = EXCLUDED.cor,
  vida_util_anos_padrao = EXCLUDED.vida_util_anos_padrao,
  taxa_depreciacao_anual_padrao = EXCLUDED.taxa_depreciacao_anual_padrao,
  permite_depreciacao = EXCLUDED.permite_depreciacao;

-- 2. TABELA DE LOCAIS FISICOS / HIERARQUIA
CREATE TABLE IF NOT EXISTS public.patrimonio_locais (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  nome VARCHAR(150) NOT NULL,
  tipo VARCHAR(50) DEFAULT 'setor', -- 'filial', 'predio', 'galpao', 'sala', 'talhao', 'sede', 'outro'
  codigo VARCHAR(50),
  parent_id UUID REFERENCES public.patrimonio_locais(id) ON DELETE SET NULL,
  endereco TEXT,
  descricao TEXT,
  ativo BOOLEAN DEFAULT true,
  empresa_id UUID,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_patrimonio_locais_parent ON public.patrimonio_locais(parent_id);

-- 3. TABELA PRINCIPAL DE BENS PATRIMONIAIS
CREATE TABLE IF NOT EXISTS public.patrimonio_bens (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  codigo_patrimonio VARCHAR(50) UNIQUE NOT NULL, -- Tombamento / Plaqueta
  nome VARCHAR(200) NOT NULL,
  categoria_id VARCHAR(50) REFERENCES public.patrimonio_categorias(id) NOT NULL,
  subtipo VARCHAR(100),
  status VARCHAR(30) DEFAULT 'ativo', -- 'ativo', 'em_manutencao', 'cedido', 'ocioso', 'baixado', 'sucata'
  condicao_fisica VARCHAR(30) DEFAULT 'bom', -- 'novo', 'excelente', 'bom', 'regular', 'danificado', 'sucata'
  
  -- Localizacao & Responsabilidade
  local_id UUID REFERENCES public.patrimonio_locais(id) ON DELETE SET NULL,
  local_detalhe VARCHAR(150),
  responsavel_id UUID,
  responsavel_nome VARCHAR(150),
  responsavel_documento VARCHAR(50),
  
  -- Financeiro, Aquisicao & Depreciacao
  data_aquisicao DATE NOT NULL DEFAULT CURRENT_DATE,
  data_ativacao DATE DEFAULT CURRENT_DATE,
  valor_aquisicao NUMERIC(14,2) NOT NULL DEFAULT 0.00,
  valor_residual NUMERIC(14,2) DEFAULT 0.00,
  vida_util_meses INT DEFAULT 120,
  taxa_depreciacao_anual NUMERIC(5,2) DEFAULT 10.00,
  metodo_depreciacao VARCHAR(30) DEFAULT 'linear', -- 'linear', 'horas_uso', 'nao_deprecia'
  fornecedor VARCHAR(150),
  nota_fiscal VARCHAR(100),
  chave_nfe VARCHAR(50),
  garantia_ate DATE,
  apolice_seguro VARCHAR(100),
  seguradora VARCHAR(100),
  
  -- Identificacao & Detalhes fisicos
  marca VARCHAR(100),
  modelo VARCHAR(100),
  numero_serie VARCHAR(100),
  qrcode_conteudo TEXT,
  foto_url TEXT,
  fotos_galeria TEXT[] DEFAULT '{}',
  
  -- Metadados flexiveis conforme categoria (solar, imoveis, ti, maquinas, veiculos)
  atributos_especificos JSONB DEFAULT '{}'::jsonb,
  
  -- Baixa / Alienacao
  data_baixa DATE,
  motivo_baixa VARCHAR(50), -- 'venda', 'sucata', 'doacao', 'perda', 'roubo', 'outro'
  valor_baixa NUMERIC(14,2),
  
  observacoes TEXT,
  empresa_id UUID,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_patrimonio_bens_categoria ON public.patrimonio_bens(categoria_id);
CREATE INDEX IF NOT EXISTS idx_patrimonio_bens_status ON public.patrimonio_bens(status);
CREATE INDEX IF NOT EXISTS idx_patrimonio_bens_local ON public.patrimonio_bens(local_id);
CREATE INDEX IF NOT EXISTS idx_patrimonio_bens_codigo ON public.patrimonio_bens(codigo_patrimonio);
CREATE INDEX IF NOT EXISTS idx_patrimonio_bens_atributos ON public.patrimonio_bens USING gin (atributos_especificos);

-- 4. TABELA DE HISTORICO DE MOVIMENTACOES & CUSTODIA
CREATE TABLE IF NOT EXISTS public.patrimonio_movimentacoes (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  bem_id UUID REFERENCES public.patrimonio_bens(id) ON DELETE CASCADE NOT NULL,
  tipo VARCHAR(40) NOT NULL, -- 'transferencia_local', 'troca_responsavel', 'mudanca_status', 'baixa', 'ativacao'
  local_origem_id UUID REFERENCES public.patrimonio_locais(id) ON DELETE SET NULL,
  local_destino_id UUID REFERENCES public.patrimonio_locais(id) ON DELETE SET NULL,
  responsavel_anterior_nome VARCHAR(150),
  responsavel_novo_nome VARCHAR(150),
  status_anterior VARCHAR(30),
  status_novo VARCHAR(30),
  data_movimentacao TIMESTAMPTZ DEFAULT NOW(),
  motivo TEXT,
  autorizado_por VARCHAR(150),
  termo_responsabilidade_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_patrimonio_mov_bem ON public.patrimonio_movimentacoes(bem_id);
CREATE INDEX IF NOT EXISTS idx_patrimonio_mov_data ON public.patrimonio_movimentacoes(data_movimentacao);

-- 5. TABELA DE MANUTENCOES & MELHORIAS CAPITALIZAVEIS (CAPEX / OPEX)
CREATE TABLE IF NOT EXISTS public.patrimonio_manutencoes (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  bem_id UUID REFERENCES public.patrimonio_bens(id) ON DELETE CASCADE NOT NULL,
  tipo VARCHAR(30) DEFAULT 'preventiva', -- 'preventiva', 'corretiva', 'melhoria_capitalizavel', 'revisao', 'calibracao'
  titulo VARCHAR(150) NOT NULL,
  descricao TEXT,
  data_manutencao DATE DEFAULT CURRENT_DATE,
  custo_total NUMERIC(12,2) DEFAULT 0.00,
  agrega_valor_ao_bem BOOLEAN DEFAULT false, -- Se true, capitaliza no valor contabil (Capex)
  extensao_vida_util_meses INT DEFAULT 0,
  leitura_medidor NUMERIC(12,1), -- Horimetro ou Odometro se aplicavel
  proxima_revisao_data DATE,
  proxima_revisao_leitura NUMERIC(12,1),
  realizado_por VARCHAR(150),
  status VARCHAR(30) DEFAULT 'concluida', -- 'agendada', 'em_andamento', 'concluida', 'cancelada'
  comprovante_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_patrimonio_manut_bem ON public.patrimonio_manutencoes(bem_id);
CREATE INDEX IF NOT EXISTS idx_patrimonio_manut_data ON public.patrimonio_manutencoes(data_manutencao);

-- 6. TABELAS DE AUDITORIA & INVENTARIO PATRIMONIAL (CONFERENCIA VIA QR CODE)
CREATE TABLE IF NOT EXISTS public.patrimonio_inventarios (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  titulo VARCHAR(150) NOT NULL,
  descricao TEXT,
  status VARCHAR(30) DEFAULT 'em_andamento', -- 'em_andamento', 'concluido', 'cancelado'
  data_inicio DATE DEFAULT CURRENT_DATE,
  data_fim DATE,
  responsavel_nome VARCHAR(150),
  total_esperado INT DEFAULT 0,
  total_conferido INT DEFAULT 0,
  total_divergente INT DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.patrimonio_inventario_itens (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  inventario_id UUID REFERENCES public.patrimonio_inventarios(id) ON DELETE CASCADE NOT NULL,
  bem_id UUID REFERENCES public.patrimonio_bens(id) ON DELETE CASCADE NOT NULL,
  conferido BOOLEAN DEFAULT false,
  data_conferencia TIMESTAMPTZ,
  local_encontrado_id UUID REFERENCES public.patrimonio_locais(id) ON DELETE SET NULL,
  houve_divergencia_local BOOLEAN DEFAULT false,
  condicao_encontrada VARCHAR(30),
  conferido_por VARCHAR(150),
  observacoes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(inventario_id, bem_id)
);

CREATE INDEX IF NOT EXISTS idx_patrimonio_inv_item ON public.patrimonio_inventario_itens(inventario_id, bem_id);

-- 7. FUNCOES E TRIGGERS DE AUDITORIA E ATUALIZACAO AUTOMATICA
CREATE OR REPLACE FUNCTION public.fn_patrimonio_set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_patrimonio_bens_updated_at ON public.patrimonio_bens;
CREATE TRIGGER trg_patrimonio_bens_updated_at
  BEFORE UPDATE ON public.patrimonio_bens
  FOR EACH ROW EXECUTE FUNCTION public.fn_patrimonio_set_updated_at();

DROP TRIGGER IF EXISTS trg_patrimonio_locais_updated_at ON public.patrimonio_locais;
CREATE TRIGGER trg_patrimonio_locais_updated_at
  BEFORE UPDATE ON public.patrimonio_locais
  FOR EACH ROW EXECUTE FUNCTION public.fn_patrimonio_set_updated_at();

-- 8. POLICIES RLS (HABILITACAO SEGURA)
ALTER TABLE public.patrimonio_categorias ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.patrimonio_locais ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.patrimonio_bens ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.patrimonio_movimentacoes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.patrimonio_manutencoes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.patrimonio_inventarios ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.patrimonio_inventario_itens ENABLE ROW LEVEL SECURITY;

-- Permissoes universais autenticadas
DO $$ 
BEGIN
  -- Categorias
  DROP POLICY IF EXISTS "patrimonio_cat_select" ON public.patrimonio_categorias;
  CREATE POLICY "patrimonio_cat_select" ON public.patrimonio_categorias FOR SELECT TO authenticated USING (true);

  -- Locais
  DROP POLICY IF EXISTS "patrimonio_locais_all" ON public.patrimonio_locais;
  CREATE POLICY "patrimonio_locais_all" ON public.patrimonio_locais FOR ALL TO authenticated USING (true) WITH CHECK (true);

  -- Bens
  DROP POLICY IF EXISTS "patrimonio_bens_all" ON public.patrimonio_bens;
  CREATE POLICY "patrimonio_bens_all" ON public.patrimonio_bens FOR ALL TO authenticated USING (true) WITH CHECK (true);

  -- Movimentacoes
  DROP POLICY IF EXISTS "patrimonio_mov_all" ON public.patrimonio_movimentacoes;
  CREATE POLICY "patrimonio_mov_all" ON public.patrimonio_movimentacoes FOR ALL TO authenticated USING (true) WITH CHECK (true);

  -- Manutencoes
  DROP POLICY IF EXISTS "patrimonio_manut_all" ON public.patrimonio_manutencoes;
  CREATE POLICY "patrimonio_manut_all" ON public.patrimonio_manutencoes FOR ALL TO authenticated USING (true) WITH CHECK (true);

  -- Inventarios
  DROP POLICY IF EXISTS "patrimonio_inv_all" ON public.patrimonio_inventarios;
  CREATE POLICY "patrimonio_inv_all" ON public.patrimonio_inventarios FOR ALL TO authenticated USING (true) WITH CHECK (true);

  -- Itens Inventario
  DROP POLICY IF EXISTS "patrimonio_inv_itens_all" ON public.patrimonio_inventario_itens;
  CREATE POLICY "patrimonio_inv_itens_all" ON public.patrimonio_inventario_itens FOR ALL TO authenticated USING (true) WITH CHECK (true);
END $$;

-- ============================================================================
-- 8. CONFIGURAÇÃO DE SUPABASE STORAGE (BUCKET 'avatars' PARA FOTOS DE BENS)
-- ============================================================================

-- Garante que o bucket 'avatars' exista no schema storage e seja público
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'avatars',
  'avatars',
  true,
  5242880, -- 5 MB por foto
  ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/svg+xml']
)
ON CONFLICT (id) DO UPDATE SET
  public = true;

-- Políticas de RLS para o bucket avatars (idempotentes, não conflitam se já existirem)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE schemaname = 'storage' AND tablename = 'objects' AND policyname = 'Acesso público para leitura de avatares'
  ) THEN
    CREATE POLICY "Acesso público para leitura de avatares"
      ON storage.objects FOR SELECT
      USING (bucket_id = 'avatars');
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE schemaname = 'storage' AND tablename = 'objects' AND policyname = 'Usuários autenticados podem enviar avatares'
  ) THEN
    CREATE POLICY "Usuários autenticados podem enviar avatares"
      ON storage.objects FOR INSERT
      WITH CHECK (bucket_id = 'avatars');
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE schemaname = 'storage' AND tablename = 'objects' AND policyname = 'Usuários autenticados podem atualizar avatares'
  ) THEN
    CREATE POLICY "Usuários autenticados podem atualizar avatares"
      ON storage.objects FOR UPDATE
      USING (bucket_id = 'avatars');
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE schemaname = 'storage' AND tablename = 'objects' AND policyname = 'Usuários autenticados podem excluir avatares'
  ) THEN
    CREATE POLICY "Usuários autenticados podem excluir avatares"
      ON storage.objects FOR DELETE
      USING (bucket_id = 'avatars');
  END IF;
END $$;
