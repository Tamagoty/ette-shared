// src/patrimonio/components/PatrimonioList.tsx
import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search,
  Plus,
  QrCode,
  Eye,
  Edit2,
  Trash2,
  Wrench,
  Building2,
  Sun,
  Laptop,
  Truck,
  Armchair,
  Box,
  MapPin,
  User,
  ClipboardCheck,
  CheckCircle2,
  AlertTriangle,
  FileText,
} from 'lucide-react';
import type { 
  PatrimonioBem, 
  PatrimonioStatus 
} from '../types/index.js';
import { calcularDepreciacao } from '../engine/depreciacaoEngine.js';

export interface PatrimonioListProps {
  bens: PatrimonioBem[];
  isLoading?: boolean;
  onNovoBem: () => void;
  onVisualizarBem: (bem: PatrimonioBem) => void;
  onEditarBem: (bem: PatrimonioBem) => void;
  onExcluirBem?: (bem: PatrimonioBem) => void;
  onImprimirEtiqueta: (bem: PatrimonioBem) => void;
  onImprimirEtiquetasLote?: (bensSelecionados?: PatrimonioBem[]) => void;
  onAbrirInventario?: () => void;
  onAbrirRelatorio?: () => void;
  className?: string;
}

export const CategoriaIcones: Record<string, React.ElementType> = {
  solar: Sun,
  imoveis: Building2,
  maquinas: Wrench,
  ti: Laptop,
  veiculos: Truck,
  moveis: Armchair,
  instalacoes: Wrench,
  outro: Box,
};

export const PatrimonioList: React.FC<PatrimonioListProps> = ({
  bens,
  isLoading = false,
  onNovoBem,
  onVisualizarBem,
  onEditarBem,
  onExcluirBem,
  onImprimirEtiqueta,
  onImprimirEtiquetasLote,
  onAbrirInventario,
  onAbrirRelatorio,
  className = '',
}) => {
  const [busca, setBusca] = useState('');
  const [categoriaAtiva, setCategoriaAtiva] = useState<string>('todos');
  const [statusAtivo] = useState<string>('todos');

  const categoriasMenu = [
    { id: 'todos', label: 'Todos os Ativos', icone: Box },
    { id: 'solar', label: 'Energia Solar', icone: Sun },
    { id: 'imoveis', label: 'Imóveis & Terrenos', icone: Building2 },
    { id: 'maquinas', label: 'Máquinas & Equipamentos', icone: Wrench },
    { id: 'ti', label: 'TI & Computadores', icone: Laptop },
    { id: 'veiculos', label: 'Veículos & Frotas', icone: Truck },
    { id: 'moveis', label: 'Móveis & Utensílios', icone: Armchair },
  ];

  const bensFiltrados = useMemo(() => {
    return bens.filter((bem) => {
      const matchCategoria = categoriaAtiva === 'todos' || bem.categoria_id === categoriaAtiva;
      const matchStatus = statusAtivo === 'todos' || bem.status === statusAtivo;
      
      const termo = busca.toLowerCase().trim();
      const matchBusca =
        !termo ||
        bem.nome?.toLowerCase().includes(termo) ||
        bem.codigo_patrimonio?.toLowerCase().includes(termo) ||
        bem.marca?.toLowerCase().includes(termo) ||
        bem.modelo?.toLowerCase().includes(termo) ||
        bem.numero_serie?.toLowerCase().includes(termo) ||
        bem.responsavel_nome?.toLowerCase().includes(termo);

      return matchCategoria && matchStatus && matchBusca;
    });
  }, [bens, categoriaAtiva, statusAtivo, busca]);

  const formatarMoeda = (val: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(val);
  };

  const getStatusBadge = (status: PatrimonioStatus) => {
    switch (status) {
      case 'ativo':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
            <CheckCircle2 className="w-3 h-3" /> Ativo
          </span>
        );
      case 'em_manutencao':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-500/15 text-amber-400 border border-amber-500/30">
            <Wrench className="w-3 h-3" /> Em Manutenção
          </span>
        );
      case 'cedido':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-500/15 text-blue-400 border border-blue-500/30">
            Cedido
          </span>
        );
      case 'ocioso':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-500/15 text-slate-400 border border-slate-500/30">
            Ocioso
          </span>
        );
      case 'baixado':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-red-500/15 text-red-400 border border-red-500/30">
            <AlertTriangle className="w-3 h-3" /> Baixado
          </span>
        );
      case 'sucata':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-gray-500/15 text-gray-400 border border-gray-500/30">
            Sucata
          </span>
        );
      default:
        return null;
    }
  };

  return (
    <div className={`space-y-5 ${className}`}>
      {/* BARRA SUPERIOR: BUSCA E AÇÕES PRINCIPAIS */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            placeholder="Buscar por código, nome, marca, série..."
            className="w-full pl-10 pr-4 py-2.5 bg-slate-900/80 border border-slate-700/60 rounded-xl text-sm text-white placeholder-slate-400 focus:outline-none focus:border-[var(--color-brand-primary,#3BAA51)] transition-all shadow-inner"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {onImprimirEtiquetasLote && (
            <button
              onClick={() => onImprimirEtiquetasLote(bensFiltrados)}
              className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600/60 text-slate-200 text-sm font-semibold transition-all shadow-sm cursor-pointer"
              title="Exportar e imprimir várias plaquetas QR Code em folha A4"
            >
              <QrCode className="w-4 h-4 text-emerald-400" />
              <span>Plaquetas A4</span>
            </button>
          )}

          {onAbrirRelatorio && (
            <button
              onClick={onAbrirRelatorio}
              className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600/60 text-slate-200 text-sm font-semibold transition-all shadow-sm cursor-pointer"
              title="Visualizar e imprimir relatório patrimonial oficial"
            >
              <FileText className="w-4 h-4 text-[var(--color-brand-primary,#3BAA51)]" />
              <span>Relatório</span>
            </button>
          )}

          {onAbrirInventario && (
            <button
              onClick={onAbrirInventario}
              className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600/60 text-slate-200 text-sm font-semibold transition-all shadow-sm cursor-pointer"
              title="Auditoria e conferência física"
            >
              <ClipboardCheck className="w-4 h-4 text-[var(--color-cosmic-light,#3BBDD9)]" />
              <span>Inventário</span>
            </button>
          )}

          <button
            onClick={onNovoBem}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[var(--color-brand-primary,#3BAA51)] hover:brightness-110 text-[var(--color-brand-contrast,#ffffff)] text-sm font-bold shadow-lg shadow-[var(--color-brand-primary,#3BAA51)]/30 transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Cadastrar Bem</span>
          </button>
        </div>
      </div>

      {/* FILTROS POR CATEGORIA EM ABAS COM ROLAGEM */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
        {categoriasMenu.map((cat) => {
          const Icone = cat.icone;
          const ativo = categoriaAtiva === cat.id;
          return (
            <button
              key={cat.id}
              onClick={() => setCategoriaAtiva(cat.id)}
              className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer border ${
                ativo
                  ? 'bg-[var(--color-brand-primary,#3BAA51)]/15 text-[var(--color-brand-primary,#3BAA51)] border-[var(--color-brand-primary,#3BAA51)]/40 shadow-sm'
                  : 'bg-slate-900/60 text-slate-400 hover:text-slate-200 border-slate-800 hover:border-slate-700'
              }`}
            >
              <Icone className={`w-3.5 h-3.5 ${ativo ? 'text-[var(--color-brand-primary,#3BAA51)]' : 'text-slate-500'}`} />
              <span>{cat.label}</span>
            </button>
          );
        })}
      </div>

      {/* LISTAGEM DE BENS */}
      {isLoading ? (
        <div className="flex flex-col items-center justify-center p-12 text-slate-400">
          <div className="w-8 h-8 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin mb-3" />
          <p className="text-sm">Carregando patrimônios...</p>
        </div>
      ) : bensFiltrados.length === 0 ? (
        <div className="p-12 text-center rounded-2xl bg-slate-900/40 border border-slate-800 text-slate-400">
          <Box className="w-12 h-12 mx-auto text-slate-600 mb-3" />
          <h4 className="text-base font-bold text-slate-200">Nenhum bem patrimonial encontrado</h4>
          <p className="text-xs text-slate-500 mt-1">
            {busca ? 'Tente ajustar os filtros ou o termo de busca.' : 'Clique em "Cadastrar Bem" para iniciar seu inventário.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <AnimatePresence>
            {bensFiltrados.map((bem) => {
              const Icone = CategoriaIcones[bem.categoria_id] || Box;
              const calc = calcularDepreciacao(bem);

              return (
                <motion.div
                  key={bem.id}
                  layout
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.98 }}
                  className="group relative flex flex-col justify-between p-4 rounded-2xl bg-[var(--color-surface-card,#0d1527)]/90 border border-slate-800/80 hover:border-[var(--color-brand-primary,#3BAA51)]/50 hover:shadow-xl transition-all"
                >
                  {/* TOPO: FOTO/ÍCONE + TOMBAMENTO + STATUS */}
                  <div>
                    <div className="flex items-start justify-between gap-3 mb-3">
                      <div className="flex items-center gap-3">
                        {bem.foto_url ? (
                          <img
                            src={bem.foto_url}
                            alt={bem.nome}
                            className="w-12 h-12 rounded-xl object-cover border border-slate-700"
                          />
                        ) : (
                          <div className="w-12 h-12 rounded-xl bg-slate-800/80 border border-slate-700/80 flex items-center justify-center text-[var(--color-brand-primary,#3BAA51)] group-hover:scale-105 transition-transform">
                            <Icone className="w-6 h-6" />
                          </div>
                        )}
                        <div>
                          <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-slate-800 text-[11px] font-mono font-bold text-slate-300 border border-slate-700">
                            {bem.codigo_patrimonio}
                          </div>
                          <div className="text-xs text-slate-400 mt-0.5 capitalize">
                            {bem.subtipo || bem.categoria?.nome || bem.categoria_id}
                          </div>
                        </div>
                      </div>

                      {getStatusBadge(bem.status)}
                    </div>

                    {/* NOME E ESPECIFICAÇÃO */}
                    <h3 className="text-base font-bold text-white group-hover:text-[var(--color-brand-primary,#3BAA51)] transition-colors line-clamp-1">
                      {bem.nome}
                    </h3>
                    {(bem.marca || bem.modelo) && (
                      <p className="text-xs text-slate-400 mt-0.5">
                        {[bem.marca, bem.modelo].filter(Boolean).join(' • ')}
                      </p>
                    )}

                    {/* LOCALIZAÇÃO E CUSTÓDIA */}
                    <div className="mt-3 pt-3 border-t border-slate-800/80 space-y-1.5 text-xs text-slate-400">
                      <div className="flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                        <span className="truncate">
                          {bem.local?.nome || bem.local_detalhe || 'Sem local definido'}
                        </span>
                      </div>
                      {bem.responsavel_nome && (
                        <div className="flex items-center gap-1.5">
                          <User className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                          <span className="truncate">{bem.responsavel_nome}</span>
                        </div>
                      )}
                    </div>

                    {/* FINANÇAS & DEPRECIAÇÃO */}
                    <div className="mt-3 p-2.5 rounded-xl bg-slate-900/60 border border-slate-800 text-xs">
                      <div className="flex items-center justify-between">
                        <span className="text-slate-400">Valor Atual (VCL):</span>
                        <span className="font-bold text-[var(--color-brand-primary,#3BAA51)]">
                          {formatarMoeda(calc.valorContabilLiquido)}
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-[11px] text-slate-500 mt-1">
                        <span>Original: {formatarMoeda(calc.valorAquisicao)}</span>
                        <span>Depreciado: {calc.percentualDepreciado.toFixed(1)}%</span>
                      </div>
                      {/* Barra de depreciação */}
                      <div className="w-full bg-slate-800 h-1.5 rounded-full mt-2 overflow-hidden">
                        <div
                          className="bg-[var(--color-brand-primary,#3BAA51)] h-full rounded-full transition-all"
                          style={{ width: `${calc.percentualDepreciado}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  {/* RODAPÉ: AÇÕES */}
                  <div className="flex items-center justify-between gap-2 mt-4 pt-3 border-t border-slate-800/80">
                    <button
                      onClick={() => onImprimirEtiqueta(bem)}
                      className="p-2 rounded-lg bg-slate-800/60 hover:bg-slate-700/80 text-slate-300 hover:text-white transition-colors cursor-pointer"
                      title="Imprimir Etiqueta QR Code"
                    >
                      <QrCode className="w-4 h-4" />
                    </button>

                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => onVisualizarBem(bem)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[var(--color-brand-primary,#3BAA51)]/10 hover:bg-[var(--color-brand-primary,#3BAA51)]/20 text-[var(--color-brand-primary,#3BAA51)] text-xs font-semibold border border-[var(--color-brand-primary,#3BAA51)]/20 transition-all cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Ver Ficha</span>
                      </button>

                      <button
                        onClick={() => onEditarBem(bem)}
                        className="p-2 rounded-lg bg-slate-800/60 hover:bg-slate-700/80 text-slate-300 hover:text-white transition-colors cursor-pointer"
                        title="Editar Bem"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>

                      {onExcluirBem && (
                        <button
                          onClick={() => onExcluirBem(bem)}
                          className="p-2 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 transition-colors cursor-pointer"
                          title="Excluir Bem"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
};
