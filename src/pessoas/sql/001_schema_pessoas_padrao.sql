-- ============================================================================
-- SUPER MÓDULO PESSOAS & CONTATOS (@ette/shared/pessoas)
-- Schema SQL Padrão Oficial para Novos Projetos e Padronização do Ecossistema
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "unaccent";

-- 1. TABELA PRINCIPAL DE PESSOAS (PF / PJ)
CREATE TABLE IF NOT EXISTS public.pessoas (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  tipo_pessoa TEXT NOT NULL DEFAULT 'pf' CHECK (tipo_pessoa IN ('pf', 'pj')),
  nome TEXT NOT NULL,
  apelido TEXT,
  cpf_cnpj TEXT UNIQUE,
  rg_ie TEXT,
  data_nascimento DATE,
  avatar_url TEXT,
  ativo BOOLEAN NOT NULL DEFAULT true,
  status TEXT NOT NULL DEFAULT 'ativo' CHECK (status IN ('ativo', 'inativo', 'bloqueado', 'pediu_remocao')),
  falecido BOOLEAN NOT NULL DEFAULT false,
  solicitou_remocao BOOLEAN NOT NULL DEFAULT false,
  auth_user_id UUID,
  empresa TEXT,
  departamento TEXT,
  funcao TEXT,
  empresa_pj_id UUID REFERENCES public.pessoas(id) ON DELETE SET NULL,
  observacoes TEXT,
  sincronizar_google BOOLEAN NOT NULL DEFAULT true,
  dados_pendentes JSONB DEFAULT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_pessoas_nome ON public.pessoas(nome);
CREATE INDEX IF NOT EXISTS idx_pessoas_status_ativo ON public.pessoas(status, ativo);
CREATE INDEX IF NOT EXISTS idx_pessoas_tipo_pessoa ON public.pessoas(tipo_pessoa);

-- Trigger para manter `ativo`, `status` e `solicitou_remocao` sempre consistentes
CREATE OR REPLACE FUNCTION public.fn_pessoas_sync_status_ativo()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    IF NEW.status IS NOT NULL AND NEW.status <> 'ativo' THEN
      NEW.ativo := false;
    ELSIF NEW.ativo = false THEN
      NEW.status := 'inativo';
    ELSE
      NEW.ativo := true;
      NEW.status := 'ativo';
    END IF;
  ELSIF TG_OP = 'UPDATE' THEN
    IF NEW.status IS DISTINCT FROM OLD.status THEN
      NEW.ativo := (NEW.status = 'ativo');
    ELSIF NEW.ativo IS DISTINCT FROM OLD.ativo THEN
      NEW.status := CASE WHEN NEW.ativo THEN 'ativo' ELSE 'inativo' END;
    END IF;
  END IF;

  NEW.solicitou_remocao := (NEW.status = 'pediu_remocao');
  NEW.updated_at := NOW();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_pessoas_sync_status_ativo ON public.pessoas;
CREATE TRIGGER trg_pessoas_sync_status_ativo
BEFORE INSERT OR UPDATE ON public.pessoas
FOR EACH ROW EXECUTE FUNCTION public.fn_pessoas_sync_status_ativo();

-- 2. TABELA CANÔNICA DE CONTATOS MÚLTIPLOS
CREATE TABLE IF NOT EXISTS public.pessoa_contatos (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  pessoa_id UUID NOT NULL REFERENCES public.pessoas(id) ON DELETE CASCADE,
  tipo TEXT NOT NULL CHECK (tipo IN (
    'whatsapp', 'celular', 'telefone', 'email',
    'instagram', 'site', 'telegram', 'facebook', 'tiktok', 'outro'
  )),
  rotulo TEXT DEFAULT 'Pessoal',
  valor TEXT NOT NULL,
  eh_principal BOOLEAN NOT NULL DEFAULT false,
  ativo BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_pessoa_contatos_pessoa_id ON public.pessoa_contatos(pessoa_id);
CREATE INDEX IF NOT EXISTS idx_pessoa_contatos_tipo_valor ON public.pessoa_contatos(tipo, valor);

-- 3. TABELA CANÔNICA DE CHAVES PIX
CREATE TABLE IF NOT EXISTS public.pessoa_chaves_pix (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  pessoa_id UUID NOT NULL REFERENCES public.pessoas(id) ON DELETE CASCADE,
  tipo TEXT NOT NULL CHECK (tipo IN ('cpf', 'cnpj', 'telefone', 'email', 'aleatoria')),
  chave TEXT NOT NULL,
  rotulo TEXT,
  eh_principal BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_pessoa_chaves_pix_pessoa_id ON public.pessoa_chaves_pix(pessoa_id);

-- 4. TABELA CANÔNICA DE ENDEREÇOS
CREATE TABLE IF NOT EXISTS public.enderecos (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  pessoa_id UUID NOT NULL REFERENCES public.pessoas(id) ON DELETE CASCADE,
  tipo TEXT DEFAULT 'casa' CHECK (tipo IN ('casa', 'escritorio', 'fazenda', 'chacara', 'comercial', 'outro')),
  cep VARCHAR(10),
  logradouro TEXT NOT NULL,
  numero TEXT,
  complemento TEXT,
  bairro TEXT,
  cidade TEXT NOT NULL DEFAULT '',
  estado_uf VARCHAR(2) NOT NULL DEFAULT 'SP',
  eh_principal BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_enderecos_pessoa_id ON public.enderecos(pessoa_id);
CREATE INDEX IF NOT EXISTS idx_enderecos_logradouro ON public.enderecos(lower(trim(logradouro)));

-- 5. TABELAS DE TAGS / SEGMENTAÇÃO
CREATE TABLE IF NOT EXISTS public.tags (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  nome TEXT NOT NULL UNIQUE,
  cor VARCHAR(20) DEFAULT '#3BAA51',
  emoji TEXT DEFAULT '🏷️',
  descricao TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.pessoa_tags (
  pessoa_id UUID NOT NULL REFERENCES public.pessoas(id) ON DELETE CASCADE,
  tag_id UUID NOT NULL REFERENCES public.tags(id) ON DELETE CASCADE,
  PRIMARY KEY (pessoa_id, tag_id)
);

CREATE INDEX IF NOT EXISTS idx_pessoa_tags_tag_id ON public.pessoa_tags(tag_id);

-- 6. TABELA CANÔNICA DE RELACIONAMENTOS / VÍNCULOS FAMILIARES
CREATE TABLE IF NOT EXISTS public.pessoa_relacionamentos (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  pessoa_id UUID NOT NULL REFERENCES public.pessoas(id) ON DELETE CASCADE,
  relacionado_id UUID NOT NULL REFERENCES public.pessoas(id) ON DELETE CASCADE,
  tipo TEXT NOT NULL,
  observacao TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (pessoa_id, relacionado_id)
);

CREATE INDEX IF NOT EXISTS idx_pessoa_relacionamentos_pessoa_id ON public.pessoa_relacionamentos(pessoa_id);

-- 7. TABELA DE CONFIGURAÇÕES DO APP (SUPORTE A @ette/shared/sync)
CREATE TABLE IF NOT EXISTS public.configuracoes (
  chave TEXT PRIMARY KEY,
  valor TEXT,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
