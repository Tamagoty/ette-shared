// src/adapters/pessoaAdapter.ts

export interface PessoaBase {
  id: string;
  nome: string;
  apelido?: string | null;
  documento?: string | null;
  telefone?: string | null;
  avatarUrl?: string | null;
  categoria?: string | null;
  tipoPessoa?: 'pf' | 'pj';
  ativo?: boolean;
  isBase?: boolean;
  solicitouRemocao?: boolean;
  raw?: Record<string, any>;
}

/**
 * Adapter para converter registro de 'pessoas' do Vai e Volta para PessoaBase
 */
export const adaptarPessoaVV = (
  registro: Record<string, any>,
  resolveAvatar?: (path: string | null) => string | null
): PessoaBase => {
  const rawAvatar = registro.avatar_path || registro.avatar_url || null;
  const tipoRaw = String(registro.tipo_pessoa || registro.tipo || '').toLowerCase();
  return {
    id: String(registro.id),
    nome: String(registro.nome || ''),
    apelido: registro.apelido || null,
    documento: registro.cpf || registro.cpf_cnpj || registro.documento || null,
    telefone: registro.celular || registro.telefone || null,
    avatarUrl: resolveAvatar ? resolveAvatar(rawAvatar) : rawAvatar,
    categoria: registro.tipo || registro.categoria || 'tripulante',
    tipoPessoa: tipoRaw === 'pj' ? 'pj' : 'pf',
    ativo: registro.ativo !== false,
    raw: registro,
  };
};

/**
 * Adapter para converter registro de 'customers' do PostaCanga para PessoaBase
 */
export const adaptarCustomerPC = (
  registro: Record<string, any>,
  resolveAvatar?: (path: string | null) => string | null
): PessoaBase => {
  const rawAvatar = registro.caminho_avatar || registro.avatar_url || null;
  const tipoRaw = String(registro.tipo_pessoa || '').toLowerCase();
  return {
    id: String(registro.id),
    nome: String(registro.full_name || registro.nome || ''),
    apelido: registro.nickname || registro.apelido || null,
    documento: registro.cpf || registro.cnpj || registro.documento || null,
    telefone: registro.phone || registro.telefone || registro.whatsapp || null,
    avatarUrl: resolveAvatar ? resolveAvatar(rawAvatar) : rawAvatar,
    categoria: registro.customer_type || 'cliente',
    tipoPessoa: tipoRaw === 'pj' ? 'pj' : 'pf',
    ativo: registro.is_active !== false && registro.status !== 'inativo' && registro.ativo !== false,
    isBase: Boolean(registro.is_base),
    solicitouRemocao: Boolean(registro.solicitou_remocao),
    raw: registro,
  };
};
