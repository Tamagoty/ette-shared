// src/adapters/enderecoAdapter.ts

export interface EnderecoBase {
  id?: string;
  tipo?: string | null;
  principal?: boolean;
  cep: string | null;
  logradouro: string;
  bairro: string | null;
  cidade: string | null;
  uf: string | null;
  numero?: string | null;
  complemento?: string | null;
  totalMoradores?: number;
}

export interface MoradorContatoAlternativo {
  nome: string;
  telefone: string;
  tipo?: string;
  ativo?: boolean;
  solicitouRemocao?: boolean;
}

export interface MoradorBase {
  id: string;
  nome: string;
  apelido?: string | null;
  avatarUrl?: string | null;
  ativo?: boolean;
  solicitouRemocao?: boolean;
  telefone?: string | null;
  instagram?: string | null;
  contatoAlternativo?: MoradorContatoAlternativo | null;
  categoria?: string | null;
  numero?: string | null;
  complemento?: string | null;
  raw?: Record<string, any>;
}

export interface ViaCepResponse {
  encontrado: boolean;
  isGenerico: boolean;
  endereco: Omit<EnderecoBase, 'id' | 'totalMoradores'> | null;
  erro?: string;
}

/**
 * Máscara progressiva de CEP no padrão brasileiro com ponto: 00.000-000
 */
export const mascaraCEPPonto = (valor?: string | null): string => {
  if (!valor) return '';
  const digitos = String(valor).replace(/\D/g, '').slice(0, 8);
  if (digitos.length <= 2) return digitos;
  if (digitos.length <= 5) return `${digitos.slice(0, 2)}.${digitos.slice(2)}`;
  return `${digitos.slice(0, 2)}.${digitos.slice(2, 5)}-${digitos.slice(5)}`;
};

/**
 * Adapter para converter registros de 'logradouros' do Vai e Volta (VV) para EnderecoBase.
 * Suporta tanto o retorno de cards (cidade_nome / estado_uf) quanto joins aninhados (cidade.nome / cidade.estado.uf).
 */
export const adaptarEnderecoVV = (registro: Record<string, any>): EnderecoBase => {
  const logObj =
    registro.logradouro && typeof registro.logradouro === 'object'
      ? (registro.logradouro as Record<string, any>)
      : null;

  const cepBruto = logObj?.cep ?? registro.cep ?? null;
  const ruaBruta =
    logObj?.rua ??
    (typeof registro.logradouro === 'string' ? registro.logradouro : null) ??
    registro.rua ??
    '';
  const bairroBruto = logObj?.bairro ?? registro.bairro ?? null;
  const cidadeObj = logObj?.cidade ?? registro.cidade ?? null;
  const cidadeBruta =
    registro.cidade_nome ||
    logObj?.cidade_nome ||
    (typeof cidadeObj === 'object' && cidadeObj !== null ? cidadeObj.nome : null) ||
    (typeof cidadeObj === 'string' ? cidadeObj : null) ||
    null;
  const ufBruta =
    registro.estado_uf ||
    logObj?.estado_uf ||
    (typeof cidadeObj === 'object' && cidadeObj !== null ? cidadeObj.estado?.uf : null) ||
    registro.uf ||
    null;

  return {
    id: registro.id ? String(registro.id) : logObj?.id ? String(logObj.id) : undefined,
    tipo: registro.tipo ? String(registro.tipo) : null,
    principal: Boolean(registro.eh_principal ?? registro.principal ?? false),
    cep: cepBruto ? String(cepBruto) : null,
    logradouro: String(ruaBruta || ''),
    bairro: bairroBruto ? String(bairroBruto) : null,
    cidade: cidadeBruta ? String(cidadeBruta) : null,
    uf: ufBruta ? String(ufBruta) : null,
    numero: registro.numero != null ? String(registro.numero) : null,
    complemento: registro.complemento != null ? String(registro.complemento) : null,
    totalMoradores:
      typeof registro.total_moradores === 'number'
        ? registro.total_moradores
        : Number(registro.total_moradores || 0),
  };
};

/**
 * Adapter para converter registros de 'addresses' do PostaCanga (PC) para EnderecoBase.
 */
export const adaptarEnderecoPC = (registro: Record<string, any>): EnderecoBase => {
  return {
    id: registro.id ? String(registro.id) : undefined,
    cep: registro.cep ? String(registro.cep) : null,
    logradouro: String(registro.street_name || registro.logradouro || registro.rua || ''),
    bairro: registro.neighborhood || registro.bairro || null,
    cidade:
      registro.cities?.name ||
      registro.city_name ||
      registro.cidade_nome ||
      null,
    uf:
      registro.cities?.states?.uf ||
      registro.state_uf ||
      registro.estado_uf ||
      null,
    numero:
      registro.number != null
        ? String(registro.number)
        : registro.numero != null
        ? String(registro.numero)
        : null,
    complemento:
      registro.complement != null
        ? String(registro.complement)
        : registro.complemento != null
        ? String(registro.complemento)
        : null,
    totalMoradores:
      typeof registro.resident_count === 'number'
        ? registro.resident_count
        : Number(registro.resident_count || 0),
  };
};

/**
 * Adapter para converter retorno bruto da API ViaCEP para EnderecoBase + flag de CEP genérico
 */
export const adaptarViaCep = (
  data: Record<string, any>,
  cepOriginal?: string
): ViaCepResponse => {
  if (!data || data.erro) {
    return {
      encontrado: false,
      isGenerico: false,
      endereco: null,
      erro: 'CEP não encontrado.',
    };
  }

  const cepLimpo = String(cepOriginal || data.cep || '').replace(/\D/g, '');
  const logradouro = String(data.logradouro || '').trim();
  const isGenerico = cepLimpo.endsWith('899') || !logradouro;

  return {
    encontrado: true,
    isGenerico,
    endereco: {
      cep: cepLimpo ? mascaraCEPPonto(cepLimpo) : null,
      logradouro,
      bairro: data.bairro ? String(data.bairro).trim() : null,
      cidade: data.localidade ? String(data.localidade).trim() : null,
      uf: data.uf ? String(data.uf).trim() : null,
    },
  };
};

/**
 * Consulta padronizada ao ViaCEP com tratamento de erros e detecção de CEP genérico
 */
export const buscarCepViaCep = async (cep: string): Promise<ViaCepResponse> => {
  const cepLimpo = String(cep || '').replace(/\D/g, '');
  if (cepLimpo.length !== 8) {
    return {
      encontrado: false,
      isGenerico: false,
      endereco: null,
      erro: 'CEP inválido.',
    };
  }

  try {
    const res = await fetch(`https://viacep.com.br/ws/${cepLimpo}/json/`);
    if (!res.ok) {
      return {
        encontrado: false,
        isGenerico: false,
        endereco: null,
        erro: 'Falha ao consultar ViaCEP.',
      };
    }
    const data = await res.json();
    return adaptarViaCep(data, cepLimpo);
  } catch {
    return {
      encontrado: false,
      isGenerico: false,
      endereco: null,
      erro: 'Erro de rede ao consultar ViaCEP.',
    };
  }
};

/**
 * Adapter para moradores do Vai e Volta (VV)
 */
export const adaptarMoradorVV = (
  registro: Record<string, any>,
  resolverAvatarUrl?: (path: string | null | undefined) => string | null
): MoradorBase => {
  const avatarBruto = registro.avatar_path || registro.avatar_url || null;
  return {
    id: String(registro.id),
    nome: String(registro.nome || ''),
    apelido: registro.apelido || null,
    avatarUrl: resolverAvatarUrl ? resolverAvatarUrl(avatarBruto) : avatarBruto,
    ativo: registro.ativo !== false,
    solicitouRemocao: Boolean(registro.solicitou_remocao),
    telefone: registro.telefone || registro.celular || registro.whatsapp || null,
    contatoAlternativo: null,
    categoria: registro.tipo_pessoa || 'tripulante',
    numero: registro.numero != null ? String(registro.numero) : null,
    complemento: registro.complemento != null ? String(registro.complemento) : null,
    raw: registro,
  };
};

/**
 * Adapter para moradores do PostaCanga (PC)
 */
export const adaptarMoradorPC = (
  registro: Record<string, any>,
  resolverAvatarUrl?: (path: string | null | undefined) => string | null
): MoradorBase => {
  const avatarBruto = registro.caminho_avatar || registro.avatar_url || null;
  const rel = registro.active_relative;
  const contatoAlternativo: MoradorContatoAlternativo | null =
    rel && rel.cellphone
      ? {
          nome: String(rel.full_name || ''),
          telefone: String(rel.cellphone),
          tipo: rel.relationship_type ? 'Familiar' : 'Contato',
          ativo: rel.is_active !== false,
          solicitouRemocao: Boolean(rel.solicitou_remocao),
        }
      : null;

  return {
    id: String(registro.id),
    nome: String(registro.full_name || registro.nome || ''),
    apelido: registro.nickname || registro.apelido || null,
    avatarUrl: resolverAvatarUrl ? resolverAvatarUrl(avatarBruto) : avatarBruto,
    ativo:
      registro.is_active !== undefined
        ? Boolean(registro.is_active)
        : registro.status !== 'inativo' && registro.ativo !== false,
    solicitouRemocao: Boolean(registro.solicitou_remocao),
    telefone: registro.cellphone || registro.telefone || null,
    contatoAlternativo,
    categoria: registro.customer_type || 'cliente',
    numero:
      registro.address_number != null
        ? String(registro.address_number)
        : registro.number != null
        ? String(registro.number)
        : registro.numero != null
        ? String(registro.numero)
        : null,
    complemento:
      registro.address_complement != null
        ? String(registro.address_complement)
        : registro.complement != null
        ? String(registro.complement)
        : registro.complemento != null
        ? String(registro.complemento)
        : null,
    raw: registro,
  };
};

/**
 * Formata um EnderecoBase em uma linha legível (ex: "Rua A, 120 (Apto 2) - Centro, Salvador/BA")
 */
export const formatarEnderecoLinha = (endereco?: Partial<EnderecoBase> | null): string => {
  if (!endereco) return '';
  const partes: string[] = [];

  if (endereco.logradouro) {
    let trecho = endereco.logradouro;
    if (endereco.numero) trecho += `, ${endereco.numero}`;
    if (endereco.complemento) trecho += ` (${endereco.complemento})`;
    partes.push(trecho);
  }

  if (endereco.bairro) {
    partes.push(endereco.bairro);
  }

  if (endereco.cidade) {
    partes.push(endereco.uf ? `${endereco.cidade}/${endereco.uf}` : endereco.cidade);
  } else if (endereco.uf) {
    partes.push(endereco.uf);
  }

  return partes.join(' - ');
};
