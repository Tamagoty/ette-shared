// src/patrimonio/components/PatrimonioDashboardCard.tsx
import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import { 
  Building2, 
  DollarSign, 
  TrendingDown, 
  Wrench, 
  CheckCircle2, 
  Boxes 
} from 'lucide-react';
import type { PatrimonioBem } from '../types/index.js';
import { calcularDepreciacao } from '../engine/depreciacaoEngine.js';

export interface PatrimonioDashboardCardProps {
  bens: PatrimonioBem[];
  className?: string;
}

export const PatrimonioDashboardCard: React.FC<PatrimonioDashboardCardProps> = ({
  bens,
  className = '',
}) => {
  const metricas = useMemo(() => {
    let totalInvestido = 0;
    let valorLiquidoAtual = 0;
    let totalDepreciado = 0;
    let ativos = 0;
    let emManutencao = 0;

    bens.forEach((bem) => {
      const vAquisicao = Number(bem.valor_aquisicao) || 0;
      totalInvestido += vAquisicao;

      if (bem.status === 'ativo') ativos++;
      if (bem.status === 'em_manutencao') emManutencao++;

      if (bem.status !== 'baixado' && bem.status !== 'sucata') {
        const calc = calcularDepreciacao(bem);
        valorLiquidoAtual += calc.valorContabilLiquido;
        totalDepreciado += calc.depreciacaoAcumulada;
      }
    });

    return {
      totalInvestido,
      valorLiquidoAtual,
      totalDepreciado,
      totalBens: bens.length,
      ativos,
      emManutencao,
    };
  }, [bens]);

  const formatarMoeda = (val: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    }).format(val);
  };

  const cards = [
    {
      titulo: 'Total Imobilizado',
      subtitulo: 'Valor de aquisição bruto',
      valor: formatarMoeda(metricas.totalInvestido),
      icone: DollarSign,
      cor: 'emerald',
      bgGradiente: 'from-emerald-500/10 to-transparent',
      borda: 'border-emerald-500/30',
      iconeCor: 'text-emerald-400',
    },
    {
      titulo: 'Valor Contábil Líquido',
      subtitulo: 'Patrimônio líquido atualizado',
      valor: formatarMoeda(metricas.valorLiquidoAtual),
      icone: Building2,
      cor: 'blue',
      bgGradiente: 'from-blue-500/10 to-transparent',
      borda: 'border-blue-500/30',
      iconeCor: 'text-blue-400',
    },
    {
      titulo: 'Depreciação Acumulada',
      subtitulo: 'Desgaste e tempo de uso',
      valor: formatarMoeda(metricas.totalDepreciado),
      icone: TrendingDown,
      cor: 'amber',
      bgGradiente: 'from-amber-500/10 to-transparent',
      borda: 'border-amber-500/30',
      iconeCor: 'text-amber-400',
    },
    {
      titulo: 'Ativos Operacionais',
      subtitulo: `${metricas.emManutencao} em manutenção`,
      valor: `${metricas.ativos} / ${metricas.totalBens}`,
      icone: Boxes,
      cor: 'purple',
      bgGradiente: 'from-purple-500/10 to-transparent',
      borda: 'border-purple-500/30',
      iconeCor: 'text-purple-400',
    },
  ];

  return (
    <div className={`grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 ${className}`}>
      {cards.map((c, i) => {
        const Icone = c.icone;
        return (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            className={`relative overflow-hidden p-4 rounded-2xl bg-[#0d1527]/80 backdrop-blur-md border ${c.borda} shadow-lg`}
          >
            <div className={`absolute -right-4 -bottom-4 w-24 h-24 bg-gradient-to-br ${c.bgGradiente} rounded-full blur-xl pointer-events-none`} />
            <div className="flex items-center justify-between">
              <div>
                <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                  {c.titulo}
                </span>
                <div className="text-xl sm:text-2xl font-black text-white mt-1">
                  {c.valor}
                </div>
                <p className="text-xs text-slate-400 mt-1">{c.subtitulo}</p>
              </div>
              <div className={`p-3 rounded-xl bg-slate-800/80 border border-slate-700/50 ${c.iconeCor}`}>
                <Icone className="w-5 h-5" />
              </div>
            </div>
          </motion.div>
        );
      })}
    </div>
  );
};
