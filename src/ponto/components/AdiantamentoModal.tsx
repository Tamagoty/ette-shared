// src/ponto/components/AdiantamentoModal.tsx
import React, { useState, useEffect } from 'react';
import { X, Banknote, AlertTriangle, Receipt } from 'lucide-react';
import { Button } from '../../ui/Button.js';

export interface AdiantamentoModalProps {
  isOpen: boolean;
  onClose: () => void;
  colaboradorNome: string;
  competenciaLabel: string;
  proximaCompetenciaLabel: string;
  remuneracaoAtualMes: number;
  adiantamentosJaConcedidos: number;
  onConfirmar: (params: {
    valor: number;
    data_adiantamento: string;
    forma_pagamento: string;
    observacao?: string;
  }) => Promise<void>;
}

const FORMAS_PAGAMENTO = [
  { value: 'pix', label: 'PIX' },
  { value: 'dinheiro', label: 'Dinheiro' },
  { value: 'transferencia', label: 'Transferência Bancária' },
  { value: 'cartao_debito', label: 'Cartão de Débito' },
  { value: 'outro', label: 'Outro' },
];

const formatBRL = (v: number) =>
  v.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export const AdiantamentoModal: React.FC<AdiantamentoModalProps> = ({
  isOpen,
  onClose,
  colaboradorNome,
  competenciaLabel,
  proximaCompetenciaLabel,
  remuneracaoAtualMes,
  adiantamentosJaConcedidos,
  onConfirmar,
}) => {
  const [valorStr, setValorStr] = useState('');
  const [data, setData] = useState(() => new Date().toISOString().slice(0, 10));
  const [formaPagamento, setFormaPagamento] = useState('pix');
  const [observacao, setObservacao] = useState('');
  const [salvando, setSalvando] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setValorStr('');
      setData(new Date().toISOString().slice(0, 10));
      setFormaPagamento('pix');
      setObservacao('');
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const valorNum = Number(valorStr.replace(',', '.')) || 0;
  const totalComNovo = adiantamentosJaConcedidos + valorNum;
  const excedentePrevisto =
    remuneracaoAtualMes > 0 && totalComNovo > remuneracaoAtualMes
      ? Number((totalComNovo - remuneracaoAtualMes).toFixed(2))
      : 0;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (valorNum <= 0) return;
    setSalvando(true);
    try {
      await onConfirmar({
        valor: Number(valorNum.toFixed(2)),
        data_adiantamento: data,
        forma_pagamento: formaPagamento,
        observacao: observacao.trim() || undefined,
      });
      onClose();
    } finally {
      setSalvando(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
      <div className="w-full max-w-md bg-surface-dark border border-cosmic-light/20 rounded-3xl shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 bg-cosmic-void/70 border-b border-cosmic-light/15">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="p-2 rounded-xl bg-amber-500/15 text-amber-400 border border-amber-500/30">
              <Banknote className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h3 className="text-sm font-bold text-surface-light truncate">
                Conceder Adiantamento
              </h3>
              <p className="text-[11px] text-cosmic-light/80 truncate">
                {colaboradorNome} · {competenciaLabel}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl text-cosmic-light hover:text-white hover:bg-cosmic-light/10 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Formulário */}
        <form onSubmit={handleSubmit} className="p-5 space-y-4 text-xs">
          {/* Resumo financeiro atual da competência */}
          <div className="grid grid-cols-2 gap-2 p-3 rounded-2xl bg-cosmic-void/50 border border-cosmic-light/10">
            <div>
              <span className="text-[10px] uppercase font-bold text-cosmic-light/70">
                Remuneração Estimada
              </span>
              <p className="text-sm font-mono font-bold text-sky-300 mt-0.5">
                R$ {formatBRL(remuneracaoAtualMes)}
              </p>
            </div>
            <div>
              <span className="text-[10px] uppercase font-bold text-cosmic-light/70">
                Adiantamentos no Mês
              </span>
              <p className="text-sm font-mono font-bold text-amber-300 mt-0.5">
                R$ {formatBRL(adiantamentosJaConcedidos)}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-bold text-cosmic-light mb-1">
                Valor (R$) *
              </label>
              <input
                type="number"
                step="0.01"
                min="0.01"
                required
                value={valorStr}
                onChange={(e) => setValorStr(e.target.value)}
                placeholder="0,00"
                className="w-full rounded-xl bg-cosmic-void/70 border border-cosmic-light/20 focus:border-brand-primary px-3 py-2.5 text-sm font-mono font-bold text-surface-light focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-cosmic-light mb-1">
                Data do Pagamento *
              </label>
              <input
                type="date"
                required
                value={data}
                onChange={(e) => setData(e.target.value)}
                className="w-full rounded-xl bg-cosmic-void/70 border border-cosmic-light/20 focus:border-brand-primary px-3 py-2.5 text-xs text-surface-light focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-cosmic-light mb-1">
              Forma de Pagamento
            </label>
            <select
              value={formaPagamento}
              onChange={(e) => setFormaPagamento(e.target.value)}
              className="w-full rounded-xl bg-cosmic-void/70 border border-cosmic-light/20 focus:border-brand-primary px-3 py-2.5 text-xs text-surface-light focus:outline-none"
            >
              {FORMAS_PAGAMENTO.map((fp) => (
                <option key={fp.value} value={fp.value}>
                  {fp.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-cosmic-light mb-1">
              Observação / Motivo (opcional)
            </label>
            <input
              type="text"
              value={observacao}
              onChange={(e) => setObservacao(e.target.value)}
              placeholder="Ex: Vale quinzenal, emergência médica..."
              className="w-full rounded-xl bg-cosmic-void/70 border border-cosmic-light/20 focus:border-brand-primary px-3 py-2.5 text-xs text-surface-light focus:outline-none"
            />
          </div>

          {/* Alerta de rollover para próxima folha */}
          {excedentePrevisto > 0 && (
            <div className="p-3 rounded-xl bg-amber-500/15 border border-amber-500/35 text-amber-200 flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <div className="text-[11px] leading-relaxed">
                O total de adiantamentos ultrapassa a remuneração atual deste mês. No fechamento, o
                excedente de{' '}
                <strong className="font-mono text-amber-300">R$ {formatBRL(excedentePrevisto)}</strong>{' '}
                será transportado automaticamente para a folha de{' '}
                <strong>{proximaCompetenciaLabel}</strong>.
              </div>
            </div>
          )}

          {/* Aviso de lançamento automático em Despesas */}
          <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/25 text-emerald-200/90 flex items-center gap-2 text-[11px]">
            <Receipt className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>
              Este adiantamento será lançado automaticamente em <strong>Despesas (Salários &amp; Mão de Obra)</strong>.
            </span>
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <Button type="button" variant="outline" size="sm" onClick={onClose}>
              Cancelar
            </Button>
            <Button
              type="submit"
              variant="brand"
              size="sm"
              isLoading={salvando}
              disabled={valorNum <= 0}
              icon={<Banknote className="w-4 h-4" />}
            >
              Confirmar Adiantamento
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};
