# Changelog - @ette/shared

Todas as alterações notáveis desta biblioteca são documentadas neste arquivo.
O formato é baseado em [Keep a Changelog](https://keepachangelog.com/pt-BR/1.0.0/) e este projeto segue [Versionamento Semântico](https://semver.org/lang/pt-BR/).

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
