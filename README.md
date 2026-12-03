# @ette/shared

Biblioteca compartilhada de componentes UI, utilitários, adapters de domínio e módulos funcionais do ecossistema **Ettê** (`vv-app`, `pc_app` e futuros sistemas).

---

## Instalação & Configuração

### 1. Dependência no `package.json` do app consumidor

```json
{
  "dependencies": {
    "@ette/shared": "github:Tamagoty/ette-shared#main"
  }
}
```

### 2. Tailwind CSS v4 (`src/index.css`)

Para que o Tailwind v4 gere todas as classes usadas pelos componentes da biblioteca (tanto em produção via `node_modules` quanto em desenvolvimento local), adicione os `@source` e os tokens semânticos no `src/index.css` do app:

```css
@import "tailwindcss";
@source "../node_modules/@ette/shared";
@source "../../../ette-shared/src"; /* ajuste o caminho relativo conforme a profundidade do app */

@theme {
  /* Cores base do app */
  --color-surface-dark: #071A2B;
  --color-cosmic-void: #040F1A;
  --color-surface-light: #F0F9FF;
  --color-cosmic-light: #8EAEBD;

  /* Tokens Semânticos consumidos pelo @ette/shared */
  --color-brand-primary: #3BAA51;     /* ex: #3BAA51 no VV | #3B82F6 no PC */
  --color-brand-contrast: #052A36;    /* cor do texto sobre botões primary/brand */
  --shadow-neon-brand: 0 0 15px rgba(59, 170, 81, 0.4);
}
```

---

## Módulos & Formas de Uso

### 🎨 UI Base (`@ette/shared` ou `@ette/shared/ui`)

#### `Button`
```tsx
import { Button } from '@ette/shared';

<Button variant="primary" size="md" isLoading={saving} icon={<Save size={16} />}>
  Salvar
</Button>
```
Variantes: `'primary' | 'brand' | 'secondary' | 'outline' | 'danger' | 'ghost'`.

#### `Avatar`
Suporta exibição simples, iniciais automáticas, variantes cósmicas (`'tripulante' | 'comandante' | 'dependente' | 'inativo' | 'default'`) e modo editável com upload de imagem:
```tsx
import { Avatar } from '@ette/shared';

<Avatar
  src={avatarUrl}
  fallback={pessoa.nome}
  size="lg"
  variant="comandante"
  editable
  isCompressing={isCompressing}
  onImageChange={(file) => handleUpload(file)}
/>
```

#### `SearchInput`
```tsx
import { SearchInput } from '@ette/shared';

<SearchInput
  value={busca}
  onChange={setBusca}
  isLoading={carregando}
  placeholder="Buscar por nome, CPF ou telefone..."
/>
```

#### `ConfirmModal` & `useConfirmModal`
```tsx
import { ConfirmModal, useConfirmModal } from '@ette/shared';

const { confirmModalProps, confirm, close } = useConfirmModal();

const handleExcluir = () => {
  confirm({
    title: 'Excluir registro?',
    message: 'Esta ação não pode ser desfeita.',
    actionLabel: 'Excluir',
    actionVariant: 'danger',
    onConfirm: async () => {
      await deletarRegistro();
      close();
    },
  });
};

return <ConfirmModal {...confirmModalProps} />;
```

#### `PessoaSelector` (alias `PessoaAutocomplete`)
Seletor de pessoas/clientes sob demanda com debounce, paginação opcional, hidratação por ID e slots customizáveis:
```tsx
import { PessoaSelector, adaptarPessoaVV } from '@ette/shared';

<PessoaSelector
  label="Responsável"
  value={pessoaId}
  onChange={(id, pessoa) => setPessoaId(id)}
  onSearch={async (termo, page) => {
    const res = await buscarPessoas(termo, page);
    return {
      items: res.data.map((p) => adaptarPessoaVV(p, getAvatarUrl)),
      hasMore: res.hasMore,
      totalCount: res.count,
    };
  }}
  onLoadById={async (id) => {
    const p = await obterPorId(id);
    return p ? adaptarPessoaVV(p, getAvatarUrl) : null;
  }}
  showBadges
/>
```

---

### 📍 Endereços & Adapters (`@ette/shared` ou `@ette/shared/enderecos`)

#### Adapters (`@ette/shared/adapters`)
Desacoplam as tabelas de cada sistema (`pessoas`/`logradouros` no VV e `customers`/`addresses` no PC) sem alterar o banco em produção:
```tsx
import {
  adaptarEnderecoVV,
  adaptarEnderecoPC,
  buscarCepViaCep,
  formatarEnderecoLinha,
} from '@ette/shared';

const endereco = adaptarEnderecoVV(registroDoBanco);
const resumo = formatarEnderecoLinha(endereco);
const viaCep = await buscarCepViaCep('40000-000');
```

#### `EnderecoCard`
```tsx
import { EnderecoCard, adaptarEnderecoVV } from '@ette/shared';

<EnderecoCard
  endereco={adaptarEnderecoVV(logradouro)}
  onVerMoradores={() => abrirMoradores(logradouro)}
  onEditar={() => abrirEdicao(logradouro)}
  onExcluir={() => abrirExclusao(logradouro)}
  onlyDeleteWhenEmpty
/>
```

#### `FormEndereco`
Inclui consulta ViaCEP com debounce, trava anti-sobrescrita (protege CEPs rurais/selecionados do banco), alerta de CEP genérico, dica S/N, autocomplete de logradouros e diff de valores originais:
```tsx
import { FormEndereco, adaptarEnderecoPC } from '@ette/shared';

<FormEndereco
  value={enderecoForm}
  onChange={setEnderecoForm}
  onBuscarSugestoes={async (termo) => {
    const lista = await buscarRuasNoBanco(termo);
    return lista.map(adaptarEnderecoPC);
  }}
  originalValues={valoresOriginais}
  showSemNumeroHint
  onNotify={(msg, type) => (type === 'error' ? toast.error(msg) : toast(msg))}
/>
```

---

### ⚙️ Utilitários (`@ette/shared/utils`)
- **Formatadores:** `formatarCPF`, `mascaraCNPJ`, `mascaraCPFouCNPJ`, `formatarCEP`, `mascaraCEPPonto`, `formatarCelular`, `formatarMoedaBR`, `formatarMoedaBR_Separado`, `converterMoedaParaNumero`.
- **Validadores:** `validarCPF`, `validarCNPJ` (tradicional + alfanumérico IN RFB 2.229/2024).
- **Imagens:** compressão inteligente em canvas e dHash perceptual de 64 bits.
- **Datas:** helpers de conversão BR / ISO / SQL.

---

### 🔄 Outros Módulos Especializados
- **Sincronização Google & WhatsApp:** consulte `src/sync/README.md`.
- **Patrimônio & Ativo Imobilizado:** consulte `src/patrimonio/README.md`.
