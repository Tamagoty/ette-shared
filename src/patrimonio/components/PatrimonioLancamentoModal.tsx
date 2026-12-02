// src/patrimonio/components/PatrimonioLancamentoModal.tsx
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  Wrench,
  Fuel,
  Users,
  Cog,
  Shield,
  TrendingUp,
  Gauge,
  Receipt,
  Save,
  Link2,
} from 'lucide-react';
import type {
  PatrimonioBem,
  PatrimonioLancamento,
  TipoLancamentoPatrimonio,
  PatrimonioOperadorOption,
} from '../types/index.js';

export const TIPOS_LANCAMENTO_CONFIG: Array<{
  id: TipoLancamentoPatrimonio;
  label: string;
  curto: string;
  icone: React.ElementType;
  cor: string;
  unidadePadrao: string;
  sugestaoTitulo: string;
}> = [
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

export interface PatrimonioLancamentoModalProps {
  isOpen: boolean;
  onClose: () => void;
  bem: PatrimonioBem | null;
  tipoInicial?: TipoLancamentoPatrimonio;
  operadores?: PatrimonioOperadorOption[];
  habilitarIntegracaoFinanceira?: boolean;
  labelIntegracaoFinanceira?: string;
  onSalvar: (
    dados: Partial<PatrimonioLancamento>,
    opcoes: { gerarDespesaFinanceira: boolean }
  ) => Promise<void>;
}

export const PatrimonioLancamentoModal: React.FC<PatrimonioLancamentoModalProps> = ({
  isOpen,
  onClose,
  bem,
  tipoInicial = 'abastecimento',
  operadores = [],
  habilitarIntegracaoFinanceira = false,
  labelIntegracaoFinanceira = 'Lançar automaticamente no módulo Financeiro (Despesas)',
  onSalvar,
}) => {
  const [tipo, setTipo] = useState<TipoLancamentoPatrimonio>(tipoInicial);
  const [titulo, setTitulo] = useState('');
  const [dataLancamento, setDataLancamento] = useState(
    new Date().toISOString().split('T')[0]
  );
  const [quantidade, setQuantidade] = useState<string>('');
  const [unidade, setUnidade] = useState<string>('L');
  const [valorUnitario, setValorUnitario] = useState<string>('');
  const [custoTotal, setCustoTotal] = useState<string>('');
  const [operadorId, setOperadorId] = useState<string>('');
  const [operadorNome, setOperadorNome] = useState<string>('');
  const [fornecedorNome, setFornecedorNome] = useState<string>('');
  const [leituraMedidor, setLeituraMedidor] = useState<string>('');
  const [unidadeMedidor, setUnidadeMedidor] = useState<string>('horas');
  const [proximaRevisaoData, setProximaRevisaoData] = useState<string>('');
  const [proximaRevisaoLeitura, setProximaRevisaoLeitura] = useState<string>('');
  const [agregaValor, setAgregaValor] = useState<boolean>(false);
  const [extensaoVidaUtil, setExtensaoVidaUtil] = useState<string>('0');
  const [tipoCombustivel, setTipoCombustivel] = useState<string>('diesel');
  const [tanqueCheio, setTanqueCheio] = useState<boolean>(true);
  const [descricao, setDescricao] = useState<string>('');
  const [gerarDespesaFinanceira, setGerarDespesaFinanceira] = useState<boolean>(
    habilitarIntegracaoFinanceira
  );
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen || !bem) return;
    const cfg =
      TIPOS_LANCAMENTO_CONFIG.find((t) => t.id === tipoInicial) ||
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
    const attrs: any = bem.atributos_especificos || {};
    const leituraAtual = isVeiculo ? attrs.hodometro_km : attrs.horimetro_atual;
    setLeituraMedidor(leituraAtual !== undefined && leituraAtual !== null ? String(leituraAtual) : '');
    if (attrs.tipo_combustivel || attrs.combustivel) {
      setTipoCombustivel(attrs.tipo_combustivel || attrs.combustivel);
    }
  }, [isOpen, bem, tipoInicial, habilitarIntegracaoFinanceira]);

  const handleTrocarTipo = (novoTipo: TipoLancamentoPatrimonio) => {
    setTipo(novoTipo);
    const cfg = TIPOS_LANCAMENTO_CONFIG.find((t) => t.id === novoTipo);
    if (cfg) {
      setTitulo(cfg.sugestaoTitulo);
      setUnidade(cfg.unidadePadrao);
    }
    setAgregaValor(novoTipo === 'melhoria_capex');
    if (novoTipo === 'uso_operacao') {
      setGerarDespesaFinanceira(false);
    } else if (habilitarIntegracaoFinanceira) {
      setGerarDespesaFinanceira(true);
    }
  };

  // Auto-calcula custo total quando quantidade e valor unitário são preenchidos
  const handleQuantidadeChange = (val: string) => {
    setQuantidade(val);
    const q = parseFloat(val.replace(',', '.'));
    const u = parseFloat(valorUnitario.replace(',', '.'));
    if (!isNaN(q) && !isNaN(u) && q > 0 && u > 0) {
      setCustoTotal((q * u).toFixed(2));
    }
  };

  const handleValorUnitarioChange = (val: string) => {
    setValorUnitario(val);
    const q = parseFloat(quantidade.replace(',', '.'));
    const u = parseFloat(val.replace(',', '.'));
    if (!isNaN(q) && !isNaN(u) && q > 0 && u > 0) {
      setCustoTotal((q * u).toFixed(2));
    }
  };

  const handleSelecionarOperador = (idSel: string) => {
    setOperadorId(idSel);
    const found = operadores.find((o) => o.id === idSel);
    if (found) {
      setOperadorNome(found.nome);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bem) return;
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

    const metadados: Record<string, any> = {};
    if (tipo === 'abastecimento') {
      metadados.tipo_combustivel = tipoCombustivel;
      metadados.tanque_cheio = tanqueCheio;
    }

    const payload: Partial<PatrimonioLancamento> = {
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
      extensao_vida_util_meses:
        agregaValor || tipo === 'melhoria_capex'
          ? parseInt(extensaoVidaUtil || '0', 10) || 0
          : 0,
      operador_id: operadorId || null,
      operador_nome: operadorNome.trim() || null,
      fornecedor_nome: fornecedorNome.trim() || null,
      leitura_medidor: medNum !== null && !isNaN(medNum) ? medNum : null,
      unidade_medidor: medNum !== null && !isNaN(medNum) ? unidadeMedidor : null,
      proxima_revisao_data: proximaRevisaoData || null,
      proxima_revisao_leitura:
        proxMedNum !== null && !isNaN(proxMedNum) ? proxMedNum : null,
      status: 'concluido',
      metadados,
    };

    setSalvando(true);
    setErro(null);
    try {
      await onSalvar(payload, {
        gerarDespesaFinanceira:
          habilitarIntegracaoFinanceira && gerarDespesaFinanceira && custoNum > 0,
      });
      onClose();
    } catch (err: any) {
      setErro(err?.message || 'Erro ao salvar lançamento.');
    } finally {
      setSalvando(false);
    }
  };

  if (!bem) return null;

  const isAbastecimento = tipo === 'abastecimento';
  const isManutencao =
    tipo === 'manutencao_preventiva' ||
    tipo === 'manutencao_corretiva' ||
    tipo === 'melhoria_capex';

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-3 sm:p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/80 backdrop-blur-sm"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            className="relative w-full max-w-2xl max-h-[92vh] bg-[#0b1220] border border-slate-700 rounded-3xl shadow-2xl z-10 flex flex-col overflow-hidden text-slate-100"
          >
            {/* Header */}
            <div className="px-6 py-4 border-b border-slate-800 bg-slate-900/80 flex items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded bg-emerald-500/15 border border-emerald-500/30 font-mono text-[11px] font-bold text-emerald-300">
                    {bem.codigo_patrimonio}
                  </span>
                  <span className="text-xs text-slate-400 truncate max-w-[260px]">
                    {bem.nome}
                  </span>
                </div>
                <h3 className="text-base font-bold text-white mt-1">
                  Novo Lançamento Operacional / Custo
                </h3>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-5 space-y-5">
              {erro && (
                <div className="p-3 rounded-xl bg-red-500/15 border border-red-500/30 text-xs text-red-300">
                  {erro}
                </div>
              )}

              {/* Seletor de Tipo */}
              <div>
                <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2">
                  Tipo de Registro
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {TIPOS_LANCAMENTO_CONFIG.map((t) => {
                    const Icone = t.icone;
                    const ativo = tipo === t.id;
                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => handleTrocarTipo(t.id)}
                        className={`p-2.5 rounded-xl border text-left transition-all flex items-center gap-2 cursor-pointer ${
                          ativo
                            ? 'bg-emerald-500/15 border-emerald-500/50 text-white shadow-sm'
                            : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                        }`}
                      >
                        <Icone
                          className={`w-4 h-4 shrink-0 ${
                            ativo ? 'text-emerald-400' : 'text-slate-500'
                          }`}
                        />
                        <span className="text-xs font-semibold truncate">{t.curto}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Título e Data */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Título / Descrição Curta *
                  </label>
                  <input
                    type="text"
                    required
                    value={titulo}
                    onChange={(e) => setTitulo(e.target.value)}
                    placeholder="Ex: Abastecimento Diesel S10 / Troca de óleo"
                    className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Data *
                  </label>
                  <input
                    type="date"
                    required
                    value={dataLancamento}
                    onChange={(e) => setDataLancamento(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              {/* Bloco específico para Abastecimento */}
              {isAbastecimento && (
                <div className="p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/25 grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-amber-200 mb-1">
                      Tipo de Combustível
                    </label>
                    <select
                      value={tipoCombustivel}
                      onChange={(e) => setTipoCombustivel(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-xs text-white"
                    >
                      <option value="diesel">Diesel / S10</option>
                      <option value="diesel_s500">Diesel S500</option>
                      <option value="gasolina">Gasolina</option>
                      <option value="etanol">Etanol</option>
                      <option value="arla32">ARLA 32</option>
                      <option value="eletrico">Recarga Elétrica (kWh)</option>
                      <option value="gnv">GNV</option>
                    </select>
                  </div>
                  <div className="flex items-end pb-1.5">
                    <label className="inline-flex items-center gap-2 text-xs text-amber-100 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={tanqueCheio}
                        onChange={(e) => setTanqueCheio(e.target.checked)}
                        className="rounded border-slate-600 bg-slate-800 text-amber-500"
                      />
                      <span>Tanque completo (melhora cálculo de consumo médio)</span>
                    </label>
                  </div>
                </div>
              )}

              {/* Quantidade, Unidade, Valor Unitário e Total */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    {isAbastecimento ? 'Litros' : 'Quantidade'}
                  </label>
                  <input
                    type="number"
                    step="any"
                    min="0"
                    value={quantidade}
                    onChange={(e) => handleQuantidadeChange(e.target.value)}
                    placeholder="0"
                    className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Unidade
                  </label>
                  <select
                    value={unidade}
                    onChange={(e) => setUnidade(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-xs text-white"
                  >
                    <option value="L">Litros (L)</option>
                    <option value="h">Horas (h)</option>
                    <option value="diaria">Diária</option>
                    <option value="km">Km</option>
                    <option value="un">Unidade (un)</option>
                    <option value="kWh">kWh</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Valor Unit. (R$)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={valorUnitario}
                    onChange={(e) => handleValorUnitarioChange(e.target.value)}
                    placeholder="0,00"
                    className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-emerald-300 mb-1">
                    Custo Total (R$)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={custoTotal}
                    onChange={(e) => setCustoTotal(e.target.value)}
                    placeholder="0,00"
                    className="w-full px-3 py-2 bg-slate-900 border border-emerald-500/40 rounded-xl text-xs font-bold text-emerald-300 focus:outline-none focus:border-emerald-400"
                  />
                </div>
              </div>

              {/* Operador / Motorista & Fornecedor / Posto / Oficina */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Motorista / Operador / Técnico
                  </label>
                  {operadores.length > 0 && (
                    <select
                      value={operadorId}
                      onChange={(e) => handleSelecionarOperador(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-xs text-white mb-1.5"
                    >
                      <option value="">Selecionar cadastrado ou digitar abaixo...</option>
                      {operadores.map((op) => (
                        <option key={op.id || op.nome} value={op.id || ''}>
                          {op.nome}
                          {op.cargo ? ` (${op.cargo})` : ''}
                        </option>
                      ))}
                    </select>
                  )}
                  <input
                    type="text"
                    value={operadorNome}
                    onChange={(e) => setOperadorNome(e.target.value)}
                    placeholder="Nome do motorista, operador ou técnico"
                    className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    {isAbastecimento ? 'Posto / Fornecedor' : 'Oficina / Fornecedor / Prestador'}
                  </label>
                  <input
                    type="text"
                    value={fornecedorNome}
                    onChange={(e) => setFornecedorNome(e.target.value)}
                    placeholder={
                      isAbastecimento
                        ? 'Ex: Posto Shell Rodovia'
                        : 'Ex: Oficina Central / Mecânico João'
                    }
                    className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              {/* Medidor (Horímetro / Hodômetro) */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Leitura do Medidor
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    min="0"
                    value={leituraMedidor}
                    onChange={(e) => setLeituraMedidor(e.target.value)}
                    placeholder="Ex: 345.5"
                    className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Tipo de Medidor
                  </label>
                  <select
                    value={unidadeMedidor}
                    onChange={(e) => setUnidadeMedidor(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-xs text-white"
                  >
                    <option value="horas">Horímetro (Horas)</option>
                    <option value="km">Hodômetro (Km)</option>
                    <option value="ciclos">Ciclos / Uso</option>
                  </select>
                </div>
                {isManutencao && (
                  <div>
                    <label className="block text-xs font-semibold text-slate-300 mb-1">
                      Próxima Revisão (Data)
                    </label>
                    <input
                      type="date"
                      value={proximaRevisaoData}
                      onChange={(e) => setProximaRevisaoData(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-xs text-white"
                    />
                  </div>
                )}
              </div>

              {/* Opção CAPEX */}
              {isManutencao && (
                <div className="p-3.5 rounded-2xl bg-purple-500/10 border border-purple-500/25 space-y-2">
                  <label className="inline-flex items-center gap-2 text-xs font-semibold text-purple-200 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={agregaValor}
                      onChange={(e) => setAgregaValor(e.target.checked)}
                      className="rounded border-slate-600 bg-slate-800 text-purple-500"
                    />
                    <span>Agrega valor ao ativo (CAPEX — entra na base de depreciação)</span>
                  </label>
                  {agregaValor && (
                    <div className="grid grid-cols-2 gap-3 pt-1">
                      <div>
                        <label className="block text-[11px] text-purple-300 mb-1">
                          Extensão de Vida Útil (meses)
                        </label>
                        <input
                          type="number"
                          min="0"
                          value={extensaoVidaUtil}
                          onChange={(e) => setExtensaoVidaUtil(e.target.value)}
                          className="w-full px-3 py-1.5 bg-slate-900 border border-purple-500/40 rounded-lg text-xs text-white"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] text-purple-300 mb-1">
                          Próxima Revisão (Medidor)
                        </label>
                        <input
                          type="number"
                          step="0.1"
                          value={proximaRevisaoLeitura}
                          onChange={(e) => setProximaRevisaoLeitura(e.target.value)}
                          placeholder="Ex: 500"
                          className="w-full px-3 py-1.5 bg-slate-900 border border-purple-500/40 rounded-lg text-xs text-white"
                        />
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Observações */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Detalhes / Observações
                </label>
                <textarea
                  rows={2}
                  value={descricao}
                  onChange={(e) => setDescricao(e.target.value)}
                  placeholder="Peças trocadas, talhão/rota atendida, nº da nota fiscal, observações..."
                  className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-emerald-500 resize-none"
                />
              </div>

              {/* Ponte com Financeiro do sistema hospedeiro */}
              {habilitarIntegracaoFinanceira && parseFloat((custoTotal || '0').replace(',', '.')) > 0 && (
                <div className="p-3.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/30">
                  <label className="inline-flex items-center gap-2.5 text-xs font-semibold text-emerald-200 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={gerarDespesaFinanceira}
                      onChange={(e) => setGerarDespesaFinanceira(e.target.checked)}
                      className="rounded border-slate-600 bg-slate-800 text-emerald-500"
                    />
                    <Link2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>{labelIntegracaoFinanceira}</span>
                  </label>
                </div>
              )}

              {/* Ações */}
              <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-slate-800">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold transition-colors cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={salvando}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-xs font-bold shadow-lg transition-all cursor-pointer"
                >
                  <Save className="w-4 h-4" />
                  <span>{salvando ? 'Salvando...' : 'Salvar Lançamento'}</span>
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
