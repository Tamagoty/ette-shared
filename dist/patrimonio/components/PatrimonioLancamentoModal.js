import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
// src/patrimonio/components/PatrimonioLancamentoModal.tsx
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Wrench, Fuel, Users, Cog, Shield, TrendingUp, Gauge, Receipt, Save, Link2, } from 'lucide-react';
export const TIPOS_LANCAMENTO_CONFIG = [
    {
        id: 'abastecimento',
        label: 'Abastecimento',
        curto: 'Abastec.',
        icone: Fuel,
        cor: 'amber',
        unidadePadrao: 'L',
        sugestaoTitulo: 'Abastecimento de Combustível',
    },
    {
        id: 'manutencao_preventiva',
        label: 'Manutenção Preventiva',
        curto: 'Preventiva',
        icone: Wrench,
        cor: 'emerald',
        unidadePadrao: 'un',
        sugestaoTitulo: 'Revisão / Manutenção Preventiva',
    },
    {
        id: 'manutencao_corretiva',
        label: 'Manutenção Corretiva',
        curto: 'Corretiva',
        icone: Wrench,
        cor: 'rose',
        unidadePadrao: 'un',
        sugestaoTitulo: 'Reparo / Manutenção Corretiva',
    },
    {
        id: 'mao_de_obra',
        label: 'Mão de Obra / Operador',
        curto: 'Mão de Obra',
        icone: Users,
        cor: 'blue',
        unidadePadrao: 'h',
        sugestaoTitulo: 'Mão de Obra / Diária de Operação',
    },
    {
        id: 'pecas',
        label: 'Peças & Insumos',
        curto: 'Peças',
        icone: Cog,
        cor: 'orange',
        unidadePadrao: 'un',
        sugestaoTitulo: 'Compra / Troca de Peças',
    },
    {
        id: 'uso_operacao',
        label: 'Diário de Uso / Motorista',
        curto: 'Uso / Viagem',
        icone: Gauge,
        cor: 'cyan',
        unidadePadrao: 'h',
        sugestaoTitulo: 'Registro de Operação / Uso',
    },
    {
        id: 'seguro_imposto',
        label: 'Seguro / IPVA / Taxas',
        curto: 'Seguros',
        icone: Shield,
        cor: 'indigo',
        unidadePadrao: 'un',
        sugestaoTitulo: 'Seguro / Licenciamento / Imposto',
    },
    {
        id: 'melhoria_capex',
        label: 'Melhoria (CAPEX)',
        curto: 'CAPEX',
        icone: TrendingUp,
        cor: 'purple',
        unidadePadrao: 'un',
        sugestaoTitulo: 'Reforma / Melhoria que Agrega Valor',
    },
    {
        id: 'outro',
        label: 'Outra Despesa',
        curto: 'Outro',
        icone: Receipt,
        cor: 'slate',
        unidadePadrao: 'un',
        sugestaoTitulo: 'Despesa Operacional',
    },
];
export const PatrimonioLancamentoModal = ({ isOpen, onClose, bem, tipoInicial = 'abastecimento', operadores = [], habilitarIntegracaoFinanceira = false, labelIntegracaoFinanceira = 'Lançar automaticamente no módulo Financeiro (Despesas)', onSalvar, }) => {
    const [tipo, setTipo] = useState(tipoInicial);
    const [titulo, setTitulo] = useState('');
    const [dataLancamento, setDataLancamento] = useState(new Date().toISOString().split('T')[0]);
    const [quantidade, setQuantidade] = useState('');
    const [unidade, setUnidade] = useState('L');
    const [valorUnitario, setValorUnitario] = useState('');
    const [custoTotal, setCustoTotal] = useState('');
    const [operadorId, setOperadorId] = useState('');
    const [operadorNome, setOperadorNome] = useState('');
    const [fornecedorNome, setFornecedorNome] = useState('');
    const [leituraMedidor, setLeituraMedidor] = useState('');
    const [unidadeMedidor, setUnidadeMedidor] = useState('horas');
    const [proximaRevisaoData, setProximaRevisaoData] = useState('');
    const [proximaRevisaoLeitura, setProximaRevisaoLeitura] = useState('');
    const [agregaValor, setAgregaValor] = useState(false);
    const [extensaoVidaUtil, setExtensaoVidaUtil] = useState('0');
    const [tipoCombustivel, setTipoCombustivel] = useState('diesel');
    const [tanqueCheio, setTanqueCheio] = useState(true);
    const [descricao, setDescricao] = useState('');
    const [gerarDespesaFinanceira, setGerarDespesaFinanceira] = useState(habilitarIntegracaoFinanceira);
    const [salvando, setSalvando] = useState(false);
    const [erro, setErro] = useState(null);
    useEffect(() => {
        if (!isOpen || !bem)
            return;
        const cfg = TIPOS_LANCAMENTO_CONFIG.find((t) => t.id === tipoInicial) ||
            TIPOS_LANCAMENTO_CONFIG[0];
        setTipo(cfg.id);
        setTitulo(cfg.sugestaoTitulo);
        setUnidade(cfg.unidadePadrao);
        setDataLancamento(new Date().toISOString().split('T')[0]);
        setQuantidade('');
        setValorUnitario('');
        setCustoTotal('');
        setOperadorId(bem.responsavel_id || '');
        setOperadorNome(bem.responsavel_nome || '');
        setFornecedorNome('');
        setDescricao('');
        setProximaRevisaoData('');
        setProximaRevisaoLeitura('');
        setAgregaValor(cfg.id === 'melhoria_capex');
        setExtensaoVidaUtil('0');
        setGerarDespesaFinanceira(habilitarIntegracaoFinanceira && cfg.id !== 'uso_operacao');
        setErro(null);
        const isVeiculo = bem.categoria_id === 'veiculos';
        setUnidadeMedidor(isVeiculo ? 'km' : 'horas');
        const attrs = bem.atributos_especificos || {};
        const leituraAtual = isVeiculo ? attrs.hodometro_km : attrs.horimetro_atual;
        setLeituraMedidor(leituraAtual !== undefined && leituraAtual !== null ? String(leituraAtual) : '');
        if (attrs.tipo_combustivel || attrs.combustivel) {
            setTipoCombustivel(attrs.tipo_combustivel || attrs.combustivel);
        }
    }, [isOpen, bem, tipoInicial, habilitarIntegracaoFinanceira]);
    const handleTrocarTipo = (novoTipo) => {
        setTipo(novoTipo);
        const cfg = TIPOS_LANCAMENTO_CONFIG.find((t) => t.id === novoTipo);
        if (cfg) {
            setTitulo(cfg.sugestaoTitulo);
            setUnidade(cfg.unidadePadrao);
        }
        setAgregaValor(novoTipo === 'melhoria_capex');
        if (novoTipo === 'uso_operacao') {
            setGerarDespesaFinanceira(false);
        }
        else if (habilitarIntegracaoFinanceira) {
            setGerarDespesaFinanceira(true);
        }
    };
    // Auto-calcula custo total quando quantidade e valor unitário são preenchidos
    const handleQuantidadeChange = (val) => {
        setQuantidade(val);
        const q = parseFloat(val.replace(',', '.'));
        const u = parseFloat(valorUnitario.replace(',', '.'));
        if (!isNaN(q) && !isNaN(u) && q > 0 && u > 0) {
            setCustoTotal((q * u).toFixed(2));
        }
    };
    const handleValorUnitarioChange = (val) => {
        setValorUnitario(val);
        const q = parseFloat(quantidade.replace(',', '.'));
        const u = parseFloat(val.replace(',', '.'));
        if (!isNaN(q) && !isNaN(u) && q > 0 && u > 0) {
            setCustoTotal((q * u).toFixed(2));
        }
    };
    const handleSelecionarOperador = (idSel) => {
        setOperadorId(idSel);
        const found = operadores.find((o) => o.id === idSel);
        if (found) {
            setOperadorNome(found.nome);
        }
    };
    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!bem)
            return;
        if (!titulo.trim()) {
            setErro('Informe um título para o lançamento.');
            return;
        }
        const custoNum = parseFloat((custoTotal || '0').replace(',', '.')) || 0;
        const qtdNum = quantidade ? parseFloat(quantidade.replace(',', '.')) : null;
        const unitNum = valorUnitario ? parseFloat(valorUnitario.replace(',', '.')) : null;
        const medNum = leituraMedidor ? parseFloat(leituraMedidor.replace(',', '.')) : null;
        const proxMedNum = proximaRevisaoLeitura
            ? parseFloat(proximaRevisaoLeitura.replace(',', '.'))
            : null;
        const metadados = {};
        if (tipo === 'abastecimento') {
            metadados.tipo_combustivel = tipoCombustivel;
            metadados.tanque_cheio = tanqueCheio;
        }
        const payload = {
            bem_id: bem.id,
            tipo,
            titulo: titulo.trim(),
            descricao: descricao.trim() || undefined,
            data_lancamento: dataLancamento,
            quantidade: qtdNum !== null && !isNaN(qtdNum) ? qtdNum : null,
            unidade: unidade || null,
            valor_unitario: unitNum !== null && !isNaN(unitNum) ? unitNum : null,
            custo_total: custoNum,
            agrega_valor_ao_bem: agregaValor || tipo === 'melhoria_capex',
            extensao_vida_util_meses: agregaValor || tipo === 'melhoria_capex'
                ? parseInt(extensaoVidaUtil || '0', 10) || 0
                : 0,
            operador_id: operadorId || null,
            operador_nome: operadorNome.trim() || null,
            fornecedor_nome: fornecedorNome.trim() || null,
            leitura_medidor: medNum !== null && !isNaN(medNum) ? medNum : null,
            unidade_medidor: medNum !== null && !isNaN(medNum) ? unidadeMedidor : null,
            proxima_revisao_data: proximaRevisaoData || null,
            proxima_revisao_leitura: proxMedNum !== null && !isNaN(proxMedNum) ? proxMedNum : null,
            status: 'concluido',
            metadados,
        };
        setSalvando(true);
        setErro(null);
        try {
            await onSalvar(payload, {
                gerarDespesaFinanceira: habilitarIntegracaoFinanceira && gerarDespesaFinanceira && custoNum > 0,
            });
            onClose();
        }
        catch (err) {
            setErro(err?.message || 'Erro ao salvar lançamento.');
        }
        finally {
            setSalvando(false);
        }
    };
    if (!bem)
        return null;
    const isAbastecimento = tipo === 'abastecimento';
    const isManutencao = tipo === 'manutencao_preventiva' ||
        tipo === 'manutencao_corretiva' ||
        tipo === 'melhoria_capex';
    return (_jsx(AnimatePresence, { children: isOpen && (_jsxs("div", { className: "fixed inset-0 z-[60] flex items-center justify-center p-3 sm:p-4", children: [_jsx(motion.div, { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 }, onClick: onClose, className: "fixed inset-0 bg-black/80 backdrop-blur-sm" }), _jsxs(motion.div, { initial: { opacity: 0, scale: 0.96, y: 12 }, animate: { opacity: 1, scale: 1, y: 0 }, exit: { opacity: 0, scale: 0.96, y: 12 }, className: "relative w-full max-w-2xl max-h-[92vh] bg-[#0b1220] border border-slate-700 rounded-3xl shadow-2xl z-10 flex flex-col overflow-hidden text-slate-100", children: [_jsxs("div", { className: "px-6 py-4 border-b border-slate-800 bg-slate-900/80 flex items-center justify-between gap-3", children: [_jsxs("div", { children: [_jsxs("div", { className: "flex items-center gap-2", children: [_jsx("span", { className: "px-2 py-0.5 rounded bg-emerald-500/15 border border-emerald-500/30 font-mono text-[11px] font-bold text-emerald-300", children: bem.codigo_patrimonio }), _jsx("span", { className: "text-xs text-slate-400 truncate max-w-[260px]", children: bem.nome })] }), _jsx("h3", { className: "text-base font-bold text-white mt-1", children: "Novo Lan\u00E7amento Operacional / Custo" })] }), _jsx("button", { type: "button", onClick: onClose, className: "p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer", children: _jsx(X, { className: "w-5 h-5" }) })] }), _jsxs("form", { onSubmit: handleSubmit, className: "flex-1 overflow-y-auto p-5 space-y-5", children: [erro && (_jsx("div", { className: "p-3 rounded-xl bg-red-500/15 border border-red-500/30 text-xs text-red-300", children: erro })), _jsxs("div", { children: [_jsx("label", { className: "block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2", children: "Tipo de Registro" }), _jsx("div", { className: "grid grid-cols-3 gap-2", children: TIPOS_LANCAMENTO_CONFIG.map((t) => {
                                                const Icone = t.icone;
                                                const ativo = tipo === t.id;
                                                return (_jsxs("button", { type: "button", onClick: () => handleTrocarTipo(t.id), className: `p-2.5 rounded-xl border text-left transition-all flex items-center gap-2 cursor-pointer ${ativo
                                                        ? 'bg-emerald-500/15 border-emerald-500/50 text-white shadow-sm'
                                                        : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-200'}`, children: [_jsx(Icone, { className: `w-4 h-4 shrink-0 ${ativo ? 'text-emerald-400' : 'text-slate-500'}` }), _jsx("span", { className: "text-xs font-semibold truncate", children: t.curto })] }, t.id));
                                            }) })] }), _jsxs("div", { className: "grid grid-cols-1 sm:grid-cols-3 gap-3", children: [_jsxs("div", { className: "sm:col-span-2", children: [_jsx("label", { className: "block text-xs font-semibold text-slate-300 mb-1", children: "T\u00EDtulo / Descri\u00E7\u00E3o Curta *" }), _jsx("input", { type: "text", required: true, value: titulo, onChange: (e) => setTitulo(e.target.value), placeholder: "Ex: Abastecimento Diesel S10 / Troca de \u00F3leo", className: "w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-emerald-500" })] }), _jsxs("div", { children: [_jsx("label", { className: "block text-xs font-semibold text-slate-300 mb-1", children: "Data *" }), _jsx("input", { type: "date", required: true, value: dataLancamento, onChange: (e) => setDataLancamento(e.target.value), className: "w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-emerald-500" })] })] }), isAbastecimento && (_jsxs("div", { className: "p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/25 grid grid-cols-1 sm:grid-cols-2 gap-3", children: [_jsxs("div", { children: [_jsx("label", { className: "block text-xs font-semibold text-amber-200 mb-1", children: "Tipo de Combust\u00EDvel" }), _jsxs("select", { value: tipoCombustivel, onChange: (e) => setTipoCombustivel(e.target.value), className: "w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-xs text-white", children: [_jsx("option", { value: "diesel", children: "Diesel / S10" }), _jsx("option", { value: "diesel_s500", children: "Diesel S500" }), _jsx("option", { value: "gasolina", children: "Gasolina" }), _jsx("option", { value: "etanol", children: "Etanol" }), _jsx("option", { value: "arla32", children: "ARLA 32" }), _jsx("option", { value: "eletrico", children: "Recarga El\u00E9trica (kWh)" }), _jsx("option", { value: "gnv", children: "GNV" })] })] }), _jsx("div", { className: "flex items-end pb-1.5", children: _jsxs("label", { className: "inline-flex items-center gap-2 text-xs text-amber-100 cursor-pointer select-none", children: [_jsx("input", { type: "checkbox", checked: tanqueCheio, onChange: (e) => setTanqueCheio(e.target.checked), className: "rounded border-slate-600 bg-slate-800 text-amber-500" }), _jsx("span", { children: "Tanque completo (melhora c\u00E1lculo de consumo m\u00E9dio)" })] }) })] })), _jsxs("div", { className: "grid grid-cols-2 sm:grid-cols-4 gap-3", children: [_jsxs("div", { children: [_jsx("label", { className: "block text-xs font-semibold text-slate-300 mb-1", children: isAbastecimento ? 'Litros' : 'Quantidade' }), _jsx("input", { type: "number", step: "any", min: "0", value: quantidade, onChange: (e) => handleQuantidadeChange(e.target.value), placeholder: "0", className: "w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-emerald-500" })] }), _jsxs("div", { children: [_jsx("label", { className: "block text-xs font-semibold text-slate-300 mb-1", children: "Unidade" }), _jsxs("select", { value: unidade, onChange: (e) => setUnidade(e.target.value), className: "w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-xs text-white", children: [_jsx("option", { value: "L", children: "Litros (L)" }), _jsx("option", { value: "h", children: "Horas (h)" }), _jsx("option", { value: "diaria", children: "Di\u00E1ria" }), _jsx("option", { value: "km", children: "Km" }), _jsx("option", { value: "un", children: "Unidade (un)" }), _jsx("option", { value: "kWh", children: "kWh" })] })] }), _jsxs("div", { children: [_jsx("label", { className: "block text-xs font-semibold text-slate-300 mb-1", children: "Valor Unit. (R$)" }), _jsx("input", { type: "number", step: "0.01", min: "0", value: valorUnitario, onChange: (e) => handleValorUnitarioChange(e.target.value), placeholder: "0,00", className: "w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-emerald-500" })] }), _jsxs("div", { children: [_jsx("label", { className: "block text-xs font-semibold text-emerald-300 mb-1", children: "Custo Total (R$)" }), _jsx("input", { type: "number", step: "0.01", min: "0", value: custoTotal, onChange: (e) => setCustoTotal(e.target.value), placeholder: "0,00", className: "w-full px-3 py-2 bg-slate-900 border border-emerald-500/40 rounded-xl text-xs font-bold text-emerald-300 focus:outline-none focus:border-emerald-400" })] })] }), _jsxs("div", { className: "grid grid-cols-1 sm:grid-cols-2 gap-3", children: [_jsxs("div", { children: [_jsx("label", { className: "block text-xs font-semibold text-slate-300 mb-1", children: "Motorista / Operador / T\u00E9cnico" }), operadores.length > 0 && (_jsxs("select", { value: operadorId, onChange: (e) => handleSelecionarOperador(e.target.value), className: "w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-xs text-white mb-1.5", children: [_jsx("option", { value: "", children: "Selecionar cadastrado ou digitar abaixo..." }), operadores.map((op) => (_jsxs("option", { value: op.id || '', children: [op.nome, op.cargo ? ` (${op.cargo})` : ''] }, op.id || op.nome)))] })), _jsx("input", { type: "text", value: operadorNome, onChange: (e) => setOperadorNome(e.target.value), placeholder: "Nome do motorista, operador ou t\u00E9cnico", className: "w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-emerald-500" })] }), _jsxs("div", { children: [_jsx("label", { className: "block text-xs font-semibold text-slate-300 mb-1", children: isAbastecimento ? 'Posto / Fornecedor' : 'Oficina / Fornecedor / Prestador' }), _jsx("input", { type: "text", value: fornecedorNome, onChange: (e) => setFornecedorNome(e.target.value), placeholder: isAbastecimento
                                                        ? 'Ex: Posto Shell Rodovia'
                                                        : 'Ex: Oficina Central / Mecânico João', className: "w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-emerald-500" })] })] }), _jsxs("div", { className: "grid grid-cols-1 sm:grid-cols-3 gap-3", children: [_jsxs("div", { children: [_jsx("label", { className: "block text-xs font-semibold text-slate-300 mb-1", children: "Leitura do Medidor" }), _jsx("input", { type: "number", step: "0.1", min: "0", value: leituraMedidor, onChange: (e) => setLeituraMedidor(e.target.value), placeholder: "Ex: 345.5", className: "w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-emerald-500" })] }), _jsxs("div", { children: [_jsx("label", { className: "block text-xs font-semibold text-slate-300 mb-1", children: "Tipo de Medidor" }), _jsxs("select", { value: unidadeMedidor, onChange: (e) => setUnidadeMedidor(e.target.value), className: "w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-xs text-white", children: [_jsx("option", { value: "horas", children: "Hor\u00EDmetro (Horas)" }), _jsx("option", { value: "km", children: "Hod\u00F4metro (Km)" }), _jsx("option", { value: "ciclos", children: "Ciclos / Uso" })] })] }), isManutencao && (_jsxs("div", { children: [_jsx("label", { className: "block text-xs font-semibold text-slate-300 mb-1", children: "Pr\u00F3xima Revis\u00E3o (Data)" }), _jsx("input", { type: "date", value: proximaRevisaoData, onChange: (e) => setProximaRevisaoData(e.target.value), className: "w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-xs text-white" })] }))] }), isManutencao && (_jsxs("div", { className: "p-3.5 rounded-2xl bg-purple-500/10 border border-purple-500/25 space-y-2", children: [_jsxs("label", { className: "inline-flex items-center gap-2 text-xs font-semibold text-purple-200 cursor-pointer select-none", children: [_jsx("input", { type: "checkbox", checked: agregaValor, onChange: (e) => setAgregaValor(e.target.checked), className: "rounded border-slate-600 bg-slate-800 text-purple-500" }), _jsx("span", { children: "Agrega valor ao ativo (CAPEX \u2014 entra na base de deprecia\u00E7\u00E3o)" })] }), agregaValor && (_jsxs("div", { className: "grid grid-cols-2 gap-3 pt-1", children: [_jsxs("div", { children: [_jsx("label", { className: "block text-[11px] text-purple-300 mb-1", children: "Extens\u00E3o de Vida \u00DAtil (meses)" }), _jsx("input", { type: "number", min: "0", value: extensaoVidaUtil, onChange: (e) => setExtensaoVidaUtil(e.target.value), className: "w-full px-3 py-1.5 bg-slate-900 border border-purple-500/40 rounded-lg text-xs text-white" })] }), _jsxs("div", { children: [_jsx("label", { className: "block text-[11px] text-purple-300 mb-1", children: "Pr\u00F3xima Revis\u00E3o (Medidor)" }), _jsx("input", { type: "number", step: "0.1", value: proximaRevisaoLeitura, onChange: (e) => setProximaRevisaoLeitura(e.target.value), placeholder: "Ex: 500", className: "w-full px-3 py-1.5 bg-slate-900 border border-purple-500/40 rounded-lg text-xs text-white" })] })] }))] })), _jsxs("div", { children: [_jsx("label", { className: "block text-xs font-semibold text-slate-300 mb-1", children: "Detalhes / Observa\u00E7\u00F5es" }), _jsx("textarea", { rows: 2, value: descricao, onChange: (e) => setDescricao(e.target.value), placeholder: "Pe\u00E7as trocadas, talh\u00E3o/rota atendida, n\u00BA da nota fiscal, observa\u00E7\u00F5es...", className: "w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-emerald-500 resize-none" })] }), habilitarIntegracaoFinanceira && parseFloat((custoTotal || '0').replace(',', '.')) > 0 && (_jsx("div", { className: "p-3.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/30", children: _jsxs("label", { className: "inline-flex items-center gap-2.5 text-xs font-semibold text-emerald-200 cursor-pointer select-none", children: [_jsx("input", { type: "checkbox", checked: gerarDespesaFinanceira, onChange: (e) => setGerarDespesaFinanceira(e.target.checked), className: "rounded border-slate-600 bg-slate-800 text-emerald-500" }), _jsx(Link2, { className: "w-4 h-4 text-emerald-400 shrink-0" }), _jsx("span", { children: labelIntegracaoFinanceira })] }) })), _jsxs("div", { className: "flex items-center justify-end gap-2.5 pt-2 border-t border-slate-800", children: [_jsx("button", { type: "button", onClick: onClose, className: "px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold transition-colors cursor-pointer", children: "Cancelar" }), _jsxs("button", { type: "submit", disabled: salvando, className: "inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-xs font-bold shadow-lg transition-all cursor-pointer", children: [_jsx(Save, { className: "w-4 h-4" }), _jsx("span", { children: salvando ? 'Salvando...' : 'Salvar Lançamento' })] })] })] })] })] })) }));
};
//# sourceMappingURL=PatrimonioLancamentoModal.js.map