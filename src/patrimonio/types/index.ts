// src/patrimonio/types/index.ts

export type PatrimonioCategoriaId = 
  | 'solar'
  | 'imoveis'
  | 'maquinas'
  | 'ti'
  | 'veiculos'
  | 'moveis'
  | 'instalacoes'
  | 'outro'
  | string;

export type PatrimonioStatus = 
  | 'ativo' 
  | 'em_manutencao' 
  | 'cedido' 
  | 'ocioso' 
  | 'baixado' 
  | 'sucata';

export type CondicaoFisica = 
  | 'novo' 
  | 'excelente' 
  | 'bom' 
  | 'regular' 
  | 'danificado' 
  | 'sucata';

export type MetodoDepreciacao = 
  | 'linear' 
  | 'horas_uso' 
  | 'nao_deprecia';

export type MotivoBaixa = 
  | 'venda' 
  | 'sucata' 
  | 'doacao' 
  | 'perda' 
  | 'roubo' 
  | 'outro';

export type TipoMovimentacao = 
  | 'transferencia_local' 
  | 'troca_responsavel' 
  | 'mudanca_status' 
  | 'baixa' 
  | 'ativacao';

export type TipoManutencao = 
  | 'preventiva' 
  | 'corretiva' 
  | 'melhoria_capitalizavel' 
  | 'revisao' 
  | 'calibracao';

export type TipoLancamentoPatrimonio =
  | 'manutencao_preventiva'
  | 'manutencao_corretiva'
  | 'abastecimento'
  | 'mao_de_obra'
  | 'pecas'
  | 'seguro_imposto'
  | 'melhoria_capex'
  | 'uso_operacao'
  | 'outro';

export type StatusLancamentoPatrimonio =
  | 'agendado'
  | 'em_andamento'
  | 'concluido'
  | 'cancelado';

export interface PatrimonioOperadorOption {
  id?: string;
  nome: string;
  cargo?: string;
}

export interface PatrimonioLancamento {
  id: string;
  bem_id: string;
  tipo: TipoLancamentoPatrimonio;
  titulo: string;
  descricao?: string;
  data_lancamento: string;
  quantidade?: number | null;
  unidade?: string | null;
  valor_unitario?: number | null;
  custo_total: number;
  agrega_valor_ao_bem?: boolean;
  extensao_vida_util_meses?: number;
  operador_id?: string | null;
  operador_nome?: string | null;
  fornecedor_id?: string | null;
  fornecedor_nome?: string | null;
  leitura_medidor?: number | null;
  unidade_medidor?: 'horas' | 'km' | 'ciclos' | string | null;
  proxima_revisao_data?: string | null;
  proxima_revisao_leitura?: number | null;
  origem_sistema?: string | null;
  referencia_externa_id?: string | null;
  referencia_externa_tipo?: string | null;
  centro_custo_id?: string | null;
  status: StatusLancamentoPatrimonio;
  comprovante_url?: string | null;
  metadados?: Record<string, any>;
  empresa_id?: string | null;
  created_at?: string;
  updated_at?: string;
}

export interface ResumoTCOBem {
  valorAquisicao: number;
  totalManutencoes: number;
  totalAbastecimentos: number;
  totalMaoDeObra: number;
  totalPecas: number;
  totalSegurosImpostos: number;
  totalOutrosCustos: number;
  totalCustosOperacionais: number;
  totalMelhoriasCapex: number;
  tcoTotal: number;
  litrosAbastecidos: number;
  consumoMedio?: number | null;
  unidadeConsumo?: string | null;
  custoPorUnidadeMedidor?: number | null;
  unidadeMedidor?: string | null;
  totalRegistros: number;
}

export interface PatrimonioCategoria {
  id: PatrimonioCategoriaId;
  nome: string;
  descricao?: string;
  icone: string;
  cor: string;
  vida_util_anos_padrao: number;
  taxa_depreciacao_anual_padrao: number;
  permite_depreciacao: boolean;
  created_at?: string;
}

export interface PatrimonioLocal {
  id: string;
  nome: string;
  tipo?: 'filial' | 'predio' | 'galpao' | 'sala' | 'talhao' | 'sede' | 'outro' | string;
  codigo?: string;
  parent_id?: string | null;
  endereco?: string;
  descricao?: string;
  ativo?: boolean;
  empresa_id?: string | null;
  created_at?: string;
  updated_at?: string;
}

// Atributos específicos tipados
export interface AtributosSolar {
  potencia_wp?: number;
  eficiencia_pct?: number;
  unidade_consumidora?: string;
  concessionaria?: string;
  modelo_inversor?: string;
  quantidade_paineis?: number;
  garantia_fabricante_anos?: number;
  degradacao_anual_pct?: number;
}

export interface AtributosImovel {
  matricula?: string;
  cartorio?: string;
  itr_iptu?: string;
  area_total_m2?: number;
  area_construida_m2?: number;
  coordenadas_gps?: string;
  tipo_imovel?: 'rural' | 'urbano' | 'comercial' | 'industrial';
  benfeitorias?: string;
}

export interface AtributosTI {
  hostname?: string;
  mac_address?: string;
  processador?: string;
  memoria_ram?: string;
  armazenamento?: string;
  sistema_operacional?: string;
  licenca_so?: string;
  tipo_equipamento?: 'desktop' | 'notebook' | 'servidor' | 'switch' | 'roteador' | 'impressora' | 'smartphone';
}

export interface AtributosVeiculo {
  placa?: string;
  renavam?: string;
  chassi?: string;
  ano_fabricacao?: number;
  ano_modelo?: number;
  hodometro_km?: number;
  combustivel?: 'flex' | 'gasolina' | 'etanol' | 'diesel' | 'eletrico' | 'hibrido';
  seguro_apolice?: string;
  seguro_vencimento?: string;
  ipva_vencimento?: string;
}

export interface AtributosMaquina {
  horimetro_atual?: number;
  potencia_cv?: number;
  tipo_combustivel?: string;
  ano_fabricacao?: number;
  proxima_troca_oleo_horas?: number;
  voltagem?: string;
  capacidade_operacional?: string;
}

export interface AtributosMoveis {
  material?: string;
  cor?: string;
  dimensoes?: string;
  ambiente_sugerido?: string;
}

export type AtributosEspecificos = 
  | AtributosSolar 
  | AtributosImovel 
  | AtributosTI 
  | AtributosVeiculo 
  | AtributosMaquina 
  | AtributosMoveis 
  | Record<string, any>;

export interface PatrimonioBem {
  id: string;
  codigo_patrimonio: string;
  nome: string;
  categoria_id: PatrimonioCategoriaId;
  subtipo?: string;
  status: PatrimonioStatus;
  condicao_fisica: CondicaoFisica;

  // Localização & Responsabilidade
  local_id?: string | null;
  local?: PatrimonioLocal;
  local_detalhe?: string;
  responsavel_id?: string | null;
  responsavel_nome?: string;
  responsavel_documento?: string;

  // Aquisição, Valores e Depreciação
  data_aquisicao: string;
  data_ativacao?: string;
  valor_aquisicao: number;
  valor_residual: number;
  vida_util_meses: number;
  taxa_depreciacao_anual: number;
  metodo_depreciacao: MetodoDepreciacao;
  fornecedor?: string;
  nota_fiscal?: string;
  chave_nfe?: string;
  garantia_ate?: string;
  apolice_seguro?: string;
  seguradora?: string;

  // Identificação e Fotos
  marca?: string;
  modelo?: string;
  numero_serie?: string;
  qrcode_conteudo?: string;
  foto_url?: string;
  fotos_galeria?: string[];

  // Atributos flexíveis
  atributos_especificos?: AtributosEspecificos;

  // Baixa
  data_baixa?: string;
  motivo_baixa?: MotivoBaixa;
  valor_baixa?: number;

  observacoes?: string;
  empresa_id?: string | null;
  created_at?: string;
  updated_at?: string;

  // Relações carregadas opcionalmente
  categoria?: PatrimonioCategoria;
  manutencoes?: PatrimonioManutencao[];
  movimentacoes?: PatrimonioMovimentacao[];
  lancamentos?: PatrimonioLancamento[];
}

export interface PatrimonioMovimentacao {
  id: string;
  bem_id: string;
  tipo: TipoMovimentacao;
  local_origem_id?: string | null;
  local_destino_id?: string | null;
  local_origem?: PatrimonioLocal;
  local_destino?: PatrimonioLocal;
  responsavel_anterior_nome?: string;
  responsavel_novo_nome?: string;
  status_anterior?: PatrimonioStatus;
  status_novo?: PatrimonioStatus;
  data_movimentacao: string;
  motivo?: string;
  autorizado_por?: string;
  termo_responsabilidade_url?: string;
  created_at?: string;
}

export interface PatrimonioManutencao {
  id: string;
  bem_id: string;
  tipo: TipoManutencao;
  titulo: string;
  descricao?: string;
  data_manutencao: string;
  custo_total: number;
  agrega_valor_ao_bem: boolean;
  extensao_vida_util_meses?: number;
  leitura_medidor?: number;
  proxima_revisao_data?: string;
  proxima_revisao_leitura?: number;
  realizado_por?: string;
  status: 'agendada' | 'em_andamento' | 'concluida' | 'cancelada';
  comprovante_url?: string;
  created_at?: string;
  updated_at?: string;
}

export interface PatrimonioInventario {
  id: string;
  titulo: string;
  descricao?: string;
  status: 'em_andamento' | 'concluido' | 'cancelado';
  data_inicio: string;
  data_fim?: string;
  responsavel_nome?: string;
  total_esperado: number;
  total_conferido: number;
  total_divergente: number;
  created_at?: string;
  updated_at?: string;
  itens?: PatrimonioInventarioItem[];
}

export interface PatrimonioInventarioItem {
  id: string;
  inventario_id: string;
  bem_id: string;
  bem?: PatrimonioBem;
  conferido: boolean;
  data_conferencia?: string;
  local_encontrado_id?: string | null;
  local_encontrado?: PatrimonioLocal;
  houve_divergencia_local: boolean;
  condicao_encontrada?: CondicaoFisica;
  conferido_por?: string;
  observacoes?: string;
  created_at?: string;
}

export interface CalculoDepreciacaoResult {
  valorAquisicao: number;
  valorResidual: number;
  baseCalculo: number; // valorAquisicao - valorResidual
  vidaUtilMeses: number;
  mesesDecorridos: number;
  mesesRestantes: number;
  depreciacaoMensal: number;
  depreciacaoAcumulada: number;
  valorContabilLiquido: number; // VCL = valorAquisicao - depreciacaoAcumulada
  percentualDepreciado: number; // 0 a 100%
  statusDepreciacao: 'em_andamento' | 'totalmente_depreciado' | 'nao_depreciavel';
}

export interface ProjecaoDepreciacaoItem {
  mesAno: string; // "YYYY-MM"
  depreciacaoMes: number;
  depreciacaoAcumulada: number;
  valorContabilLiquido: number;
}
