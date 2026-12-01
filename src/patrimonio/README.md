# Módulo de Gestão de Patrimônio & Ativo Imobilizado (@ette/shared)

Módulo reutilizável para gestão completa de patrimônio, tombamento físico, depreciação contábil (CPC 27 / RFB), etiquetas com QR Code, auditoria de inventário em campo e relatórios patrimoniais oficiais.

Projetado para ser agnóstico e funcionar em qualquer aplicação do ecossistema Ettê (**CM&M**, **PostaCanga**, **Vai e Volta**, etc.).

---

## 1. Pré-requisitos & Instalação

Na raiz do seu aplicativo frontend (ex: Vite + React + Tailwind):

```bash
# Se estiver usando monorepo ou caminho local:
npm install "@ette/shared@file:../ette-shared"

# Ou via repositório/registro se publicado
```

Certifique-se de ter instalado no seu app:
- `lucide-react`
- `framer-motion`
- `@supabase/supabase-js`

---

## 2. Configuração do Banco de Dados & Storage (1 Clique)

Toda a infraestrutura necessária (tabelas, relacionamentos, categorias padrão, RLS e **Bucket de Imagens no Supabase Storage**) é provisionada executando um único script SQL no **SQL Editor do Supabase**:

👉 **Arquivo:** `node_modules/@ette/shared/src/patrimonio/sql/001_schema_patrimonio.sql` (ou dentro da pasta `sql/001_schema_patrimonio.sql`).

### O que o script cria automaticamente:
1. **7 Tabelas Principais:**
   - `patrimonio_categorias`: Categorias pré-configuradas (energia solar, maquinários agrícolas, TI, imóveis, veículos, móveis e outros) com taxas de depreciação RFB.
   - `patrimonio_locais`: Locais físicos hierárquicos (fazenda, galpão, sala, talhão, etc.).
   - `patrimonio_bens`: Ativos imobilizados com metadados flexíveis JSONB, fotos e dados fiscais/contábeis.
   - `patrimonio_movimentacoes`: Histórico de custódia e transferências entre locais/pessoas.
   - `patrimonio_manutencoes`: Preventivas e corretivas com custo e impacto contábil.
   - `patrimonio_inventarios` e `patrimonio_inventario_itens`: Auditorias de campo com leitura de QR Code e divergências.
2. **Segurança (RLS):** Policies restritas por autenticação.
3. **Supabase Storage Bucket (`avatars`):**
   - Cria o bucket público de armazenamento de imagens.
   - Define políticas de leitura pública e permissão de upload/exclusão para usuários autenticados.

---

## 3. Guia de Integração Rápida no React

```tsx
import React, { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import {
  PatrimonioList,
  PatrimonioDashboardCard,
  PatrimonioFormDrawer,
  PatrimonioDetailDrawer,
  PatrimonioEtiquetaModal,
  PatrimonioInventarioModal,
  PatrimonioRelatorioModal,
  patrimonioService,
  type PatrimonioBem,
  type PatrimonioLocal,
  type PatrimonioCategoria,
} from '@ette/shared/patrimonio';

export const MinhaPaginaPatrimonio: React.FC = () => {
  const [bens, setBens] = useState<PatrimonioBem[]>([]);
  const [locais, setLocais] = useState<PatrimonioLocal[]>([]);
  const [categorias, setCategorias] = useState<PatrimonioCategoria[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [proximoCodigo, setProximoCodigo] = useState('PAT-2026-0001');

  // Modais e Gavetas
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [isEtiquetaOpen, setIsEtiquetaOpen] = useState(false);
  const [isInventarioOpen, setIsInventarioOpen] = useState(false);
  const [isRelatorioOpen, setIsRelatorioOpen] = useState(false);
  const [bemSelecionado, setBemSelecionado] = useState<PatrimonioBem | null>(null);

  const carregarDados = async () => {
    setIsLoading(true);
    try {
      const [bensRes, locaisRes, catRes, proxCod] = await Promise.all([
        patrimonioService.listarBens(supabase),
        patrimonioService.listarLocais(supabase),
        patrimonioService.listarCategorias(supabase),
        patrimonioService.gerarProximoCodigoPatrimonio(supabase),
      ]);
      setBens(bensRes);
      setLocais(locaisRes);
      setCategorias(catRes);
      setProximoCodigo(proxCod);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    carregarDados();
  }, []);

  return (
    <div className="space-y-6">
      {/* 1. Dashboard Financeiro (Ativos, Depreciação, VCL) */}
      <PatrimonioDashboardCard bens={bens} />

      {/* 2. Listagem com Busca, Filtros e Ações */}
      <PatrimonioList
        bens={bens}
        isLoading={isLoading}
        onNovoBem={() => { setBemSelecionado(null); setIsFormOpen(true); }}
        onVisualizarBem={(bem) => { setBemSelecionado(bem); setIsDetailOpen(true); }}
        onEditarBem={(bem) => { setBemSelecionado(bem); setIsFormOpen(true); }}
        onExcluirBem={async (bem) => {
          if (confirm(`Excluir ${bem.nome}?`)) {
            // Remove do banco e limpa automaticamente a foto do Storage
            await patrimonioService.excluirBem(supabase, bem.id, bem.foto_url, 'avatars');
            await carregarDados();
          }
        }}
        onImprimirEtiqueta={(bem) => { setBemSelecionado(bem); setIsEtiquetaOpen(true); }}
        onAbrirInventario={() => setIsInventarioOpen(true)}
        onAbrirRelatorio={() => setIsRelatorioOpen(true)}
      />

      {/* 3. Gaveta Ampla com Avatar / Compressão / Storage */}
      <PatrimonioFormDrawer
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        bem={bemSelecionado}
        locais={locais}
        categorias={categorias}
        codigoSugerido={proximoCodigo}
        supabaseClient={supabase}
        bucketName="avatars"
        onSalvar={async (dados) => {
          await patrimonioService.salvarBem(supabase, dados);
          await carregarDados();
        }}
      />

      {/* 4. Dossiê Completo do Ativo */}
      <PatrimonioDetailDrawer
        isOpen={isDetailOpen}
        onClose={() => setIsDetailOpen(false)}
        bem={bemSelecionado}
        onEditar={(bem) => { setIsDetailOpen(false); setBemSelecionado(bem); setIsFormOpen(true); }}
        onImprimirEtiqueta={(bem) => { setIsDetailOpen(false); setBemSelecionado(bem); setIsEtiquetaOpen(true); }}
      />

      {/* 5. Impressão de Etiquetas com QR Code */}
      <PatrimonioEtiquetaModal
        isOpen={isEtiquetaOpen}
        onClose={() => setIsEtiquetaOpen(false)}
        bem={bemSelecionado}
        nomeEmpresa="Minha Empresa"
      />

      {/* 6. Auditoria de Inventário em Campo (QR Scanner & Divergências) */}
      <PatrimonioInventarioModal
        isOpen={isInventarioOpen}
        onClose={() => setIsInventarioOpen(false)}
        bens={bens}
        locais={locais}
        onRegistrarConferencia={async (dados) => {
          if (dados.houveDivergenciaLocal && dados.localEncontradoId) {
            await patrimonioService.salvarBem(supabase, {
              id: dados.bemId,
              local_id: dados.localEncontradoId,
              condicao_fisica: dados.condicaoEncontrada,
            });
            await carregarDados();
          }
        }}
      />

      {/* 7. Relatório Patrimonial Oficial A4 (Paisagem/Retrato & Impressão Iframe Limpa) */}
      <PatrimonioRelatorioModal
        isOpen={isRelatorioOpen}
        onClose={() => setIsRelatorioOpen(false)}
        bens={bens}
        nomeEmpresa="Minha Empresa"
      />
    </div>
  );
};
```

---

## 4. Customização de Cores e Temas (Design System Tokens)

Os componentes utilizam tokens CSS universais com fallbacks seguros. Para aplicar a identidade visual do seu app, basta definir no seu arquivo CSS global (ex: `index.css`):

```css
:root {
  /* Cor principal do seu app (ex: Verde CM&M #3BAA51, ou Laranja PostaCanga #FF6B35) */
  --color-brand-primary: #3BAA51;
  --color-brand-contrast: #ffffff;

  /* Superfícies escuras */
  --color-surface-card: #0d1527;
  --color-surface-hover: #16233b;

  /* Destaques e sombras neon */
  --shadow-neon-brand: 0 0 20px rgba(59, 170, 81, 0.35);
}
```

---

## 5. Fotos, Compressão e Supabase Storage

- O componente comprime as fotos selecionadas no navegador via **HTML5 Canvas** (máx. 1000px, 80% qualidade JPEG).
- Faz o upload direto para o bucket `avatars` no Supabase Storage.
- No banco de dados, grava apenas a URL leve (~90 bytes), preservando a cota gratuita de 500 MB do PostgreSQL.
- **Limpeza automática:** Se uma foto for trocada, removida ou o bem for excluído, o arquivo físico correspondente no Storage é automaticamente deletado.
