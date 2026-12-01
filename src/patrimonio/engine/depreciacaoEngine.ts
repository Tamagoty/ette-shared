// src/patrimonio/engine/depreciacaoEngine.ts
import type { 
  PatrimonioBem, 
  CalculoDepreciacaoResult, 
  ProjecaoDepreciacaoItem 
} from '../types/index.js';

/**
 * Calcula a diferença em meses completos entre duas datas.
 */
export function diferencaEmMeses(dataInicio: Date, dataFim: Date): number {
  const anos = dataFim.getFullYear() - dataInicio.getFullYear();
  const meses = dataFim.getMonth() - dataInicio.getMonth();
  const dias = dataFim.getDate() - dataInicio.getDate();
  
  let totalMeses = anos * 12 + meses;
  if (dias < 0) {
    totalMeses -= 1;
  }
  return Math.max(0, totalMeses);
}

/**
 * Realiza o cálculo contábil e gerencial de depreciação de um bem patrimonial
 * em conformidade com as normas do CPC 27 (IAS 16) e Instrução Normativa RFB nº 1700/2017.
 */
export function calcularDepreciacao(
  bem: PatrimonioBem,
  dataReferencia: Date | string = new Date()
): CalculoDepreciacaoResult {
  const refDate = typeof dataReferencia === 'string' ? new Date(dataReferencia) : dataReferencia;
  
  // Bens não depreciáveis (terrenos, itens de método não deprecia, etc)
  const isTerreno = bem.categoria_id === 'imoveis' && bem.subtipo?.toLowerCase() === 'terreno';
  if (bem.metodo_depreciacao === 'nao_deprecia' || isTerreno) {
    return {
      valorAquisicao: Number(bem.valor_aquisicao) || 0,
      valorResidual: Number(bem.valor_residual) || 0,
      baseCalculo: 0,
      vidaUtilMeses: 0,
      mesesDecorridos: 0,
      mesesRestantes: 0,
      depreciacaoMensal: 0,
      depreciacaoAcumulada: 0,
      valorContabilLiquido: Number(bem.valor_aquisicao) || 0,
      percentualDepreciado: 0,
      statusDepreciacao: 'nao_depreciavel',
    };
  }

  // Somar melhorias capitalizáveis (Capex) que agregam valor ao bem
  let acrescimoCapex = 0;
  let extensaoVidaUtil = 0;
  if (bem.manutencoes && bem.manutencoes.length > 0) {
    for (const m of bem.manutencoes) {
      if (m.agrega_valor_ao_bem && m.status === 'concluida') {
        acrescimoCapex += Number(m.custo_total) || 0;
        extensaoVidaUtil += Number(m.extensao_vida_util_meses) || 0;
      }
    }
  }

  const valorAquisicaoTotal = (Number(bem.valor_aquisicao) || 0) + acrescimoCapex;
  const valorResidual = Number(bem.valor_residual) || 0;
  const baseCalculo = Math.max(0, valorAquisicaoTotal - valorResidual);
  const vidaUtilMeses = Math.max(1, (Number(bem.vida_util_meses) || 120) + extensaoVidaUtil);

  // Início da depreciação: data de ativação ou data de aquisição
  const dataInicioStr = bem.data_ativacao || bem.data_aquisicao || new Date().toISOString().split('T')[0];
  const dataInicio = new Date(dataInicioStr);

  const mesesDecorridos = diferencaEmMeses(dataInicio, refDate);
  const mesesRestantes = Math.max(0, vidaUtilMeses - mesesDecorridos);

  const depreciacaoMensal = baseCalculo > 0 ? baseCalculo / vidaUtilMeses : 0;
  const depreciacaoAcumulada = Math.min(baseCalculo, depreciacaoMensal * mesesDecorridos);
  const valorContabilLiquido = Math.max(valorResidual, valorAquisicaoTotal - depreciacaoAcumulada);
  const percentualDepreciado = baseCalculo > 0 ? Math.min(100, (depreciacaoAcumulada / baseCalculo) * 100) : 0;

  const statusDepreciacao = mesesDecorridos >= vidaUtilMeses ? 'totalmente_depreciado' : 'em_andamento';

  return {
    valorAquisicao: valorAquisicaoTotal,
    valorResidual,
    baseCalculo,
    vidaUtilMeses,
    mesesDecorridos,
    mesesRestantes,
    depreciacaoMensal,
    depreciacaoAcumulada,
    valorContabilLiquido,
    percentualDepreciado,
    statusDepreciacao,
  };
}

/**
 * Gera a projeção mês a mês da depreciação futura até a liquidação contábil ou limite de meses.
 */
export function projetarDepreciacao(
  bem: PatrimonioBem,
  totalMeses: number = 24,
  dataInicioRef?: Date | string
): ProjecaoDepreciacaoItem[] {
  const baseDate = dataInicioRef 
    ? (typeof dataInicioRef === 'string' ? new Date(dataInicioRef) : dataInicioRef)
    : new Date();

  const projecoes: ProjecaoDepreciacaoItem[] = [];

  for (let i = 0; i < totalMeses; i++) {
    const iterDate = new Date(baseDate.getFullYear(), baseDate.getMonth() + i, 1);
    const ano = iterDate.getFullYear();
    const mes = String(iterDate.getMonth() + 1).padStart(2, '0');
    const mesAno = `${ano}-${mes}`;

    const calculo = calcularDepreciacao(bem, iterDate);

    projecoes.push({
      mesAno,
      depreciacaoMes: calculo.depreciacaoMensal,
      depreciacaoAcumulada: calculo.depreciacaoAcumulada,
      valorContabilLiquido: calculo.valorContabilLiquido,
    });

    if (calculo.statusDepreciacao === 'totalmente_depreciado') {
      break;
    }
  }

  return projecoes;
}

/**
 * Simula o impacto financeiro de uma reforma ou melhoria capitalizável (Capex) no bem.
 */
export function simularImpactoMelhoria(
  bem: PatrimonioBem,
  valorMelhoria: number,
  extensaoVidaUtilMeses: number = 0
): CalculoDepreciacaoResult {
  const bemSimulado: PatrimonioBem = {
    ...bem,
    valor_aquisicao: Number(bem.valor_aquisicao) + valorMelhoria,
    vida_util_meses: Number(bem.vida_util_meses) + extensaoVidaUtilMeses,
  };
  return calcularDepreciacao(bemSimulado);
}
