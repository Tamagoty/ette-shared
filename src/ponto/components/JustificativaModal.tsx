// src/ponto/components/JustificativaModal.tsx
import React, { useState, useEffect } from 'react';
import { X, FileCheck2 } from 'lucide-react';
import { Button } from '../../ui/Button.js';
import type { PontoTipoOcorrencia } from '../types/index.js';

export interface JustificativaModalProps {
  isOpen: boolean;
  onClose: () => void;
  dataInicial?: string;
  colaboradorNome: string;
  onSalvar: (params: {
    data_inicio: string;
    data_fim: string;
    tipo: PontoTipoOcorrencia;
    abona_horas: boolean;
    observacao?: string;
    geral?: boolean;
  }) => Promise<void>;
}

const TIPOS_OCORRENCIA: Array<{ value: PontoTipoOcorrencia; label: string; abonaDefault: boolean }> = [
  { value: 'atestado', label: 'Atestado Médico', abonaDefault: true },
  { value: 'falta_justificada', label: 'Falta Justificada', abonaDefault: true },
  { value: 'falta_injustificada', label: 'Falta Injustificada', abonaDefault: false },
  { value: 'folga', label: 'Folga / Compensação', abonaDefault: true },
  { value: 'ferias', label: 'Férias', abonaDefault: true },
  { value: 'feriado', label: 'Feriado', abonaDefault: true },
  { value: 'abono', label: 'Abono de Horas', abonaDefault: true },
];

export const JustificativaModal: React.FC<JustificativaModalProps> = ({
  isOpen,
  onClose,
  dataInicial,
  colaboradorNome,
  onSalvar,
}) => {
  const hoje = new Date().toISOString().slice(0, 10);
  const [tipo, setTipo] = useState<PontoTipoOcorrencia>('atestado');
  const [dataInicio, setDataInicio] = useState(dataInicial || hoje);
  const [dataFim, setDataFim] = useState(dataInicial || hoje);
  const [abonaHoras, setAbonaHoras] = useState(true);
  const [feriadoGeral, setFeriadoGeral] = useState(false);
  const [observacao, setObservacao] = useState('');
  const [salvando, setSalvando] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const base = dataInicial || hoje;
    setDataInicio(base);
    setDataFim(base);
    setTipo('atestado');
    setAbonaHoras(true);
    setFeriadoGeral(false);
    setObservacao('');
  }, [isOpen, dataInicial, hoje]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSalvando(true);
    try {
      await onSalvar({
        data_inicio: dataInicio,
        data_fim: dataFim < dataInicio ? dataInicio : dataFim,
        tipo,
        abona_horas: abonaHoras,
        observacao: observacao.trim() || undefined,
        geral: tipo === 'feriado' && feriadoGeral,
      });
      onClose();
    } finally {
      setSalvando(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
      <div className="w-full max-w-md rounded-3xl bg-surface-dark border border-cosmic-light/20 shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-cosmic-light/15 bg-cosmic-void/60">
          <div>
            <h3 className="font-heading text-base font-bold text-surface-light">
              Registrar Ocorrência / Justificativa
            </h3>
            <p className="text-xs text-cosmic-light/80">{colaboradorNome}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl text-cosmic-light/70 hover:text-white hover:bg-cosmic-light/10 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-3.5">
          <div className="space-y-1">
            <label className="text-xs font-bold text-cosmic-light">Tipo de Ocorrência</label>
            <select
              value={tipo}
              onChange={(e) => {
                const novo = e.target.value as PontoTipoOcorrencia;
                setTipo(novo);
                const found = TIPOS_OCORRENCIA.find((t) => t.value === novo);
                if (found) setAbonaHoras(found.abonaDefault);
              }}
              className="w-full rounded-xl bg-cosmic-void/70 border border-cosmic-light/20 px-3 py-2 text-xs text-surface-light focus:outline-none focus:border-brand-primary"
            >
              {TIPOS_OCORRENCIA.map((t) => (
                <option key={t.value} value={t.value}>
                  {t.label}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="text-xs font-bold text-cosmic-light">Data Início</label>
              <input
                type="date"
                required
                value={dataInicio}
                onChange={(e) => setDataInicio(e.target.value)}
                className="w-full rounded-xl bg-cosmic-void/70 border border-cosmic-light/20 px-3 py-2 text-xs text-surface-light focus:outline-none focus:border-brand-primary"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-bold text-cosmic-light">Data Fim</label>
              <input
                type="date"
                required
                value={dataFim}
                min={dataInicio}
                onChange={(e) => setDataFim(e.target.value)}
                className="w-full rounded-xl bg-cosmic-void/70 border border-cosmic-light/20 px-3 py-2 text-xs text-surface-light focus:outline-none focus:border-brand-primary"
              />
            </div>
          </div>

          <label className="flex items-center gap-2 text-xs text-surface-light cursor-pointer">
            <input
              type="checkbox"
              checked={abonaHoras}
              onChange={(e) => setAbonaHoras(e.target.checked)}
              className="rounded border-cosmic-light/30 accent-brand-primary"
            />
            Abonar horas previstas neste período
          </label>

          {tipo === 'feriado' && (
            <label className="flex items-center gap-2 text-xs text-surface-light cursor-pointer">
              <input
                type="checkbox"
                checked={feriadoGeral}
                onChange={(e) => setFeriadoGeral(e.target.checked)}
                className="rounded border-cosmic-light/30 accent-brand-primary"
              />
              Aplicar feriado para toda a equipe
            </label>
          )}

          <div className="space-y-1">
            <label className="text-xs font-bold text-cosmic-light">Observação</label>
            <textarea
              rows={2}
              value={observacao}
              onChange={(e) => setObservacao(e.target.value)}
              placeholder="Detalhes do atestado, folga ou justificativa..."
              className="w-full rounded-xl bg-cosmic-void/70 border border-cosmic-light/20 px-3 py-2 text-xs text-surface-light focus:outline-none focus:border-brand-primary"
            />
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
              icon={<FileCheck2 className="w-4 h-4" />}
            >
              Salvar Ocorrência
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};
