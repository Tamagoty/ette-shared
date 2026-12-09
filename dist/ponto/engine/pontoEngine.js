/** Converte minutos (positivos ou negativos) em string formatada, ex: "+01:30", "-00:15", "08:00" */
export function formatarMinutosHHMM(minutos, comSinal = false) {
    const sinal = minutos < 0 ? '-' : comSinal && minutos > 0 ? '+' : '';
    const abs = Math.abs(Math.round(minutos));
    const h = Math.floor(abs / 60);
    const m = abs % 60;
    return `${sinal}${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}
/** Extrai minutos desde 00:00 a partir de uma string ISO ou HH:mm */
export function extrairMinutosDoDia(horario) {
    if (!horario)
        return 0;
    if (/^\d{2}:\d{2}/.test(horario)) {
        const [h, m] = horario.split(':').map(Number);
        return (h || 0) * 60 + (m || 0);
    }
    const dt = new Date(horario);
    if (Number.isNaN(dt.getTime()))
        return 0;
    return dt.getHours() * 60 + dt.getMinutes();
}
/** Formata um timestamp ISO ou HH:mm para exibição "HH:mm" */
export function formatarHoraCurta(horario) {
    if (!horario)
        return '--:--';
    if (/^\d{2}:\d{2}/.test(horario))
        return horario.slice(0, 5);
    const dt = new Date(horario);
    if (Number.isNaN(dt.getTime()))
        return '--:--';
    return `${String(dt.getHours()).padStart(2, '0')}:${String(dt.getMinutes()).padStart(2, '0')}`;
}
/** Calcula minutos trabalhados em horário noturno (22:00 às 05:00) em um intervalo [inicio, fim] */
function calcularMinutosNoturnosIntervalo(inicioMin, fimMin) {
    if (fimMin <= inicioMin)
        return 0;
    let total = 0;
    for (let m = inicioMin; m < fimMin; m++) {
        const horaDia = ((m % 1440) + 1440) % 1440;
        if (horaDia >= 22 * 60 || horaDia < 5 * 60) {
            total++;
        }
    }
    return total;
}
/** Gera todas as datas YYYY-MM-DD de uma competência YYYY-MM */
export function listarDiasCompetencia(competencia) {
    const [anoStr, mesStr] = competencia.split('-');
    const ano = Number(anoStr);
    const mes = Number(mesStr);
    if (!ano || !mes)
        return [];
    const totalDias = new Date(ano, mes, 0).getDate();
    const dias = [];
    for (let d = 1; d <= totalDias; d++) {
        dias.push(`${ano}-${String(mes).padStart(2, '0')}-${String(d).padStart(2, '0')}`);
    }
    return dias;
}
/** Calcula o espelho de um único dia */
export function calcularDiaPonto(params) {
    const { data, registros, ocorrencia, jornada, valorDiariaColaborador } = params;
    const hojeISO = params.hojeISO || new Date().toISOString().slice(0, 10);
    const diaSemana = new Date(`${data}T12:00:00`).getDay();
    const ordenados = [...registros].sort((a, b) => extrairMinutosDoDia(a.horario) - extrairMinutosDoDia(b.horario));
    const isDiarista = jornada?.modalidade === 'diarista';
    const configDia = jornada?.dias_semana?.find((d) => d.diaSemana === diaSemana);
    const tolerancia = jornada?.tolerancia_minutos ?? 10;
    // Verifica se há marcação de diária/meia-diária nos registros do dia
    const regDiaria = ordenados.find((r) => r.tipo_diaria === 'diaria' || r.tipo_diaria === 'meia_diaria');
    if (regDiaria) {
        const peso = regDiaria.tipo_diaria === 'meia_diaria' ? 0.5 : 1;
        const valorBase = regDiaria.valor_diaria_aplicado ??
            valorDiariaColaborador ??
            jornada?.valor_diaria_padrao ??
            0;
        const valorFinal = regDiaria.valor_diaria_aplicado != null
            ? Number(regDiaria.valor_diaria_aplicado)
            : Number((valorBase * peso).toFixed(2));
        const cargaRef = jornada?.carga_diaria_minutos ?? 480;
        const trabalhadoMin = Math.round(cargaRef * peso);
        return {
            data,
            diaSemana,
            registros: ordenados,
            ocorrencia: ocorrencia || null,
            previstoMin: isDiarista ? trabalhadoMin : (configDia?.ativo ? configDia.cargaMinutos : 0),
            trabalhadoMin,
            extras50Min: 0,
            extras100Min: 0,
            atrasoFaltaMin: 0,
            noturnoMin: 0,
            saldoMin: 0,
            diariaPeso: peso,
            diariaValor: valorFinal,
            inconsistente: false,
            statusDia: regDiaria.tipo_diaria === 'meia_diaria' ? 'meia_diaria' : 'diaria',
        };
    }
    // Ocorrências que abonam ou definem o dia
    if (ocorrencia) {
        const previsto = configDia?.ativo ? configDia.cargaMinutos : 0;
        if (ocorrencia.tipo === 'feriado') {
            return {
                data,
                diaSemana,
                registros: ordenados,
                ocorrencia,
                previstoMin: 0,
                trabalhadoMin: 0,
                extras50Min: 0,
                extras100Min: 0,
                atrasoFaltaMin: 0,
                noturnoMin: 0,
                saldoMin: 0,
                diariaPeso: 0,
                diariaValor: 0,
                inconsistente: false,
                statusDia: 'feriado',
            };
        }
        if (ocorrencia.tipo === 'ferias' || ocorrencia.tipo === 'folga') {
            return {
                data,
                diaSemana,
                registros: ordenados,
                ocorrencia,
                previstoMin: 0,
                trabalhadoMin: 0,
                extras50Min: 0,
                extras100Min: 0,
                atrasoFaltaMin: 0,
                noturnoMin: 0,
                saldoMin: 0,
                diariaPeso: 0,
                diariaValor: 0,
                inconsistente: false,
                statusDia: ocorrencia.tipo,
            };
        }
        if (ocorrencia.abona_horas && ordenados.length === 0) {
            return {
                data,
                diaSemana,
                registros: ordenados,
                ocorrencia,
                previstoMin: previsto,
                trabalhadoMin: previsto,
                extras50Min: 0,
                extras100Min: 0,
                atrasoFaltaMin: 0,
                noturnoMin: 0,
                saldoMin: 0,
                diariaPeso: 0,
                diariaValor: 0,
                inconsistente: false,
                statusDia: 'atestado',
            };
        }
    }
    const previstoMin = isDiarista ? 0 : configDia ? (configDia.ativo ? configDia.cargaMinutos : 0) : (diaSemana === 0 ? 0 : 480);
    // Dia futuro sem batidas
    if (data > hojeISO && ordenados.length === 0) {
        return {
            data,
            diaSemana,
            registros: ordenados,
            ocorrencia: ocorrencia || null,
            previstoMin,
            trabalhadoMin: 0,
            extras50Min: 0,
            extras100Min: 0,
            atrasoFaltaMin: 0,
            noturnoMin: 0,
            saldoMin: 0,
            diariaPeso: 0,
            diariaValor: 0,
            inconsistente: false,
            statusDia: 'futuro',
        };
    }
    // Sem batidas no dia
    if (ordenados.length === 0) {
        if (previstoMin === 0) {
            return {
                data,
                diaSemana,
                registros: [],
                ocorrencia: ocorrencia || null,
                previstoMin: 0,
                trabalhadoMin: 0,
                extras50Min: 0,
                extras100Min: 0,
                atrasoFaltaMin: 0,
                noturnoMin: 0,
                saldoMin: 0,
                diariaPeso: 0,
                diariaValor: 0,
                inconsistente: false,
                statusDia: 'folga',
            };
        }
        return {
            data,
            diaSemana,
            registros: [],
            ocorrencia: ocorrencia || null,
            previstoMin,
            trabalhadoMin: 0,
            extras50Min: 0,
            extras100Min: 0,
            atrasoFaltaMin: previstoMin,
            noturnoMin: 0,
            saldoMin: -previstoMin,
            diariaPeso: 0,
            diariaValor: 0,
            inconsistente: false,
            statusDia: 'falta',
        };
    }
    // Pareamento de batidas (0-1, 2-3, 4-5...)
    const inconsistente = ordenados.length % 2 !== 0;
    let trabalhadoMin = 0;
    let noturnoMin = 0;
    for (let i = 0; i + 1 < ordenados.length; i += 2) {
        const ini = extrairMinutosDoDia(ordenados[i].horario);
        let fim = extrairMinutosDoDia(ordenados[i + 1].horario);
        if (fim < ini)
            fim += 1440; // Virada de meia-noite
        trabalhadoMin += fim - ini;
        noturnoMin += calcularMinutosNoturnosIntervalo(ini, fim);
    }
    const diff = trabalhadoMin - previstoMin;
    let extras50Min = 0;
    let extras100Min = 0;
    let atrasoFaltaMin = 0;
    let saldoMin = 0;
    if (!inconsistente) {
        if (Math.abs(diff) <= tolerancia) {
            saldoMin = 0;
        }
        else if (diff > 0) {
            saldoMin = diff;
            if (diaSemana === 0 || ocorrencia?.tipo === 'feriado') {
                extras100Min = diff;
            }
            else {
                extras50Min = diff;
            }
        }
        else {
            atrasoFaltaMin = Math.abs(diff);
            saldoMin = diff;
        }
    }
    return {
        data,
        diaSemana,
        registros: ordenados,
        ocorrencia: ocorrencia || null,
        previstoMin,
        trabalhadoMin,
        extras50Min,
        extras100Min,
        atrasoFaltaMin,
        noturnoMin,
        saldoMin,
        diariaPeso: 0,
        diariaValor: 0,
        inconsistente,
        statusDia: inconsistente ? 'inconsistente' : 'normal',
    };
}
/** Consolida o espelho mensal completo de um colaborador */
export function calcularEspelhoMensal(params) {
    const { competencia, registros, ocorrencias, jornada, valorDiariaColaborador, salarioBase: salarioBaseParam, hojeISO, } = params;
    const datas = listarDiasCompetencia(competencia);
    const registrosPorDia = new Map();
    registros.forEach((r) => {
        const list = registrosPorDia.get(r.data_referencia) || [];
        list.push(r);
        registrosPorDia.set(r.data_referencia, list);
    });
    const dias = datas.map((data) => {
        const regsDia = registrosPorDia.get(data) || [];
        const ocDia = ocorrencias.find((o) => data >= o.data_inicio && data <= o.data_fim) || null;
        return calcularDiaPonto({
            data,
            registros: regsDia,
            ocorrencia: ocDia,
            jornada,
            valorDiariaColaborador,
            hojeISO,
        });
    });
    let totalPrevistoMin = 0;
    let totalTrabalhadoMin = 0;
    let totalExtras50Min = 0;
    let totalExtras100Min = 0;
    let totalNoturnoMin = 0;
    let totalAtrasosFaltasMin = 0;
    let saldoFinalMin = 0;
    let totalDiarias = 0;
    let valorTotalDiarias = 0;
    let diasInconsistentes = 0;
    let diasTrabalhados = 0;
    let diasFalta = 0;
    dias.forEach((d) => {
        if (d.statusDia !== 'futuro') {
            totalPrevistoMin += d.previstoMin;
        }
        totalTrabalhadoMin += d.trabalhadoMin;
        totalExtras50Min += d.extras50Min;
        totalExtras100Min += d.extras100Min;
        totalNoturnoMin += d.noturnoMin;
        totalAtrasosFaltasMin += d.atrasoFaltaMin;
        saldoFinalMin += d.saldoMin;
        totalDiarias += d.diariaPeso;
        valorTotalDiarias += d.diariaValor;
        if (d.inconsistente)
            diasInconsistentes++;
        if (d.trabalhadoMin > 0 || d.diariaPeso > 0)
            diasTrabalhados++;
        if (d.statusDia === 'falta')
            diasFalta++;
    });
    const salarioBase = salarioBaseParam != null && salarioBaseParam > 0 ? Number(salarioBaseParam) : 0;
    const cargaSemanalMin = jornada?.dias_semana && jornada.dias_semana.length > 0
        ? jornada.dias_semana.reduce((acc, d) => acc + (d.ativo ? d.cargaMinutos : 0), 0)
        : 0;
    // Cálculo proporcional do desconto de faltas/atrasos sobre o salário base
    // Ex: 40h semanais (2400 min/sem) -> divisor mensal padrão de 200h (12000 min)
    // Ex: 44h semanais (2640 min/sem) -> divisor mensal padrão de 220h (13200 min)
    let descontoFaltas = 0;
    let valorRemunerado = valorTotalDiarias;
    if (salarioBase > 0) {
        const divisorMensalMin = cargaSemanalMin > 0 ? cargaSemanalMin * 5 : 12000;
        if (totalAtrasosFaltasMin > 0 && divisorMensalMin > 0) {
            descontoFaltas = Number(Math.min(salarioBase, (salarioBase / divisorMensalMin) * totalAtrasosFaltasMin).toFixed(2));
        }
        valorRemunerado = Number(Math.max(0, salarioBase - descontoFaltas).toFixed(2));
    }
    return {
        competencia,
        dias,
        totalPrevistoMin,
        totalTrabalhadoMin,
        totalExtras50Min,
        totalExtras100Min,
        totalNoturnoMin,
        totalAtrasosFaltasMin,
        saldoFinalMin,
        totalDiarias: Number(totalDiarias.toFixed(2)),
        valorTotalDiarias: Number(valorTotalDiarias.toFixed(2)),
        diasInconsistentes,
        diasTrabalhados,
        diasFalta,
        salarioBase,
        cargaSemanalMin,
        descontoFaltas,
        valorRemunerado,
    };
}
//# sourceMappingURL=pontoEngine.js.map