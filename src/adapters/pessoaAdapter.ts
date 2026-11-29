// src/adapters/pessoaAdapter.ts

export interface PessoaBase {
  id: string;
  nome: string;
  documento?: string | null;
  telefone?: string | null;
  avatarUrl?: string | null;
  categoria?: string | null;
  ativo?: boolean;
}

/**
 * Adapter para converter registro de 'pessoas' do Vai e Volta para PessoaBase
 */
export const adaptarPessoaVV = (registro: Record<string, any>): PessoaBase => {
  return {
    id: String(registro.id),
    nome: String(registro.nome || ''),
    documento: registro.cpf || registro.documento || null,
    telefone: registro.celular || registro.telefone || null,
    avatarUrl: registro.avatar_path || registro.avatar_url || null,
    categoria: registro.tipo || registro.categoria || 'tripulante',
    ativo: registro.ativo !== false,
  };
};

/**
 * Adapter para converter registro de 'customers' do PostaCanga para PessoaBase
 */
export const adaptarCustomerPC = (registro: Record<string, any>): PessoaBase => {
  return {
    id: String(registro.id),
    nome: String(registro.full_name || registro.nome || ''),
    documento: registro.cpf || registro.cnpj || registro.documento || null,
    telefone: registro.phone || registro.telefone || registro.whatsapp || null,
    avatarUrl: registro.caminho_avatar || registro.avatar_url || null,
    categoria: registro.customer_type || 'cliente',
    ativo: registro.status !== 'inativo' && registro.ativo !== false,
  };
};
