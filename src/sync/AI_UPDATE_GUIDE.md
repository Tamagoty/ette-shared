# Guia para IAs — Atualização da Gaveta Sync (`@ette/shared` `0.13.1`)

Este arquivo existe para orientar agentes de IA ao atualizar apps do ecossistema Ettê (ex: `pc_app`, `vv-app`, etc.) que consomem `GoogleContactsSyncDrawer` de `@ette/shared`.

---

## O que mudou na versão `0.13.1`

Alterações **100% retrocompatíveis** (nenhuma prop nova obrigatória, nenhuma assinatura quebrada) em `src/sync/GoogleContactsSyncDrawer.tsx`:

1. **Erro `409 Conflict` ao criar marcadores/grupos no Google Contacts**
   - Antes: `carregarDados` buscava apenas `pageSize=500` sem paginar (`nextPageToken`). Quando um marcador já existia fora da lista e retornava `409` no `POST /contactGroups`, o erro era apenas logado e o grupo continuava ausente em `googleGroups`.
   - Agora: `listarTodosGruposGoogle` pagina com `nextPageToken` (`pageSize=1000`). Em caso de `409` (no sync em lote ou criação individual), recarrega os grupos do Google uma única vez, reaproveita o `resourceName` existente e não dispara mais re-render intermediário com `setGoogleGroups(tMap)`.

2. **Re-renderização em cascata e congelamento após tempo de uso**
   - `diff` deixou de fazer varreduras lineares `O(N²)` (`.find()` em `googleContacts` e `pessoasDb`) e passou a usar `lookupMaps` memoizados (`O(1)`).
   - `addLog` em `handleSyncToGoogle` agora usa throttling de `150ms` + `flushLogs()` ao final, evitando chamar `setSyncLogs([...logs])` a cada linha.
   - Os 3 `useEffect` de seleção (`selecionadosCreate`, `selecionadosUpdate`, `selecionadosImport`) agora preservam o `Set` anterior se as chaves não mudaram.
   - O polling do WhatsApp (`setWppStatus`) evita disparar novo render quando o status não mudou.
   - Ao fechar a gaveta (`!isOpen`), o componente limpa `photoHashCacheRef`, `photoHashMap` e `syncLogs`.

---

## Como atualizar um app consumidor

1. **Atualizar a dependência `@ette/shared`**
   - Se o app aponta para GitHub (`"github:Tamagoty/ette-shared#main"`):
     - Certifique-se de que as alterações da `0.13.1` já foram buildadas (`npm run build` no `ette-shared`) e enviadas (`git push`) para a branch `main`.
     - No app consumidor, execute:
       ```bash
       npm update @ette/shared
       ```
       (ou reinstale o pacote para atualizar o `dist` em `node_modules/@ette/shared`).

2. **Checklist rápido no wrapper local do app (recomendado, opcional)**
   Verifique o arquivo que envolve `GoogleContactsSyncDrawer` (ex: `src/pages/clientes/components/GoogleContactsSyncDrawer.tsx`) e a página que o renderiza (ex: `ClientesList.tsx`):
   - **Estabilize callbacks com `useCallback`** (especialmente `exportarDados`, `buscarRelacionamentos`, `listarTags`, `atualizarFotoPerfil`, `adicionarRelacionamento` e `onClose`/`onSuccess` na página pai) para evitar recriar funções a cada render.
   - **Renderize a gaveta condicionalmente** (`{isOpen && <GoogleContactsSyncDrawer ... />}`), garantindo desmontagem limpa quando fechada.
   - **Não altere `node_modules/@ette/shared` diretamente** — qualquer ajuste na gaveta deve ser feito em `D:\Projetos\Ettê\ette-shared`, buildado com `npm run build` e versionado.

3. **Como validar após atualizar**
   - Rodar o build do app consumidor (`npm run build`).
   - Abrir a gaveta Sync, testar uma sincronização com etiquetas já existentes no Google e confirmar:
     - Sem loop de `409` / aviso repetido de marcador ausente.
     - Sem travamento da UI ao alternar abas, marcar/desmarcar itens ou rodar sincronização.
     - Sem perda desnecessária das seleções durante a sincronização.
