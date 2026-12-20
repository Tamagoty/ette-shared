# Módulo Sync (`@ette/shared/sync`)

Componente compartilhado `GoogleContactsSyncDrawer` para sincronização bidirecional de contatos, fotos (Google e WhatsApp), relacionamentos familiares e marcadores/etiquetas entre sistemas do ecossistema Ettê e o Google Contacts.

---

## Uso Básico

```tsx
import { GoogleContactsSyncDrawer } from '@ette/shared';

<GoogleContactsSyncDrawer
  isOpen={isOpen}
  onClose={onClose}
  onSuccess={onSuccess}
  supabase={supabase}
  appName="PostaCanga"
  groupName="PostaCangas"
  entityLabel="Cliente"
  appIdKey="PC_ID"
  tabelaPessoas="customers"
  tabelaConfiguracoes="app_settings"
  storageBucket="avatares"
  incluirIconeNasTagsGoogle={true}
  exportarDados={exportarDados}
  buscarRelacionamentos={buscarRelacionamentos}
  listarTags={listarTags}
/>
```

---

## Propriedade Opcional: `incluirIconeNasTagsGoogle`

- **Tipo:** `boolean`
- **Padrão:** `false`
- **Objetivo:** Define se o ícone/emoji da tag (campo `icon` ou `icone` retornado por `listarTags` ou na lista `pessoa.tags`) deve ser concatenado ao nome do marcador/grupo criado e buscado no Google Contacts.

### Comportamento

| Valor | Exemplo de Tag no Banco | Nome do Grupo no Google Contacts |
| :--- | :--- | :--- |
| `false` *(padrão)* | `{ name: "VIP", icon: "⭐" }` | `VIP` |
| `true` | `{ name: "VIP", icon: "⭐" }` | `VIP ⭐` |
| `true` | `{ name: "Geral", icon: null }` | `Geral` |

### O que é sincronizado quando `incluirIconeNasTagsGoogle={true}`

1. **Criação de marcadores:** novos grupos criados em lote ou individualmente no Google Contacts recebem o nome formatado (`Nome Ícone`).
2. **Comparação de Diff e `memberships`:** o diff verifica a presença do marcador com ícone e, caso o contato ainda esteja vinculado a um marcador antigo sem ícone, o sistema o reconhece como gerenciado para substituí-lo automaticamente na sincronização.
3. **Importação Google → App:** ao importar um contato do Google, o componente reconhece tanto o marcador com ícone (`"VIP ⭐"`) quanto sem ícone (`"VIP"`).
4. **Proteção contra duplicação:** se o nome da tag já terminar com o próprio ícone, ele não é duplicado.

---

## Atualização em Outros Apps (Guia para IAs)

Consulte [AI_UPDATE_GUIDE.md](./AI_UPDATE_GUIDE.md) para o resumo da versão `0.13.1` (correções de erro `409`, re-renderizações e congelamento) e o checklist de atualização nos apps consumidores.
