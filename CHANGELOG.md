# Changelog - @ette/shared

Todas as alterações notáveis desta biblioteca são documentadas neste arquivo.
O formato é baseado em [Keep a Changelog](https://keepachangelog.com/pt-BR/1.0.0/) e este projeto segue [Versionamento Semântico](https://semver.org/lang/pt-BR/).

---

## [0.13.2] - 2026-12-20

### 🎨 UI/UX no `FormEndereco` (`@ette/shared/enderecos`)

- **`FormEndereco.tsx`**:
  - Título **`Endereço`** movido para a borda superior do container (mantendo badges de cidade/UF e `headerActions` logo abaixo quando presentes).
  - Labels dos campos (**`CEP`**, **`Número`**, **`Complemento`**, **`Rua / Logradouro`** e **`Bairro`**) movidas para a borda superior dos inputs (floating border labels).
  - Ícone de dica para residência S/N no label `Complemento` mantido interativo.

---

## [0.13.1] - 2026-12-20

### 🐞 Correções de Re-renderização, Erro 409 e Congelamento (`@ette/shared/sync`)

- **`GoogleContactsSyncDrawer.tsx`**:
  - **Paginação de grupos do Google (`listarTodosGruposGoogle`)**: a listagem inicial de `contactGroups` agora pagina com `nextPageToken` (`pageSize=1000`), evitando que marcadores existentes fiquem de fora e gerem erro `409 Conflict` ao sincronizar.
  - **Recuperação automática de erro `409` em marcadores**: tanto em `handleSyncToGoogle` quanto em `handleCriarContatoIndividual`, ao receber `409` ao criar um `contactGroup`, a lista de grupos é recarregada do Google uma única vez para reaproveitar o `resourceName` existente em `tMap`, evitando re-tentativas e divergências eternas.
  - **Eliminação de re-render em cascata no meio do sync**: removido `setGoogleGroups(tMap)` intermediário dentro de `handleSyncToGoogle` e `handleCriarContatoIndividual` (o `tMap` já é passado diretamente para `construirPayloadContact` e atualizado via `carregarDados` ao final).
  - **Logs com throttling (150ms)**: `addLog` em `handleSyncToGoogle` agora agrupa atualizações de `setSyncLogs` com `setTimeout` de `150ms` e `flushLogs()` ao final, evitando re-renderizar toda a gaveta a cada linha de log.
  - **Otimização do `diff` de `O(N²)` para `O(N)`**: criados índices `lookupMaps` em `useMemo` (`googleMap`, `googleMapByPhone`, `googleMapByVVId`, `dbMap`, `dbMapByPhone`, `pessoasById`) e substituídas varreduras `.find()` lineares em `obterNomeGoogleParaParente` e nos loops de `diff`.
  - **Seleções estáveis**: os 3 `useEffect` de `selecionadosCreate`/`selecionadosUpdate`/`selecionadosImport` agora só atualizam o estado quando o conjunto de chaves realmente muda.
  - **Polling WhatsApp sem loop de render**: `setWppStatus` preserva a referência anterior quando status/QR/usuário/perfis não mudaram.
  - **Limpeza de memória ao fechar a gaveta**: ao fechar (`!isOpen`), limpa `photoHashCacheRef`, `photoHashMap` e `syncLogs`.
- **Documentação**: adicionado guia para IAs em `src/sync/AI_UPDATE_GUIDE.md` (referenciado em `src/sync/README.md`) com checklist para atualizar apps consumidores.

---

## [0.5.1] - 2026-12-04

### 🔧 Ajuste Estrutural no `Avatar` e Consolidação de Formatadores / Validadores (`@ette/shared/ui` & `@ette/shared/utils`)

- **`Avatar` (`src/ui/Avatar.tsx`)**: Movidas as classes de dimensão (`sizes[size].box`) para o container externo e definido `w-full h-full` no anel interno. Isso garante proporção circular 1:1 mesmo quando o componente hospedeiro sobrescreve dimensões via `className` (evitando distorção em formato de pílula vertical).
- **`formatters.ts` / `validators.ts` / `dateUtils.ts`**: Incorporados utilitários compartilhados adicionais (`formatPhone`, `mascaraCelular`, `formatCEP`, `mascaraCEP`, `mascaraCPF`, `formatarHandleRedeSocial`, `removerAcentos`, `sanitizarNomeParaEnvio`, `extrairPrimeiroNome`, `validarDocumento`, `formatarDataHora` e `formatarDataExtenso`) para eliminar duplicação nos repositórios consumidores.

---

## [0.5.0] - 2026-12-02

### 🎨 Evolução da UI Base, Módulo de Endereços, Seletor de Pessoas Unificado e Fix de Persistência WhatsApp

#### 1. Evolução de Componentes UI Base (`@ette/shared/ui`)
- **`Avatar`**: suporte a upload interativo (`editable`, `isCompressing`, `onImageChange`), variantes cósmicas com aura neon (`tripulante`, `comandante`, `dependente`, `inativo`, `default`) e adaptação automática à cor da marca via `--color-brand-primary`.
- **`ConfirmModal` + `useConfirmModal`**: renderização via `createPortal` (sobre gavetas/modais) e novo hook declarativo `useConfirmModal()` para disparar confirmações assíncronas com estado de loading integrado.
- **`PessoaSelector` (alias `PessoaAutocomplete`)**: componente unificado de busca sob demanda de pessoas/clientes com debounce, paginação opcional (`Carregar mais`), hidratação por ID (`onLoadById`), modo chip selecionado ou `clearOnSelect`, badges (`PF`/`PJ`/`Base`/`Remoção`/`Desativado`) e slots `inputRightAction` / `renderDropdownFooter`.

#### 2. Novo Módulo de Endereços & Adapters (`@ette/shared/enderecos` e `@ette/shared/adapters`)
- **`enderecoAdapter.ts`**: contratos `EnderecoBase` e `MoradorBase`, adapters `adaptarEnderecoVV`, `adaptarEnderecoPC`, `adaptarMoradorVV`, `adaptarMoradorPC`, `adaptarViaCep`, consulta `buscarCepViaCep` (com detecção de CEP genérico), `mascaraCEPPonto` (`00.000-000`) e `formatarEnderecoLinha`.
- **`pessoaAdapter.ts`**: expandido `PessoaBase` com `apelido`, `tipoPessoa`, `isBase`, `solicitouRemocao`, `raw` e parâmetro opcional `resolveAvatar`.
- **`EnderecoCard`**: card glassmorphism unificado com suporte a `onlyDeleteWhenEmpty` e tokens semânticos de cor.
- **`FormEndereco`**: formulário unificado com ViaCEP + trava anti-sobrescrita, autocomplete de logradouro via callback `onBuscarSugestoes`, alerta de CEP genérico, dica para residências S/N (`showSemNumeroHint`) e diff/restauração de valores originais (`originalValues`).

#### 3. Correção de Persistência na Consulta de Fotos WhatsApp (`@ette/shared/sync`)
- Corrigida a ordem de argumentos na chamada de `marcarContatoPesquisadoWhatsApp(pessoaId, status, checkedAt, supabase, tabelaPessoas)` em `GoogleContactsSyncDrawer.tsx`, que antes omitia `checkedAt` e impedia a gravação de `wpp_foto_pesquisada_em` / `wpp_foto_pesquisada_status` no banco (`pessoas` e `customers`).
- Adicionada validação defensiva do cliente Supabase em `marcarContatoPesquisadoWhatsApp` e removida chamada duplicada sem cliente dentro de `buscarFotosWhatsAppModerado`.

#### 4. Documentação
- Adicionado `README.md` completo na raiz da biblioteca com guia de configuração (Tailwind v4 `@source` e tokens semânticos) e exemplos de uso de todos os módulos.

---

## [0.4.0] - 2026-12-02

### 🏷️ Plaquetas Patrimoniais em Lote (Folha A4) + Custos, Operações, Motorista & Ponte Financeira (`@ette/shared/patrimonio`)

Evolução 100% retrocompatível do módulo de patrimônio para facilitar a implantação e integração financeira/operacional em qualquer sistema do ecossistema Ettê.

#### 1. Exportação e Impressão de Plaquetas em Lote em Folha A4 (`PatrimonioEtiquetasLoteModal`)
- Novo componente `PatrimonioEtiquetasLoteModal` para seleção múltipla de bens (com busca e filtros por categoria, local e status) e geração de folhas A4 prontas para impressão ou salvamento em PDF.
- Suporte a 3 grades A4: **2×5** (10 plaquetas/pág — padrão), **2×4** (8/pág — grande para máquinas/veículos) e **3×7** (21/pág — compacto/adesivo A4).
- Opções de múltiplas cópias por bem, guia de corte pontilhada, exibição de local e número de série, além de pré-visualização da folha e espera automática pelo carregamento de todos os QR Codes antes de imprimir.
- `PatrimonioEtiquetaModal` (plaqueta individual) atualizado para impressão limpa em janela dedicada.
- `PatrimonioList` recebeu prop opcional `onImprimirEtiquetasLote` com botão **"Plaquetas A4"**.

#### 2. Camada de Custos, Operações, Abastecimento, Mão de Obra e Motorista (`patrimonio_lancamentos`)
- Novo script SQL `src/patrimonio/sql/002_custos_operacoes_patrimonio.sql` criando a tabela `patrimonio_lancamentos` com suporte a:
  - Tipos: `abastecimento`, `manutencao_preventiva`, `manutencao_corretiva`, `mao_de_obra`, `pecas`, `uso_operacao`, `seguro_imposto`, `melhoria_capex` e `outro`.
  - Quantidade, unidade, valor unitário, custo total, `operador_id`/`operador_nome` (motorista/operador/técnico), `fornecedor_nome` (posto/oficina), `leitura_medidor` (horímetro/hodômetro) e `metadados` (`JSONB`).
  - Campos de ponte externa: `origem_sistema`, `referencia_externa_id`, `referencia_externa_tipo` e `centro_custo_id`.
- Novos métodos em `patrimonioService`: `listarLancamentos`, `registrarLancamento` (atualiza automaticamente horímetro/hodômetro no bem), `excluirLancamento` e `vincularReferenciaExterna`.
- `obterBemPorId` carrega `lancamentos` com fallback silencioso caso o projeto hospedeiro ainda não tenha rodado a migration `002` (retrocompatibilidade total).

#### 3. Motor TCO (`calcularTCO`), Modal de Lançamento e Extensibilidade (`extraTabs`)
- `calcularTCO(bem)` em `depreciacaoEngine.ts`: calcula TCO total, OPEX por categoria, CAPEX, litros abastecidos, consumo médio (`km/L` ou `L/h`) e custo operacional por hora/km.
- `calcularDepreciacao(bem)` passa a considerar também melhorias capitalizáveis (`CAPEX`) registradas em `patrimonio_lancamentos`.
- Novo componente `PatrimonioLancamentoModal`: formulário dinâmico por tipo, seletor de `operadores` cadastrados (com digitação livre), cálculo automático `quantidade × valor unitário` e opção de espelhar o custo no módulo Financeiro do sistema hospedeiro.
- `PatrimonioDetailDrawer`: nova aba **"Custos & Operações"** com painel TCO, atalhos rápidos, filtros, badge de vínculo financeiro e prop **`extraTabs`** para que qualquer aplicação injete abas próprias no dossiê do bem.

---

## [0.3.1] - 2026-12-01

### 🏷️ Suporte Opcional a Ícones nos Marcadores/Grupos de Tags do Google Contacts (`GoogleContactsSyncDrawer`)

- **Nova prop opcional `incluirIconeNasTagsGoogle?: boolean` (padrão: `false`)**:
  - Permite que a aplicação consumidora opte por incluir o ícone/emoji configurado na tag (`icon` ou `icone`) no nome do marcador/grupo criado e sincronizado no Google Contacts (ex: `"VIP ⭐"` em vez de `"VIP"`).
  - Por padrão (`false`), mantém o comportamento anterior de usar apenas o nome puro da tag no grupo do Google, garantindo total retrocompatibilidade com outros sistemas do ecossistema (como Vai e Volta).
  - Aplicado de forma consistente em todo o ciclo de sincronização:
    - Criação de marcadores em lote (`handleSincronizar`) e individual (`handleCriarContatoIndividual`).
    - Detecção de divergências de marcadores no Diff (incluindo detecção de tags ainda não criadas no Google e reconhecimento de eventuais grupos antigos sem ícone para migração automática).
    - Montagem de `memberships` ao criar ou atualizar contatos (`construirPayloadContact`).
    - Match reverso de etiquetas na importação de contatos do Google para o sistema (`handleStartEditImport`).
- **Documentação:** Adicionado guia do módulo em `src/sync/README.md` documentando as props e o uso da opção `incluirIconeNasTagsGoogle`.

---

## [0.3.0] - 2026-11-30

### 🏢 Novo Módulo de Patrimônio & Ativo Imobilizado (`@ette/shared/patrimonio`)

Adicionado módulo universal para gestão de patrimônio empresarial, bens móveis, imóveis, tecnologia, placas solares, veículos e maquinários.

#### 1. Modelagem SQL Autocontida (`src/patrimonio/sql/001_schema_patrimonio.sql`)
- Categorias padronizadas com parâmetros de vida útil e taxas fiscais da Receita Federal / CPC 27.
- Hierarquia de locais físicos e filiais (`patrimonio_locais`).
- Tabela de bens com tombamento único, rastreio por QR Code e atributos dinâmicos flexíveis via `JSONB` (`patrimonio_bens`).
- Rastreamento de histórico de transferências de custódia e setor (`patrimonio_movimentacoes`).
- Manutenções preventivas, corretivas e melhorias capitalizáveis Capex/Opex (`patrimonio_manutencoes`).
- Módulo de auditoria e campanhas de conferência física de inventário (`patrimonio_inventarios`).

#### 2. Motor de Depreciação Contábil & Gerencial (`depreciacaoEngine.ts`)
- Cálculo automático de depreciação mensal por quotas constantes (linear).
- Atualização em tempo real de Valor Contábil Líquido (VCL / Net Book Value).
- Projeção mês a mês de depreciação futura.
- Simulação contábil de reformas e investimentos que agregam valor ao ativo (Capex).

#### 3. Componentes Visuais Prontos (React 19 + Tailwind CSS)
- `PatrimonioDashboardCard`: Balanço financeiro com Total Investido, VCL, Depreciação Acumulada e Ativos em Operação.
- `PatrimonioList`: Grid responsivo de ativos com filtros por categoria, status, busca e badges contábeis.
- `PatrimonioFormDrawer`: Gaveta de cadastro em fluxo único contínuo (single screen) em tela ampla, organizada em cards temáticos (identificação, localização, especificações dinâmicas por categoria e depreciação CPC 27). Inclui seletor de Avatar com compressão nativa Canvas, upload direto para Supabase Storage (bucket `avatars`) e limpeza automática de imagens órfãs/substituídas.
- `PatrimonioDetailDrawer`: Ficha completa do bem (dossiê) com balanço contábil, histórico de manutenções, transferências e projeção de depreciação futura.
- `PatrimonioEtiquetaModal`: Geração de plaqueta patrimonial adesiva / térmica com QR Code para impressão direta.
- `PatrimonioInventarioModal`: Ferramenta para conferência de inventário e bipagem com verificação de divergências.
- `PatrimonioRelatorioModal`: Relatório patrimonial oficial A4 com suporte a orientação Paisagem/Retrato, impressão limpa e isolada via iframe oculto (sem barras de rolagem ou sobreposições) e exportação em formato CSV.

#### 4. Documentação & Storage Idempotente
- `src/patrimonio/sql/001_schema_patrimonio.sql`: Provisionamento automático das 7 tabelas e do bucket de armazenamento `avatars` com políticas RLS idempotentes.
- `src/patrimonio/README.md`: Guia completo de integração para novos projetos e desenvolvedores do ecossistema Ettê.

---

## [0.2.5] - 2026-11-30

### 🚀 Correção de Status de Contato, Filtragem de Contatos Base e Sem Telefone (`GoogleContactsSyncDrawer`)

Esta versão repara inconsistências no cálculo de ícones de status (`✅`/`❌`/`⚠️`), filtragem de contatos sem telefone e isolamento de contatos base (`is_base`/`eh_pessoa_base`) na sincronização com o Google Contacts.

#### 1. Ícones de Status no Nome de Exibição (`gerarNomeDesejado`)
- **Causa da divergência em massa corrigida:** Antes, a função verificava estritamente `pessoa.ativo ? " ✅" : " ❌"`. No PostaCanga a coluna é `is_active` e no Vai e Volta é `ativo`, fazendo com que clientes ativos caíssem sempre no `❌` e virassem divergentes.
- **Restauração da lógica histórica oficial:**
  - Checa se o contato possui telefone ativo cadastrado (`c.is_active !== false && Boolean(c.valor)` em telefone/celular/whatsapp, ou `celular_principal`/`telefone`/`whatsapp`).
  - Se `pessoa.solicitou_remocao`: adiciona `⚠️`.
  - Se `isAtivo && temTelefoneAtivo`: adiciona `✅`.
  - Caso contrário (sem telefone ativo ou inativo): adiciona `❌`.

#### 2. Normalização Universal de Pessoas Base e Status de Remoção
- `normalizarRegistroPessoa` agora unifica:
  - `is_base` e `eh_pessoa_base` (compatível com `customers` do PostaCanga e `pessoas` do Vai e Volta).
  - `solicitou_remocao`: boolean normalizado.
  - `ativo` e `is_active`: normalizados mutuamente.

#### 3. Toggles de UI e Critérios de Filtragem no Diff
- **Novos controles em "Filtros & Opções" no painel esquerdo:**
  - `"Enviar cadastros sem telefone (com vínculos)"` (`sincronizarSemTelefone`, persistido em `localStorage`).
  - `"Enviar pessoas base (árvore genealógica)"` (`sincronizarPessoasBase`, persistido em `localStorage`, padrão `false`).
- **Filtragem inteligente no Diff:**
  - Pessoas base (`is_base`/`eh_pessoa_base`) não são mais enviadas ao Google Contacts como novos cadastros a menos que o toggle `sincronizarPessoasBase` esteja ativado ou o contato já exista no Google.
  - Cadastros sem telefone nem e-mail não são mais enviados como novos contatos caso não possuam vínculos com a opção `sincronizarSemTelefone` ativada.
  - Contatos base também respeitam o filtro na árvore de relações familiares (`familyRelations`).

---

## [0.2.4] - 2026-11-30

### 🚀 Melhorias de Compatibilidade e Correções na Gaveta Sync (`GoogleContactsSyncDrawer`)

Esta versão repara regressões na lógica de verificação de Diff e restabelece a compatibilidade universal com o PostaCanga (`pc_app`) sem quebrar o Vai e Volta (`vv_app`).

#### 1. Busca e Processamento de Relacionamentos Familiares / Multilaterais
- **Nova prop opcional `buscarRelacionamentos`** adicionada a `GoogleContactsSyncDrawerProps`:
  - Permite que a aplicação consumidora forneça uma função que busca a tabela de relacionamentos (ex: `customer_relationships` ou `pessoa_relacionamentos`).
  - Executada em paralelo no `carregarDados` e no `handleAbrirModoWhatsApp`.
- **Processador Multilateral de Relacionamentos:**
  - Calcula a bilateralidade automática dos parentescos (lado direto e lado recíproco via `getReciprocalType`).
  - Mapeia automaticamente vínculos de `contato_responsavel` / `contact_person` (Responsável <-> Associado).
  - Mapeia contatos associados (`associated_contacts`).
  - Injeta os relacionamentos consolidados em `p.relacionamentos` em cada pessoa.
- **Tolerância a Nomes de Campos em Relacionamentos:**
  - Suporta `relacionado_id` e `related_customer_id` indistintamente.
  - Suporta `tipo` e `relationship_type` indistintamente.
  - Suporta `relacionado` e `related_customer` para o objeto do parente.
  - Corrigido o fallback interno `handleAdicionarRelacionamentoInterno` quando `tabelaPessoas === 'customers'`, usando a tabela `customer_relationships` com as colunas corretas (`customer_id`, `related_customer_id`, `relationship_type`).

#### 2. Formatação Padrão de Documento (CPF/CNPJ) e Vínculos nas Notas do Google
- **Restabelecimento de CPF/CNPJ na Biografia/Notas:**
  - O documento é formatado via `mascaraCPFouCNPJ` (`CPF: ...` ou `CNPJ: ...`) e incluído nas notas de envio para o Google Contacts.
  - Também são formatados em linhas separadas: `Responsável: ...`, `Associados: ...` e `Vínculos: Pai/Mãe: Nome | ...`.
  - O campo de comparação no Diff agora é identificado como `'Notas & Documento'`, alinhado ao formato histórico gerado pelo Google Contacts.
  - Mantido simultaneamente o envio em `userDefined` para metadados corporativos da People API.

#### 3. Normalização Universal de Campos de Pessoa
- **Endereço:** Normaliza tanto `p.endereco` (modelo V&V) quanto `p.addresses` com `p.address_number` e `p.address_complement` (modelo PostaCanga).
- **Marcadores e Tags:** Normaliza tags para prover tanto `t.nome` quanto `t.name`.
- **Emojis de Tags Dinâmicos:** A carga inicial de `tagsRes` agora popula `tagEmojis` dinamicamente a partir de `t.icon` do banco de dados.
- **Data de Nascimento:** Normaliza `data_nascimento` ou `birth_date`.
- **Tipo de Pessoa:** Normaliza `tipo_pessoa` ou `customer_type`.

#### 4. Correção no Filtro de Telefones ao Construir Payload
- Na função `construirPayloadContact`, o filtro de telefones utilizava incorretamente `c.tipo === 'telefone'`. Foi atualizado para `isPhoneType(c.tipo)`, garantindo que contatos cadastrados como `'celular'`, `'whatsapp'`, etc., sejam devidamente incluídos ao sincronizar ou atualizar contatos.
