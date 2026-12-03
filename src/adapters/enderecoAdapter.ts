// src/adapters/enderecoAdapter.ts

export interface EnderecoBase {
  id?: string;
  cep: string | null;
  logradouro: string;
  bairro: string | null;
  cidade: string | null;
  uf: string | null;
  numero?: string | null;
  complemento?: string | null;
  totalMoradores?: number;
}

export interface MoradorBase {
  id: string;
  nome: string;
  apelido?: string | null;
  avatarUrl?: string | null;
  ativo?: boolean;
  categoria?: string | null;
  numero?: string | null;
  complemento?: string | null;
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
  return {
    id: registro.id ? String(registro.id) : undefined,
    cep: registro.cep ? String(registro.cep) : null,
    logradouro: String(registro.rua || registro.logradouro || ''),
    bairro: registro.bairro ? String(registro.bairro) : null,
    cidade:
      registro.cidade_nome ||
      registro.cidade?.nome ||
      (typeof registro.cidade === 'string' ? registro.cidade : null),
    uf:
      registro.estado_uf ||
      registro.cidade?.estado?.uf ||
      registro.uf ||
      null,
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
export const adaptarMoradorVV = (registro: Record<string, any>): MoradorBase => ({
  id: String(registro.id),
  nome: String(registro.nome || ''),
  apelido: registro.apelido || null,
  avatarUrl: registro.avatar_path || registro.avatar_url || null,
  ativo: registro.ativo !== false,
  categoria: registro.tipo_pessoa || 'tripulante',
  numero: registro.numero != null ? String(registro.numero) : null,
  complemento: registro.complemento != null ? String(registro.complemento) : null,
});

/**
 * Adapter para moradores do PostaCanga (PC)
 */
export const adaptarMoradorPC = (registro: Record<string, any>): MoradorBase => ({
  id: String(registro.id),
  nome: String(registro.full_name || registro.nome || ''),
  apelido: registro.nickname || registro.apelido || null,
  avatarUrl: registro.caminho_avatar || registro.avatar_url || null,
  ativo: registro.status !== 'inativo' && registro.ativo !== false,
  categoria: registro.customer_type || 'cliente',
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
});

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
