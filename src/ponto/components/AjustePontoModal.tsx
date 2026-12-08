// src/ponto/components/AjustePontoModal.tsx
import React, { useState, useEffect } from 'react';
import { X, Clock, Sun, SunMedium, Trash2, Plus } from 'lucide-react';
import { clsx } from 'clsx';
import { Button } from '../../ui/Button.js';
import { formatarHoraCurta } from '../engine/pontoEngine.js';
import type {
  PontoDiaCalculado,
  PontoTipoBatida,
  PontoTipoDiaria,
} from '../types/index.js';

export interface AjustePontoModalProps {
  isOpen: boolean;
  onClose: () => void;
  dia: PontoDiaCalculado | null;
  colaboradorNome: string;
  suportarDiaristas?: boolean;
  valorDiariaPadrao?: number | null;
  onAdicionarBatida: (params: {
    data_referencia: string;
    tipo: PontoTipoBatida;
    horaHHMM: string;
    observacao?: string;
    motivo_ajuste?: string;
  }) => Promise<void>;
  onRegistrarDiaria: (params: {
    data_referencia: string;
    tipo_diaria: PontoTipoDiaria;
    valor_diaria_aplicado?: number | null;
    observacao?: string;
  }) => Promise<void>;
  onExcluirRegistro: (id: string) => Promise<void>;
}

const TIPOS_BATIDA: Array<{ value: PontoTipoBatida; label: string }> = [
  { value: 'entrada', label: 'Entrada' },
  { value: 'saida_intervalo', label: 'Saída Intervalo' },
  { value: 'retorno_intervalo', label: 'Retorno Intervalo' },
  { value: 'saida', label: 'Saída' },
  { value: 'extra_entrada', label: 'Extra (Entrada)' },
  { value: 'extra_saida', label: 'Extra (Saída)' },
];

export const AjustePontoModal: React.FC<AjustePontoModalProps> = ({
  isOpen,
  onClose,
  dia,
  colaboradorNome,
  suportarDiaristas = true,
  valorDiariaPadrao,
  onAdicionarBatida,
  onRegistrarDiaria,
  onExcluirRegistro,
}) => {
  const [modo, setModo] = useState<'batida' | 'diaria'>('batida');
  const [tipoBatida, setTipoBatida] = useState<PontoTipoBatida>('entrada');
  const [hora, setHora] = useState('08:00');
  const [observacao, setObservacao] = useState('');
  const [motivo, setMotivo] = useState('');
  const [tipoDiaria, setTipoDiaria] = useState<PontoTipoDiaria>('diaria');
  const [valorDiaria, setValorDiaria] = useState<string>('');
  const [salvando, setSalvando] = useState(false);

  useEffect(() => {
    if (!isOpen || !dia) return;
    setObservacao('');
    setMotivo('');
    const qtd = dia.registros.length;
    if (qtd === 0) {
      setTipoBatida('entrada');
      setHora('08:00');
    } else if (qtd === 1) {
      setTipoBatida('saida_intervalo');
      setHora('12:00');
    } else if (qtd === 2) {
      setTipoBatida('retorno_intervalo');
      setHora('13:00');
    } else {
      setTipoBatida('saida');
      setHora('17:00');
    }

    if (valorDiariaPadrao != null) {
      setValorDiaria(String(valorDiariaPadrao));
    } else {
      setValorDiaria('');
    }
  }, [isOpen, dia, valorDiariaPadrao]);

  if (!isOpen || !dia) return null;

  const dataFormatada = dia.data.split('-').reverse().join('/');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSalvando(true);
    try {
      if (modo === 'diaria') {
        const valorNum = valorDiaria ? Number(valorDiaria.replace(',', '.')) : null;
        await onRegistrarDiaria({
          data_referencia: dia.data,
          tipo_diaria: tipoDiaria,
          valor_diaria_aplicado:
            valorNum != null && !Number.isNaN(valorNum)
              ? tipoDiaria === 'meia_diaria'
                ? Number((valorNum / 2).toFixed(2))
                : valorNum
              : null,
          observacao: observacao.trim() || undefined,
        });
        onClose();
      } else {
        await onAdicionarBatida({
          data_referencia: dia.data,
          tipo: tipoBatida,
          horaHHMM: hora,
          observacao: observacao.trim() || undefined,
          motivo_ajuste: motivo.trim() || 'Lançamento pelo gestor',
        });
        setObservacao('');
        setMotivo('');
      }
    } finally {
      setSalvando(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
      <div className="w-full max-w-lg rounded-3xl bg-surface-dark border border-cosmic-light/20 shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-cosmic-light/15 bg-cosmic-void/60">
          <div>
            <h3 className="font-heading text-base font-bold text-surface-light">
              Lançamento de Ponto — {dataFormatada}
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

        <div className="p-5 space-y-4 max-h-[80vh] overflow-y-auto">
          {/* Registros existentes no dia */}
          {dia.registros.length > 0 && (
            <div className="space-y-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-cosmic-light/70">
                Registros do dia
              </span>
              <div className="space-y-1.5">
                {dia.registros.map((reg) => (
                  <div
                    key={reg.id}
                    className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-cosmic-void/50 border border-cosmic-light/15 text-xs"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <Clock className="w-3.5 h-3.5 text-brand-primary shrink-0" />
                      <span className="font-mono font-bold text-surface-light">
                        {reg.tipo_diaria
                          ? reg.tipo_diaria === 'meia_diaria'
                            ? 'Meia-diária'
                            : 'Diária Inteira'
                          : formatarHoraCurta(reg.horario)}
                      </span>
                      <span className="text-cosmic-light/70 truncate">
                        {reg.tipo_diaria
                          ? reg.valor_diaria_aplicado != null
                            ? `R$ ${Number(reg.valor_diaria_aplicado).toFixed(2)}`
                            : ''
                          : TIPOS_BATIDA.find((t) => t.value === reg.tipo)?.label || reg.tipo}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => onExcluirRegistro(reg.id)}
                      title="Remover registro"
                      className="p-1 rounded-lg text-cosmic-light/60 hover:text-red-400 hover:bg-red-500/10 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Seletor de Modo: Batida por Horário vs Diária/Meia-diária */}
          {suportarDiaristas && (
            <div className="grid grid-cols-2 gap-2 p-1 rounded-2xl bg-cosmic-void/60 border border-cosmic-light/15">
              <button
                type="button"
                onClick={() => setModo('batida')}
                className={clsx(
                  'py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer',
                  modo === 'batida'
                    ? 'bg-brand-primary text-white shadow-sm'
                    : 'text-cosmic-light/70 hover:text-white'
                )}
              >
                <Clock className="w-3.5 h-3.5" /> Horário (Batida)
              </button>
              <button
                type="button"
                onClick={() => setModo('diaria')}
                className={clsx(
                  'py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer',
                  modo === 'diaria'
                    ? 'bg-brand-primary text-white shadow-sm'
                    : 'text-cosmic-light/70 hover:text-white'
                )}
              >
                <Sun className="w-3.5 h-3.5" /> Diária / Meia-diária
              </button>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-3">
            {modo === 'batida' ? (
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-cosmic-light">Tipo de Batida</label>
                  <select
                    value={tipoBatida}
                    onChange={(e) => setTipoBatida(e.target.value as PontoTipoBatida)}
                    className="w-full rounded-xl bg-cosmic-void/70 border border-cosmic-light/20 px-3 py-2 text-xs text-surface-light focus:outline-none focus:border-brand-primary"
                  >
                    {TIPOS_BATIDA.map((t) => (
                      <option key={t.value} value={t.value}>
                        {t.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-cosmic-light">Horário</label>
                  <input
                    type="time"
                    required
                    value={hora}
                    onChange={(e) => setHora(e.target.value)}
                    className="w-full rounded-xl bg-cosmic-void/70 border border-cosmic-light/20 px-3 py-2 text-xs text-surface-light font-mono focus:outline-none focus:border-brand-primary"
                  />
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setTipoDiaria('diaria')}
                    className={clsx(
                      'p-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer',
                      tipoDiaria === 'diaria'
                        ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300'
                        : 'bg-cosmic-void/50 border-cosmic-light/15 text-cosmic-light/70'
                    )}
                  >
                    <Sun className="w-4 h-4" /> Diária Inteira (1,0)
                  </button>
                  <button
                    type="button"
                    onClick={() => setTipoDiaria('meia_diaria')}
                    className={clsx(
                      'p-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer',
                      tipoDiaria === 'meia_diaria'
                        ? 'bg-amber-500/20 border-amber-500 text-amber-300'
                        : 'bg-cosmic-void/50 border-cosmic-light/15 text-cosmic-light/70'
                    )}
                  >
                    <SunMedium className="w-4 h-4" /> Meia-diária (0,5)
                  </button>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-cosmic-light">
                    Valor da Diária Inteira (R$) — opcional
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    placeholder="Ex: 150.00"
                    value={valorDiaria}
                    onChange={(e) => setValorDiaria(e.target.value)}
                    className="w-full rounded-xl bg-cosmic-void/70 border border-cosmic-light/20 px-3 py-2 text-xs text-surface-light font-mono focus:outline-none focus:border-brand-primary"
                  />
                  {tipoDiaria === 'meia_diaria' && valorDiaria && !Number.isNaN(Number(valorDiaria)) && (
                    <p className="text-[11px] text-amber-300">
                      Será aplicado 50% (R$ {(Number(valorDiaria) / 2).toFixed(2)}) para meia-diária.
                    </p>
                  )}
                </div>
              </div>
            )}

            <div className="space-y-1">
              <label className="text-xs font-bold text-cosmic-light">Observação (opcional)</label>
              <input
                type="text"
                value={observacao}
                onChange={(e) => setObservacao(e.target.value)}
                placeholder="Ex: Serviço na estufa / ajuste de horário..."
                className="w-full rounded-xl bg-cosmic-void/70 border border-cosmic-light/20 px-3 py-2 text-xs text-surface-light focus:outline-none focus:border-brand-primary"
              />
            </div>

            {modo === 'batida' && (
              <div className="space-y-1">
                <label className="text-xs font-bold text-cosmic-light">Motivo do lançamento/ajuste</label>
                <input
                  type="text"
                  value={motivo}
                  onChange={(e) => setMotivo(e.target.value)}
                  placeholder="Ex: Lançamento pelo gestor"
                  className="w-full rounded-xl bg-cosmic-void/70 border border-cosmic-light/20 px-3 py-2 text-xs text-surface-light focus:outline-none focus:border-brand-primary"
                />
              </div>
            )}

            <div className="flex items-center justify-end gap-2 pt-2">
              <Button type="button" variant="outline" size="sm" onClick={onClose}>
                Fechar
              </Button>
              <Button
                type="submit"
                variant="brand"
                size="sm"
                isLoading={salvando}
                icon={<Plus className="w-4 h-4" />}
              >
                {modo === 'diaria' ? 'Salvar Diária' : 'Adicionar Batida'}
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
