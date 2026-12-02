/**
 * Calcula a diferença em meses completos entre duas datas.
 */
export function diferencaEmMeses(dataInicio, dataFim) {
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
export function calcularDepreciacao(bem, dataReferencia = new Date()) {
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
    if (bem.lancamentos && bem.lancamentos.length > 0) {
        for (const l of bem.lancamentos) {
            if ((l.agrega_valor_ao_bem || l.tipo === 'melhoria_capex') && l.status === 'concluido') {
                acrescimoCapex += Number(l.custo_total) || 0;
                extensaoVidaUtil += Number(l.extensao_vida_util_meses) || 0;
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
export function projetarDepreciacao(bem, totalMeses = 24, dataInicioRef) {
    const baseDate = dataInicioRef
        ? (typeof dataInicioRef === 'string' ? new Date(dataInicioRef) : dataInicioRef)
        : new Date();
    const projecoes = [];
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
export function simularImpactoMelhoria(bem, valorMelhoria, extensaoVidaUtilMeses = 0) {
    const bemSimulado = {
        ...bem,
        valor_aquisicao: Number(bem.valor_aquisicao) + valorMelhoria,
        vida_util_meses: Number(bem.vida_util_meses) + extensaoVidaUtilMeses,
    };
    return calcularDepreciacao(bemSimulado);
}
/**
 * Calcula o TCO (Custo Total de Propriedade), consolidando aquisição,
 * lançamentos operacionais (abastecimento, manutenção, mão de obra, peças, seguros),
 * melhorias capitalizáveis (CAPEX) e indicadores de consumo/medidor.
 */
export function calcularTCO(bem) {
    const valorAquisicao = Number(bem.valor_aquisicao) || 0;
    let totalManutencoes = 0;
    let totalAbastecimentos = 0;
    let totalMaoDeObra = 0;
    let totalPecas = 0;
    let totalSegurosImpostos = 0;
    let totalOutrosCustos = 0;
    let totalMelhoriasCapex = 0;
    let litrosAbastecidos = 0;
    let totalRegistros = 0;
    const lancamentosValidos = (bem.lancamentos || []).filter((l) => l.status !== 'cancelado');
    for (const l of lancamentosValidos) {
        totalRegistros += 1;
        const custo = Number(l.custo_total) || 0;
        const isCapex = Boolean(l.agrega_valor_ao_bem || l.tipo === 'melhoria_capex');
        if (isCapex) {
            totalMelhoriasCapex += custo;
            continue;
        }
        switch (l.tipo) {
            case 'manutencao_preventiva':
            case 'manutencao_corretiva':
                totalManutencoes += custo;
                break;
            case 'abastecimento':
                totalAbastecimentos += custo;
                if (l.quantidade && (!l.unidade || l.unidade.toLowerCase() === 'l' || l.unidade.toLowerCase() === 'litros')) {
                    litrosAbastecidos += Number(l.quantidade) || 0;
                }
                break;
            case 'mao_de_obra':
                totalMaoDeObra += custo;
                break;
            case 'pecas':
                totalPecas += custo;
                break;
            case 'seguro_imposto':
                totalSegurosImpostos += custo;
                break;
            default:
                totalOutrosCustos += custo;
                break;
        }
    }
    // Inclui manutenções legadas (patrimonio_manutencoes) se houver
    for (const m of bem.manutencoes || []) {
        if (m.status === 'cancelada')
            continue;
        totalRegistros += 1;
        const custo = Number(m.custo_total) || 0;
        if (m.agrega_valor_ao_bem) {
            totalMelhoriasCapex += custo;
        }
        else {
            totalManutencoes += custo;
        }
    }
    const totalCustosOperacionais = totalManutencoes +
        totalAbastecimentos +
        totalMaoDeObra +
        totalPecas +
        totalSegurosImpostos +
        totalOutrosCustos;
    const tcoTotal = valorAquisicao + totalCustosOperacionais + totalMelhoriasCapex;
    // Cálculo opcional de consumo médio e custo por unidade de medidor (km ou horas)
    const leituras = lancamentosValidos
        .filter((l) => typeof l.leitura_medidor === 'number' && !isNaN(Number(l.leitura_medidor)))
        .sort((a, b) => Number(a.leitura_medidor) - Number(b.leitura_medidor));
    let consumoMedio = null;
    let unidadeConsumo = null;
    let custoPorUnidadeMedidor = null;
    let unidadeMedidor = leituras[leituras.length - 1]?.unidade_medidor ||
        (bem.categoria_id === 'veiculos' ? 'km' : bem.categoria_id === 'maquinas' ? 'horas' : null);
    if (leituras.length >= 2) {
        const delta = Number(leituras[leituras.length - 1].leitura_medidor) -
            Number(leituras[0].leitura_medidor);
        if (delta > 0) {
            custoPorUnidadeMedidor = totalCustosOperacionais / delta;
            if (litrosAbastecidos > 0) {
                if (unidadeMedidor === 'km') {
                    consumoMedio = delta / litrosAbastecidos;
                    unidadeConsumo = 'km/L';
                }
                else {
                    consumoMedio = litrosAbastecidos / delta;
                    unidadeConsumo = 'L/h';
                }
            }
        }
    }
    return {
        valorAquisicao,
        totalManutencoes,
        totalAbastecimentos,
        totalMaoDeObra,
        totalPecas,
        totalSegurosImpostos,
        totalOutrosCustos,
        totalCustosOperacionais,
        totalMelhoriasCapex,
        tcoTotal,
        litrosAbastecidos,
        consumoMedio,
        unidadeConsumo,
        custoPorUnidadeMedidor,
        unidadeMedidor,
        totalRegistros,
    };
}
//# sourceMappingURL=depreciacaoEngine.js.map