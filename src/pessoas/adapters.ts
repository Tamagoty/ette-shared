// src/pessoas/adapters.ts
import { adaptarEnderecoPC, adaptarEnderecoVV } from '../adapters/enderecoAdapter.js';
import type {
  ChavePixCanonica,
  ChavePixTipo,
  ContatoCanonico,
  ContatoTipo,
  PessoaCanonica,
  PessoaStatus,
  RelacionamentoCanonico,
  TagCanonica,
} from './types.js';

const normalizarContatoTipo = (tipo?: string | null): ContatoTipo => {
  const t = String(tipo || 'celular').toLowerCase().trim();
  const validos: ContatoTipo[] = [
    'whatsapp',
    'celular',
    'telefone',
    'email',
    'instagram',
    'site',
    'telegram',
    'facebook',
    'tiktok',
    'outro',
  ];
  return validos.includes(t as ContatoTipo) ? (t as ContatoTipo) : 'outro';
};

const normalizarPixTipo = (tipo?: string | null): ChavePixTipo => {
  const t = String(tipo || 'aleatoria').toLowerCase().trim();
  if (t === 'cpf' || t === 'cnpj' || t === 'telefone' || t === 'email' || t === 'aleatoria') {
    return t;
  }
  if (t === 'celular' || t === 'whatsapp') return 'telefone';
  return 'aleatoria';
};

export const adaptarContatoGenerico = (c: Record<string, any>): ContatoCanonico => ({
  id: c.id ? String(c.id) : undefined,
  tipo: normalizarContatoTipo(c.tipo || c.type),
  rotulo: c.rotulo || c.titulo || c.label || 'Pessoal',
  valor: String(c.valor || c.value || ''),
  principal: Boolean(c.principal ?? c.eh_principal ?? c.is_primary ?? false),
  ativo: c.is_active !== false && c.ativo !== false,
});

export const adaptarChavePixGenerica = (p: Record<string, any>): ChavePixCanonica => ({
  id: p.id ? String(p.id) : undefined,
  tipo: normalizarPixTipo(p.tipo || p.tipo_chave_pix),
  chave: String(p.chave || p.chave_pix || p.valor || ''),
  rotulo: p.rotulo || p.banco || p.descricao || undefined,
  principal: Boolean(p.principal ?? p.eh_principal ?? false),
});

export const adaptarTagGenerica = (t: Record<string, any>): TagCanonica => ({
  id: String(t.id),
  nome: String(t.nome || t.name || ''),
  cor: t.cor || t.cor_hex || t.color || null,
  emoji: t.emoji || t.icon || null,
});

/** 1. Vai e Volta (VV) */
export const adaptarPessoaCanonicaVV = (
  r: Record<string, any>,
  resolverAvatarUrl?: (path: string | null | undefined) => string | null
): PessoaCanonica => {
  const ativo = r.ativo !== false;
  const avatarBruto = r.avatar_path || r.avatar_url || null;
  return {
    id: r.id ? String(r.id) : undefined,
    tipo: r.tipo_pessoa === 'pj' ? 'pj' : 'pf',
    nome: String(r.nome || ''),
    apelido: r.apelido || null,
    documento: r.cpf || r.cpf_cnpj || null,
    dataNascimento: r.data_nascimento || null,
    avatarUrl: resolverAvatarUrl ? resolverAvatarUrl(avatarBruto) : avatarBruto,
    status: ativo ? 'ativo' : 'inativo',
    ativo,
    falecido: Boolean(r.falecido),
    empresa: r.empresa || null,
    empresaPjId: r.empresa_pj_id || null,
    departamento: r.departamento || null,
    funcao: r.funcao || null,
    observacoes: r.observacoes || null,
    contatos: Array.isArray(r.contatos) ? r.contatos.map(adaptarContatoGenerico) : [],
    chavesPix: Array.isArray(r.chaves_pix) ? r.chaves_pix.map(adaptarChavePixGenerica) : [],
    tags: Array.isArray(r.tags) ? r.tags.map(adaptarTagGenerica) : [],
    enderecos: r.endereco ? [adaptarEnderecoVV(r.endereco)] : [],
    criadoEm: r.criado_em || null,
    raw: r,
  };
};

/** 2. PostaCanga (PC) */
export const adaptarPessoaCanonicaPC = (
  r: Record<string, any>,
  resolverAvatarUrl?: (path: string | null | undefined) => string | null
): PessoaCanonica => {
  const solicitouRemocao = Boolean(r.solicitou_remocao);
  const ativo = r.is_active !== false && !solicitouRemocao;
  const status: PessoaStatus = solicitouRemocao
    ? 'pediu_remocao'
    : ativo
    ? 'ativo'
    : 'inativo';
  const avatarBruto = r.caminho_avatar || r.avatar_url || null;

  const endBruto = r.addresses || r.address;
  const enderecos = endBruto
    ? [
        adaptarEnderecoPC({
          ...endBruto,
          number: r.address_number ?? endBruto.number,
          complement: r.address_complement ?? endBruto.complement,
        }),
      ]
    : [];

  const rel = r.active_relative;
  const contatoAlternativo =
    rel && rel.is_active !== false && !rel.solicitou_remocao && rel.cellphone
      ? {
          nome: String(rel.full_name || ''),
          telefone: String(rel.cellphone),
          tipo: rel.relationship_type ? 'Familiar' : 'Contato',
        }
      : null;

  return {
    id: r.id ? String(r.id) : undefined,
    tipo: r.tipo_pessoa === 'pj' ? 'pj' : 'pf',
    nome: String(r.full_name || r.nome || ''),
    apelido: r.nickname || r.apelido || null,
    documento: r.cpf || null,
    dataNascimento: r.birth_date || null,
    avatarUrl: resolverAvatarUrl ? resolverAvatarUrl(avatarBruto) : avatarBruto,
    status,
    ativo,
    solicitouRemocao,
    empresa: r.company || null,
    funcao: r.job_title || null,
    observacoes: r.notes || r.observacoes || null,
    contatos: Array.isArray(r.contacts || r.contatos)
      ? (r.contacts || r.contatos).map(adaptarContatoGenerico)
      : [],
    contatoAlternativo,
    chavesPix: [],
    tags: Array.isArray(r.tags) ? r.tags.map(adaptarTagGenerica) : [],
    enderecos,
    criadoEm: r.created_at || null,
    raw: r,
  };
};

export const adaptarRelacionamentoGenerico = (rel: Record<string, any>): RelacionamentoCanonico => {
  const alvo = rel.relacionado || rel.related || {};
  return {
    id: rel.id ? String(rel.id) : undefined,
    relacionadoId: String(rel.relacionado_id || rel.related_customer_id || alvo.id || ''),
    relacionadoNome: alvo.nome || alvo.nome_razao_social || alvo.full_name || rel.relacionado_nome || null,
    relacionadoApelido: alvo.apelido || alvo.apelido_nome_fantasia || alvo.nickname || null,
    relacionadoAvatarUrl: alvo.avatar_url || alvo.avatar_path || null,
    tipo: String(rel.tipo || rel.tipo_vinculo || rel.relationship_type || 'outro'),
    observacao: rel.observacao || rel.observacoes || null,
  };
};

/** 0. Adapter Oficial do Schema Padrão (@ette/shared/pessoas) */
export const adaptarPessoaPadrao = (
  r: Record<string, any>,
  resolverAvatarUrl?: (path: string | null | undefined) => string | null
): PessoaCanonica => {
  const statusRaw = String(r.status || (r.ativo === false ? 'inativo' : 'ativo')).toLowerCase();
  const solicitouRemocao = Boolean(r.solicitou_remocao || statusRaw === 'pediu_remocao');
  const status: PessoaStatus = solicitouRemocao
    ? 'pediu_remocao'
    : statusRaw === 'bloqueado'
    ? 'bloqueado'
    : statusRaw === 'inativo' || r.ativo === false
    ? 'inativo'
    : 'ativo';
  const ativo = status === 'ativo';
  const avatarBruto = r.avatar_url || r.avatar_path || null;
  const listaContatos = r.contatos || r.pessoa_contatos || [];
  const listaPix = r.chaves_pix || r.pessoa_chaves_pix || [];
  const listaRels = r.relacionamentos || r.pessoa_relacionamentos || r.vinculos_familiares || [];
  const listaEnderecos = Array.isArray(r.enderecos)
    ? r.enderecos.map(adaptarEnderecoVV)
    : r.endereco
    ? [adaptarEnderecoVV(r.endereco)]
    : [];

  return {
    id: r.id ? String(r.id) : undefined,
    tipo: (r.tipo_pessoa || r.tipo) === 'pj' ? 'pj' : 'pf',
    nome: String(r.nome || r.nome_razao_social || ''),
    apelido: r.apelido ?? r.apelido_nome_fantasia ?? null,
    documento: r.cpf_cnpj ?? r.cpf ?? null,
    rgIe: r.rg_ie ?? null,
    dataNascimento: r.data_nascimento ?? r.data_nascimento_fundacao ?? null,
    avatarUrl: resolverAvatarUrl ? resolverAvatarUrl(avatarBruto) : avatarBruto,
    status,
    ativo,
    solicitouRemocao,
    falecido: Boolean(r.falecido),
    empresa: r.empresa ?? null,
    empresaPjId: r.empresa_pj_id ?? null,
    departamento: r.departamento ?? null,
    funcao: r.funcao ?? null,
    observacoes: r.observacoes ?? null,
    role: r.role ?? null,
    contatos: Array.isArray(listaContatos) ? listaContatos.map(adaptarContatoGenerico) : [],
    chavesPix: Array.isArray(listaPix) ? listaPix.map(adaptarChavePixGenerica) : [],
    tags: Array.isArray(r.tags) ? r.tags.map(adaptarTagGenerica) : [],
    enderecos: listaEnderecos,
    relacionamentos: Array.isArray(listaRels) ? listaRels.map(adaptarRelacionamentoGenerico) : [],
    criadoEm: r.created_at ?? r.criado_em ?? null,
    raw: r,
  };
};

/** 3. Gestor CM&M (usa nativamente o Schema Padrão Oficial, com fallback retrocompatível) */
export const adaptarPessoaCanonicaCMEM = (
  r: Record<string, any>,
  resolverAvatarUrl?: (path: string | null | undefined) => string | null
): PessoaCanonica => adaptarPessoaPadrao(r, resolverAvatarUrl);

/** 4. AgroGestor (AG) */
export const adaptarPessoaCanonicaAG = (
  r: Record<string, any>,
  resolverAvatarUrl?: (path: string | null | undefined) => string | null
): PessoaCanonica => {
  const ativo = r.is_active !== false;
  const avatarBruto = r.avatar_path || null;
  return {
    id: r.id ? String(r.id) : undefined,
    tipo: r.entity_type === 'Jurídica' ? 'pj' : 'pf',
    nome: String(r.nome || ''),
    apelido: r.apelido || null,
    documento: r.cpf || null,
    dataNascimento: r.data_nascimento || null,
    avatarUrl: resolverAvatarUrl ? resolverAvatarUrl(avatarBruto) : avatarBruto,
    status: ativo ? 'ativo' : 'inativo',
    ativo,
    observacoes: r.observacoes || null,
    contatos: Array.isArray(r.contatos) ? r.contatos.map(adaptarContatoGenerico) : [],
    chavesPix: [],
    tags: Array.isArray(r.tags) ? r.tags.map(adaptarTagGenerica) : [],
    enderecos: Array.isArray(r.enderecos) ? r.enderecos.map(adaptarEnderecoVV) : [],
    criadoEm: r.created_at || null,
    raw: r,
  };
};

/** 5. bolETzao */
export const adaptarPessoaCanonicaBolETzao = (
  r: Record<string, any>,
  resolverAvatarUrl?: (path: string | null | undefined) => string | null
): PessoaCanonica => {
  const ativo = r.ativo !== false;
  const avatarBruto = r.avatar_path || null;
  const chavesPix: ChavePixCanonica[] = r.chave_pix
    ? [
        adaptarChavePixGenerica({
          tipo: r.tipo_chave_pix,
          chave: r.chave_pix,
          principal: true,
        }),
      ]
    : [];

  return {
    id: r.id ? String(r.id) : undefined,
    tipo: 'pf',
    nome: String(r.nome || ''),
    apelido: r.apelido || null,
    documento: r.cpf || null,
    dataNascimento: r.data_nascimento || null,
    avatarUrl: resolverAvatarUrl ? resolverAvatarUrl(avatarBruto) : avatarBruto,
    status: ativo ? 'ativo' : 'inativo',
    ativo,
    role: r.role || null,
    contatos: Array.isArray(r.contatos) ? r.contatos.map(adaptarContatoGenerico) : [],
    chavesPix,
    tags: Array.isArray(r.tags) ? r.tags.map(adaptarTagGenerica) : [],
    enderecos: r.endereco ? [adaptarEnderecoVV(r.endereco)] : [],
    criadoEm: r.criado_em || null,
    raw: r,
  };
};

/** 6. TupperLive (TW) */
export const adaptarPessoaCanonicaTW = (r: Record<string, any>): PessoaCanonica => {
  const statusRaw = String(r.status || 'ativo').toLowerCase();
  const status: PessoaStatus =
    statusRaw === 'pediu_remocao'
      ? 'pediu_remocao'
      : statusRaw === 'desativado' || statusRaw === 'inativo'
      ? 'inativo'
      : 'ativo';

  return {
    id: r.id ? String(r.id) : undefined,
    tipo: String(r.cpf_cnpj || '').replace(/\D/g, '').length > 11 ? 'pj' : 'pf',
    nome: String(r.nome || ''),
    apelido: r.apelido || null,
    documento: r.cpf_cnpj || null,
    dataNascimento: r.data_nascimento || null,
    avatarUrl: r.avatar_url || null,
    status,
    ativo: status === 'ativo',
    solicitouRemocao: status === 'pediu_remocao',
    empresa: r.empresa || null,
    empresaPjId: r.empresa_pj_id || null,
    departamento: r.departamento || null,
    funcao: r.funcao || null,
    observacoes: r.observacoes || null,
    role: r.role || null,
    contatos: Array.isArray(r.contatos_json || r.contatos)
      ? (r.contatos_json || r.contatos).map(adaptarContatoGenerico)
      : [],
    chavesPix: [],
    tags: Array.isArray(r.tags) ? r.tags.map(adaptarTagGenerica) : [],
    enderecos: r.endereco ? [adaptarEnderecoVV(r.endereco)] : [],
    criadoEm: r.criado_em || null,
    raw: r,
  };
};
