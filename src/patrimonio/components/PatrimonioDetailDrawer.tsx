// src/patrimonio/components/PatrimonioDetailDrawer.tsx
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  Building2,
  DollarSign,
  Wrench,
  QrCode,
  MapPin,
  ShieldCheck,
  FileText,
  Clock,
  ArrowRight,
  Plus,
  Fuel,
  Users,
  Gauge,
  Link2,
  Trash2,
} from 'lucide-react';
import type { 
  PatrimonioBem,
  PatrimonioLancamento,
  TipoLancamentoPatrimonio,
} from '../types/index.js';
import { 
  calcularDepreciacao, 
  projetarDepreciacao,
  calcularTCO,
} from '../engine/depreciacaoEngine.js';
import { CategoriaIcones } from './PatrimonioList.js';
import { TIPOS_LANCAMENTO_CONFIG } from './PatrimonioLancamentoModal.js';

export interface PatrimonioDetailTab {
  id: string;
  label: string;
  badge?: number | string;
  render: (bem: PatrimonioBem) => React.ReactNode;
}

export interface PatrimonioDetailDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  bem: PatrimonioBem | null;
  onEditar?: (bem: PatrimonioBem) => void;
  onImprimirEtiqueta: (bem: PatrimonioBem) => void;
  onRegistrarManutencao?: (bem: PatrimonioBem) => void;
  onNovoLancamento?: (bem: PatrimonioBem, tipoInicial?: TipoLancamentoPatrimonio) => void;
  onExcluirLancamento?: (lancamento: PatrimonioLancamento) => void;
  onTransferir?: (bem: PatrimonioBem) => void;
  extraTabs?: PatrimonioDetailTab[];
}

export const PatrimonioDetailDrawer: React.FC<PatrimonioDetailDrawerProps> = ({
  isOpen,
  onClose,
  bem,
  onEditar,
  onImprimirEtiqueta,
  onRegistrarManutencao,
  onNovoLancamento,
  onExcluirLancamento,
  onTransferir,
  extraTabs = [],
}) => {
  const [secaoAtiva, setSecaoAtiva] = useState<string>('visao_geral');
  const [filtroTipoLancamento, setFiltroTipoLancamento] = useState<string>('todos');

  if (!bem) return null;

  const Icone = CategoriaIcones[bem.categoria_id] || Building2;
  const calc = calcularDepreciacao(bem);
  const tco = calcularTCO(bem);
  const projecoes = projetarDepreciacao(bem, 12);

  const totalLancamentos = (bem.lancamentos?.length || 0) + (bem.manutencoes?.length || 0);

  const lancamentosFiltrados = (bem.lancamentos || []).filter((l) => {
    if (filtroTipoLancamento === 'todos') return true;
    if (filtroTipoLancamento === 'manutencao') {
      return (
        l.tipo === 'manutencao_preventiva' ||
        l.tipo === 'manutencao_corretiva' ||
        l.tipo === 'pecas' ||
        l.tipo === 'melhoria_capex'
      );
    }
    return l.tipo === filtroTipoLancamento;
  });

  const handleAbrirLancamento = (tipoInicial?: TipoLancamentoPatrimonio) => {
    if (onNovoLancamento) {
      onNovoLancamento(bem, tipoInicial);
    } else if (onRegistrarManutencao) {
      onRegistrarManutencao(bem);
    }
  };

  const formatarMoeda = (val: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(val);
  };

  const formatarData = (dt?: string) => {
    if (!dt) return '-';
    try {
      const [ano, mes, dia] = dt.split('-');
      return `${dia}/${mes}/${ano}`;
    } catch {
      return dt;
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/75 backdrop-blur-sm transition-opacity"
          />

          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="relative w-full max-w-2xl h-full bg-[#0b1220] border-l border-slate-800 shadow-2xl flex flex-col z-10 text-slate-100"
          >
            {/* CABEÇALHO */}
            <div className="p-5 border-b border-slate-800 bg-slate-900/80 flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                {bem.foto_url ? (
                  <img
                    src={bem.foto_url}
                    alt={bem.nome}
                    className="w-14 h-14 rounded-2xl object-cover border border-slate-700 shadow-md"
                  />
                ) : (
                  <div className="w-14 h-14 rounded-2xl bg-slate-800 border border-slate-700 flex items-center justify-center text-emerald-400">
                    <Icone className="w-7 h-7" />
                  </div>
                )}
                <div>
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-md bg-emerald-500/10 text-emerald-300 border border-emerald-500/20 font-mono text-xs font-bold">
                      {bem.codigo_patrimonio}
                    </span>
                    <span className="text-xs text-slate-400 uppercase tracking-wider font-semibold">
                      {bem.subtipo || bem.categoria?.nome || bem.categoria_id}
                    </span>
                  </div>
                  <h2 className="text-lg font-bold text-white mt-1 line-clamp-1">{bem.nome}</h2>
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => onImprimirEtiqueta(bem)}
                  className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 transition-colors"
                  title="Imprimir Etiqueta QR Code"
                >
                  <QrCode className="w-5 h-5" />
                </button>
                <button
                  onClick={onClose}
                  className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* ABAS DO DETALHE */}
            <div className="flex border-b border-slate-800 bg-slate-900/30 px-5 gap-4 overflow-x-auto scrollbar-none">
              <button
                type="button"
                onClick={() => setSecaoAtiva('visao_geral')}
                className={`py-3 text-xs font-semibold border-b-2 transition-all cursor-pointer whitespace-nowrap ${
                  secaoAtiva === 'visao_geral'
                    ? 'border-[var(--color-brand-primary,#3BAA51)] text-[var(--color-brand-primary,#3BAA51)]'
                    : 'border-transparent text-slate-400 hover:text-slate-200'
                }`}
              >
                Visão Geral & Contábil
              </button>
              <button
                type="button"
                onClick={() => setSecaoAtiva('custos')}
                className={`py-3 text-xs font-semibold border-b-2 transition-all cursor-pointer whitespace-nowrap ${
                  secaoAtiva === 'custos'
                    ? 'border-[var(--color-brand-primary,#3BAA51)] text-[var(--color-brand-primary,#3BAA51)]'
                    : 'border-transparent text-slate-400 hover:text-slate-200'
                }`}
              >
                Custos & Operações ({totalLancamentos})
              </button>
              <button
                type="button"
                onClick={() => setSecaoAtiva('movimentacoes')}
                className={`py-3 text-xs font-semibold border-b-2 transition-all cursor-pointer whitespace-nowrap ${
                  secaoAtiva === 'movimentacoes'
                    ? 'border-[var(--color-brand-primary,#3BAA51)] text-[var(--color-brand-primary,#3BAA51)]'
                    : 'border-transparent text-slate-400 hover:text-slate-200'
                }`}
              >
                Histórico & Custódia ({bem.movimentacoes?.length || 0})
              </button>
              <button
                type="button"
                onClick={() => setSecaoAtiva('projecao')}
                className={`py-3 text-xs font-semibold border-b-2 transition-all cursor-pointer whitespace-nowrap ${
                  secaoAtiva === 'projecao'
                    ? 'border-[var(--color-brand-primary,#3BAA51)] text-[var(--color-brand-primary,#3BAA51)]'
                    : 'border-transparent text-slate-400 hover:text-slate-200'
                }`}
              >
                Projeção Futura
              </button>
              {extraTabs.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setSecaoAtiva(tab.id)}
                  className={`py-3 text-xs font-semibold border-b-2 transition-all cursor-pointer whitespace-nowrap ${
                    secaoAtiva === tab.id
                      ? 'border-[var(--color-brand-primary,#3BAA51)] text-[var(--color-brand-primary,#3BAA51)]'
                      : 'border-transparent text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {tab.label}
                  {tab.badge !== undefined ? ` (${tab.badge})` : ''}
                </button>
              ))}
            </div>

            {/* CORPO DO DOSSIÊ */}
            <div className="flex-1 overflow-y-auto p-5 space-y-5">
              {secaoAtiva === 'visao_geral' && (
                <div className="space-y-5">
                  {/* CARD DEPRECIAÇÃO & CONTABILIDADE */}
                  <div className="p-4 rounded-2xl bg-gradient-to-br from-slate-900 to-[#0e172a] border border-emerald-500/20 shadow-lg space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                        <DollarSign className="w-4 h-4 text-emerald-400" /> Balanço Contábil Atualizado
                      </span>
                      <span className="text-xs px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-semibold capitalize">
                        {calc.statusDepreciacao.replace('_', ' ')}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-2 border-t border-slate-800">
                      <div>
                        <span className="text-[11px] text-slate-400">Valor de Aquisição</span>
                        <div className="text-sm font-bold text-white">
                          {formatarMoeda(calc.valorAquisicao)}
                        </div>
                      </div>

                      <div>
                        <span className="text-[11px] text-slate-400">Depreciação Acumulada</span>
                        <div className="text-sm font-bold text-amber-400">
                          {formatarMoeda(calc.depreciacaoAcumulada)}
                        </div>
                      </div>

                      <div>
                        <span className="text-[11px] text-slate-400">Valor Contábil Líquido (VCL)</span>
                        <div className="text-base font-extrabold text-[var(--color-brand-primary,#3BAA51)]">
                          {formatarMoeda(calc.valorContabilLiquido)}
                        </div>
                      </div>
                    </div>

                    {/* Barra de Progresso e Métricas de Tempo */}
                    <div className="pt-2">
                      <div className="flex items-center justify-between text-xs text-slate-400 mb-1.5">
                        <span>Tempo Decorrido: {calc.mesesDecorridos} de {calc.vidaUtilMeses} meses</span>
                        <span className="font-semibold text-[var(--color-brand-primary,#3BAA51)]">{calc.percentualDepreciado.toFixed(1)}%</span>
                      </div>
                      <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                        <div
                          className="bg-[var(--color-brand-primary,#3BAA51)] h-full rounded-full transition-all"
                          style={{ width: `${calc.percentualDepreciado}%` }}
                        />
                      </div>
                      <div className="flex items-center justify-between text-[11px] text-slate-500 mt-1">
                        <span>Depreciação mensal: {formatarMoeda(calc.depreciacaoMensal)}/mês</span>
                        <span>Meses restantes: {calc.mesesRestantes}</span>
                      </div>
                    </div>
                  </div>

                  {/* LOCALIZAÇÃO E CUSTÓDIA ATUAL */}
                  <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 space-y-3">
                    <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                      <MapPin className="w-4 h-4 text-blue-400" /> Localização & Custódia
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                      <div>
                        <span className="text-slate-500">Local Alocado:</span>
                        <p className="font-semibold text-white mt-0.5">
                          {bem.local?.nome || 'Não definido'}
                        </p>
                        {bem.local_detalhe && (
                          <p className="text-slate-400 text-[11px]">{bem.local_detalhe}</p>
                        )}
                      </div>

                      <div>
                        <span className="text-slate-500">Responsável Atual:</span>
                        <p className="font-semibold text-white mt-0.5">
                          {bem.responsavel_nome || 'Nenhum gestor vinculado'}
                        </p>
                        {bem.responsavel_documento && (
                          <p className="text-slate-400 text-[11px]">Doc: {bem.responsavel_documento}</p>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* ATRIBUTOS ESPECÍFICOS TÉCNICOS */}
                  {bem.atributos_especificos && Object.keys(bem.atributos_especificos).length > 0 && (
                    <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 space-y-3">
                      <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                        <FileText className="w-4 h-4 text-purple-400" /> Especificações do Ativo
                      </h4>
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
                        {Object.entries(bem.atributos_especificos).map(([k, v]) => (
                          <div key={k} className="p-2 rounded-lg bg-slate-800/50">
                            <span className="text-slate-400 text-[10px] uppercase font-semibold">
                              {k.replace(/_/g, ' ')}
                            </span>
                            <div className="font-bold text-white mt-0.5 truncate">{String(v)}</div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* IDENTIFICAÇÃO E DOCUMENTAÇÃO */}
                  <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 space-y-3">
                    <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                      <ShieldCheck className="w-4 h-4 text-cyan-400" /> Registro Fiscal & Fábrica
                    </h4>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
                      <div>
                        <span className="text-slate-500">Marca / Modelo:</span>
                        <p className="font-semibold text-white mt-0.5">
                          {[bem.marca, bem.modelo].filter(Boolean).join(' - ') || '-'}
                        </p>
                      </div>
                      <div>
                        <span className="text-slate-500">Número de Série:</span>
                        <p className="font-semibold text-white font-mono mt-0.5">
                          {bem.numero_serie || '-'}
                        </p>
                      </div>
                      <div>
                        <span className="text-slate-500">Nota Fiscal:</span>
                        <p className="font-semibold text-white mt-0.5">{bem.nota_fiscal || '-'}</p>
                      </div>
                      <div>
                        <span className="text-slate-500">Data Aquisição:</span>
                        <p className="font-semibold text-white mt-0.5">{formatarData(bem.data_aquisicao)}</p>
                      </div>
                      <div>
                        <span className="text-slate-500">Garantia Até:</span>
                        <p className="font-semibold text-white mt-0.5">{formatarData(bem.garantia_ate)}</p>
                      </div>
                      <div>
                        <span className="text-slate-500">Fornecedor:</span>
                        <p className="font-semibold text-white mt-0.5">{bem.fornecedor || '-'}</p>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {secaoAtiva === 'custos' && (
                <div className="space-y-4">
                  {/* RESUMO TCO (CUSTO TOTAL DE PROPRIEDADE) */}
                  <div className="p-4 rounded-2xl bg-gradient-to-br from-slate-900 to-[#0e172a] border border-slate-800 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                        Resumo TCO & Custos Operacionais
                      </span>
                      <span className="text-xs font-extrabold text-emerald-400">
                        TCO Total: {formatarMoeda(tco.tcoTotal)}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
                      <div className="p-2.5 rounded-xl bg-slate-900/80 border border-slate-800">
                        <span className="text-[10px] text-slate-400 block">Gastos Operacionais</span>
                        <strong className="text-white text-sm">
                          {formatarMoeda(tco.totalCustosOperacionais)}
                        </strong>
                      </div>
                      <div className="p-2.5 rounded-xl bg-slate-900/80 border border-slate-800">
                        <span className="text-[10px] text-amber-400/80 block">Abastecimentos</span>
                        <strong className="text-amber-300 text-sm">
                          {formatarMoeda(tco.totalAbastecimentos)}
                        </strong>
                        {tco.litrosAbastecidos > 0 && (
                          <span className="block text-[10px] text-slate-500">
                            {tco.litrosAbastecidos.toFixed(1)} L
                          </span>
                        )}
                      </div>
                      <div className="p-2.5 rounded-xl bg-slate-900/80 border border-slate-800">
                        <span className="text-[10px] text-emerald-400/80 block">Manut. & Peças</span>
                        <strong className="text-emerald-300 text-sm">
                          {formatarMoeda(tco.totalManutencoes + tco.totalPecas)}
                        </strong>
                      </div>
                      <div className="p-2.5 rounded-xl bg-slate-900/80 border border-slate-800">
                        <span className="text-[10px] text-blue-400/80 block">Mão de Obra</span>
                        <strong className="text-blue-300 text-sm">
                          {formatarMoeda(tco.totalMaoDeObra)}
                        </strong>
                      </div>
                    </div>

                    {(tco.consumoMedio || tco.custoPorUnidadeMedidor) && (
                      <div className="flex flex-wrap items-center gap-4 pt-2 border-t border-slate-800 text-[11px] text-slate-300">
                        {tco.consumoMedio && tco.unidadeConsumo && (
                          <span>
                            Consumo médio:{' '}
                            <strong className="text-amber-300">
                              {tco.consumoMedio.toFixed(2)} {tco.unidadeConsumo}
                            </strong>
                          </span>
                        )}
                        {tco.custoPorUnidadeMedidor && tco.unidadeMedidor && (
                          <span>
                            Custo operacional/{tco.unidadeMedidor}:{' '}
                            <strong className="text-emerald-300">
                              {formatarMoeda(tco.custoPorUnidadeMedidor)}
                            </strong>
                          </span>
                        )}
                      </div>
                    )}
                  </div>

                  {/* AÇÕES RÁPIDAS */}
                  {(onNovoLancamento || onRegistrarManutencao) && (
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleAbrirLancamento('abastecimento')}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/30 text-amber-300 text-[11px] font-semibold cursor-pointer"
                        >
                          <Fuel className="w-3.5 h-3.5" /> + Abastecimento
                        </button>
                        <button
                          type="button"
                          onClick={() => handleAbrirLancamento('manutencao_preventiva')}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 text-emerald-300 text-[11px] font-semibold cursor-pointer"
                        >
                          <Wrench className="w-3.5 h-3.5" /> + Manutenção
                        </button>
                        <button
                          type="button"
                          onClick={() => handleAbrirLancamento('mao_de_obra')}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-blue-500/15 hover:bg-blue-500/25 border border-blue-500/30 text-blue-300 text-[11px] font-semibold cursor-pointer"
                        >
                          <Users className="w-3.5 h-3.5" /> + Mão de Obra
                        </button>
                        <button
                          type="button"
                          onClick={() => handleAbrirLancamento('uso_operacao')}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-500/30 text-cyan-300 text-[11px] font-semibold cursor-pointer"
                        >
                          <Gauge className="w-3.5 h-3.5" /> + Uso / Motorista
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleAbrirLancamento()}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold transition-all cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Novo Lançamento</span>
                      </button>
                    </div>
                  )}

                  {/* FILTRO RÁPIDO POR TIPO */}
                  {(bem.lancamentos?.length || 0) > 0 && (
                    <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
                      {[
                        { id: 'todos', label: 'Todos' },
                        { id: 'abastecimento', label: 'Abastecimentos' },
                        { id: 'manutencao', label: 'Manutenções & Peças' },
                        { id: 'mao_de_obra', label: 'Mão de Obra' },
                        { id: 'uso_operacao', label: 'Uso / Motorista' },
                        { id: 'seguro_imposto', label: 'Seguros / Taxas' },
                      ].map((f) => (
                        <button
                          key={f.id}
                          type="button"
                          onClick={() => setFiltroTipoLancamento(f.id)}
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold whitespace-nowrap border cursor-pointer transition-colors ${
                            filtroTipoLancamento === f.id
                              ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40'
                              : 'bg-slate-900/60 text-slate-400 border-slate-800 hover:text-slate-200'
                          }`}
                        >
                          {f.label}
                        </button>
                      ))}
                    </div>
                  )}

                  {/* LISTAGEM DE LANÇAMENTOS */}
                  {lancamentosFiltrados.length === 0 && (!bem.manutencoes || bem.manutencoes.length === 0) ? (
                    <div className="p-8 text-center rounded-xl bg-slate-900/40 border border-slate-800 text-slate-400">
                      <Wrench className="w-8 h-8 mx-auto text-slate-600 mb-2" />
                      <p className="text-xs">
                        Nenhum custo, abastecimento, manutenção ou operação registrado para este ativo.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-2.5">
                      {lancamentosFiltrados.map((l) => {
                        const cfg = TIPOS_LANCAMENTO_CONFIG.find((t) => t.id === l.tipo);
                        const TipoIcon = cfg?.icone || Wrench;
                        return (
                          <div
                            key={l.id}
                            className="p-3.5 rounded-xl bg-slate-900/60 border border-slate-800 flex items-start justify-between gap-3 text-xs"
                          >
                            <div className="flex items-start gap-2.5 min-w-0">
                              <div className="w-8 h-8 rounded-lg bg-slate-800 border border-slate-700 flex items-center justify-center text-emerald-400 shrink-0 mt-0.5">
                                <TipoIcon className="w-4 h-4" />
                              </div>
                              <div className="min-w-0">
                                <div className="flex flex-wrap items-center gap-1.5">
                                  <span className="font-bold text-white">{l.titulo}</span>
                                  <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-slate-800 text-slate-300">
                                    {cfg?.curto || l.tipo}
                                  </span>
                                  {l.agrega_valor_ao_bem && (
                                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-purple-500/20 text-purple-300 border border-purple-500/30">
                                      CAPEX
                                    </span>
                                  )}
                                  {l.referencia_externa_id && (
                                    <span
                                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-semibold bg-emerald-500/15 text-emerald-300 border border-emerald-500/30"
                                      title={`Integrado (${l.origem_sistema || 'financeiro'})`}
                                    >
                                      <Link2 className="w-2.5 h-2.5" /> Financeiro
                                    </span>
                                  )}
                                  <span className="text-slate-500 text-[11px]">
                                    {formatarData(l.data_lancamento)}
                                  </span>
                                </div>

                                {l.descricao && (
                                  <p className="text-slate-400 mt-1">{l.descricao}</p>
                                )}

                                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-400 mt-1.5">
                                  {l.operador_nome && (
                                    <span>
                                      Operador/Motorista:{' '}
                                      <strong className="text-slate-200">{l.operador_nome}</strong>
                                    </span>
                                  )}
                                  {l.fornecedor_nome && (
                                    <span>
                                      Local/Fornecedor:{' '}
                                      <strong className="text-slate-300">{l.fornecedor_nome}</strong>
                                    </span>
                                  )}
                                  {l.quantidade ? (
                                    <span>
                                      Qtd:{' '}
                                      <strong className="text-slate-200">
                                        {l.quantidade} {l.unidade || ''}
                                      </strong>
                                    </span>
                                  ) : null}
                                  {l.leitura_medidor !== null && l.leitura_medidor !== undefined && (
                                    <span>
                                      Medidor:{' '}
                                      <strong className="text-cyan-300">
                                        {l.leitura_medidor} {l.unidade_medidor || ''}
                                      </strong>
                                    </span>
                                  )}
                                </div>
                              </div>
                            </div>

                            <div className="text-right shrink-0 flex flex-col items-end gap-1">
                              <span className="font-bold text-emerald-400 text-sm">
                                {formatarMoeda(l.custo_total)}
                              </span>
                              {onExcluirLancamento && (
                                <button
                                  type="button"
                                  onClick={() => onExcluirLancamento(l)}
                                  className="p-1 rounded-lg text-slate-500 hover:text-red-400 hover:bg-red-500/10 transition-colors cursor-pointer"
                                  title="Excluir lançamento"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              )}
                            </div>
                          </div>
                        );
                      })}

                      {/* Manutenções legadas (patrimonio_manutencoes) */}
                      {filtroTipoLancamento === 'todos' &&
                        (bem.manutencoes || []).map((m) => (
                          <div
                            key={m.id}
                            className="p-3.5 rounded-xl bg-slate-900/60 border border-slate-800 flex items-start justify-between gap-3 text-xs"
                          >
                            <div>
                              <div className="flex items-center gap-2">
                                <span className="font-bold text-white">{m.titulo}</span>
                                {m.agrega_valor_ao_bem && (
                                  <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-purple-500/20 text-purple-300 border border-purple-500/30">
                                    Capex (Melhoria)
                                  </span>
                                )}
                                <span className="text-slate-500 text-[11px]">
                                  {formatarData(m.data_manutencao)}
                                </span>
                              </div>
                              {m.descricao && <p className="text-slate-400 mt-1">{m.descricao}</p>}
                              {m.realizado_por && (
                                <p className="text-slate-500 text-[11px] mt-1">Por: {m.realizado_por}</p>
                              )}
                            </div>
                            <div className="text-right shrink-0">
                              <span className="font-bold text-emerald-400">
                                {formatarMoeda(m.custo_total)}
                              </span>
                              <span className="block text-[11px] text-slate-500 capitalize">
                                {m.tipo}
                              </span>
                            </div>
                          </div>
                        ))}
                    </div>
                  )}
                </div>
              )}

              {secaoAtiva === 'movimentacoes' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                      Linha do Tempo de Custódia e Localização
                    </span>
                    {onTransferir && (
                      <button
                        onClick={() => onTransferir(bem)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold transition-all cursor-pointer"
                      >
                        <ArrowRight className="w-3.5 h-3.5" />
                        <span>Transferir Bem</span>
                      </button>
                    )}
                  </div>

                  {!bem.movimentacoes || bem.movimentacoes.length === 0 ? (
                    <div className="p-8 text-center rounded-xl bg-slate-900/40 border border-slate-800 text-slate-400">
                      <Clock className="w-8 h-8 mx-auto text-slate-600 mb-2" />
                      <p className="text-xs">Nenhuma movimentação registrada até o momento.</p>
                    </div>
                  ) : (
                    <div className="relative pl-6 space-y-4 border-l border-slate-800">
                      {bem.movimentacoes.map((mov) => (
                        <div key={mov.id} className="relative">
                          <div className="absolute -left-[31px] top-1 w-3 h-3 rounded-full bg-emerald-500 ring-4 ring-slate-900" />
                          <div className="p-3 rounded-xl bg-slate-900/60 border border-slate-800 text-xs">
                            <div className="flex items-center justify-between text-[11px] text-slate-500">
                              <span className="font-semibold text-slate-300 capitalize">
                                {mov.tipo.replace('_', ' ')}
                              </span>
                              <span>{new Date(mov.data_movimentacao).toLocaleDateString('pt-BR')}</span>
                            </div>
                            {mov.local_destino && (
                              <p className="text-slate-200 mt-1">
                                Para:{' '}
                                <strong className="text-emerald-400">
                                  {mov.local_destino.nome}
                                </strong>
                              </p>
                            )}
                            {mov.responsavel_novo_nome && (
                              <p className="text-slate-200 mt-0.5">
                                Novo Responsável:{' '}
                                <strong className="text-blue-400">{mov.responsavel_novo_nome}</strong>
                              </p>
                            )}
                            {mov.motivo && (
                              <p className="text-slate-400 mt-1 italic">"{mov.motivo}"</p>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {secaoAtiva === 'projecao' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                      Projeção da Curva de Depreciação (Próximos 12 meses)
                    </span>
                  </div>

                  <div className="overflow-x-auto rounded-xl border border-slate-800">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-slate-900 text-slate-400 uppercase font-semibold text-[10px]">
                        <tr>
                          <th className="p-3">Mês/Ano</th>
                          <th className="p-3">Cota Mensal</th>
                          <th className="p-3">Deprec. Acumulada</th>
                          <th className="p-3 text-right">VCL Projetado</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-800/60 bg-slate-900/40">
                        {projecoes.map((p, idx) => (
                          <tr key={idx} className="hover:bg-slate-800/40 transition-colors">
                            <td className="p-3 font-mono font-bold text-slate-200">{p.mesAno}</td>
                            <td className="p-3 text-slate-400">{formatarMoeda(p.depreciacaoMes)}</td>
                            <td className="p-3 text-amber-400">{formatarMoeda(p.depreciacaoAcumulada)}</td>
                            <td className="p-3 text-right font-bold text-emerald-400">
                              {formatarMoeda(p.valorContabilLiquido)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* ABAS CUSTOMIZADAS INJETADAS PELO PROJETO HOSPEDEIRO */}
              {extraTabs.map(
                (tab) =>
                  secaoAtiva === tab.id && (
                    <div key={tab.id} className="space-y-4">
                      {tab.render(bem)}
                    </div>
                  )
              )}
            </div>

            {/* RODAPÉ */}
            <div className="p-4 border-t border-slate-800 bg-slate-900/60 flex items-center justify-between">
              {onEditar && (
                <button
                  onClick={() => onEditar(bem)}
                  className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold transition-all cursor-pointer"
                >
                  Editar Cadastro
                </button>
              )}

              <button
                onClick={onClose}
                className="px-4 py-2 rounded-xl bg-[var(--color-brand-primary,#3BAA51)] hover:brightness-110 text-[var(--color-brand-contrast,#ffffff)] text-xs font-bold transition-all cursor-pointer ml-auto"
              >
                Fechar Ficha
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
