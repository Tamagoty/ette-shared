// src/ponto/components/JornadaConfigDrawer.tsx
import React, { useState, useEffect } from 'react';
import { X, Plus, Trash2, Save, Clock, Sun } from 'lucide-react';
import { clsx } from 'clsx';
import { Button } from '../../ui/Button.js';
import type { PontoDiaSemanaConfig, PontoJornada, PontoModalidade } from '../types/index.js';

export interface JornadaConfigDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  jornadas: PontoJornada[];
  onSalvarJornada: (payload: Partial<PontoJornada>) => Promise<void>;
  onExcluirJornada: (id: string) => Promise<void>;
}

const DIAS_PADRAO: PontoDiaSemanaConfig[] = [
  { diaSemana: 0, ativo: false, cargaMinutos: 0 },
  { diaSemana: 1, ativo: true, entrada: '08:00', saidaIntervalo: '12:00', retornoIntervalo: '13:00', saida: '17:00', cargaMinutos: 480 },
  { diaSemana: 2, ativo: true, entrada: '08:00', saidaIntervalo: '12:00', retornoIntervalo: '13:00', saida: '17:00', cargaMinutos: 480 },
  { diaSemana: 3, ativo: true, entrada: '08:00', saidaIntervalo: '12:00', retornoIntervalo: '13:00', saida: '17:00', cargaMinutos: 480 },
  { diaSemana: 4, ativo: true, entrada: '08:00', saidaIntervalo: '12:00', retornoIntervalo: '13:00', saida: '17:00', cargaMinutos: 480 },
  { diaSemana: 5, ativo: true, entrada: '08:00', saidaIntervalo: '12:00', retornoIntervalo: '13:00', saida: '17:00', cargaMinutos: 480 },
  { diaSemana: 6, ativo: false, cargaMinutos: 0 },
];

const NOMES_DIAS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

export const JornadaConfigDrawer: React.FC<JornadaConfigDrawerProps> = ({
  isOpen,
  onClose,
  jornadas,
  onSalvarJornada,
  onExcluirJornada,
}) => {
  const [editandoId, setEditandoId] = useState<string | null>(null);
  const [nome, setNome] = useState('');
  const [descricao, setDescricao] = useState('');
  const [modalidade, setModalidade] = useState<PontoModalidade>('horista_mensalista');
  const [cargaDiariaHoras, setCargaDiariaHoras] = useState('8');
  const [tolerancia, setTolerancia] = useState('10');
  const [valorDiariaPadrao, setValorDiariaPadrao] = useState('');
  const [bancoHoras, setBancoHoras] = useState(true);
  const [diasSemana, setDiasSemana] = useState<PontoDiaSemanaConfig[]>(DIAS_PADRAO);
  const [salvando, setSalvando] = useState(false);

  const resetForm = () => {
    setEditandoId(null);
    setNome('');
    setDescricao('');
    setModalidade('horista_mensalista');
    setCargaDiariaHoras('8');
    setTolerancia('10');
    setValorDiariaPadrao('');
    setBancoHoras(true);
    setDiasSemana(DIAS_PADRAO);
  };

  useEffect(() => {
    if (!isOpen) resetForm();
  }, [isOpen]);

  if (!isOpen) return null;

  const carregarParaEdicao = (j: PontoJornada) => {
    setEditandoId(j.id);
    setNome(j.nome);
    setDescricao(j.descricao || '');
    setModalidade(j.modalidade);
    setCargaDiariaHoras(String(Math.round((j.carga_diaria_minutos || 480) / 60)));
    setTolerancia(String(j.tolerancia_minutos ?? 10));
    setValorDiariaPadrao(j.valor_diaria_padrao != null ? String(j.valor_diaria_padrao) : '');
    setBancoHoras(j.banco_horas_ativo);
    setDiasSemana(j.dias_semana?.length ? j.dias_semana : DIAS_PADRAO);
  };

  const toggleDia = (diaSemana: number) => {
    const cargaMin = Math.max(60, Number(cargaDiariaHoras || 8) * 60);
    setDiasSemana((prev) =>
      prev.map((d) =>
        d.diaSemana === diaSemana
          ? { ...d, ativo: !d.ativo, cargaMinutos: !d.ativo ? cargaMin : 0 }
          : d
      )
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nome.trim()) return;
    setSalvando(true);
    try {
      const cargaMin = Math.max(60, Math.round(Number(cargaDiariaHoras || 8) * 60));
      await onSalvarJornada({
        id: editandoId || undefined,
        nome: nome.trim(),
        descricao: descricao.trim() || null,
        modalidade,
        carga_diaria_minutos: cargaMin,
        tolerancia_minutos: Number(tolerancia || 10),
        valor_diaria_padrao: valorDiariaPadrao ? Number(valorDiariaPadrao.replace(',', '.')) : null,
        banco_horas_ativo: bancoHoras,
        dias_semana: diasSemana.map((d) => ({
          ...d,
          cargaMinutos: d.ativo ? (d.cargaMinutos || cargaMin) : 0,
        })),
        ativo: true,
      });
      resetForm();
    } finally {
      setSalvando(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-sm">
      <div className="w-full max-w-xl bg-surface-dark border-l border-cosmic-light/20 h-full flex flex-col shadow-2xl">
        <div className="flex items-center justify-between px-5 py-4 border-b border-cosmic-light/15 bg-cosmic-void/60">
          <h3 className="font-heading text-base font-bold text-surface-light">
            Jornadas & Escalas de Trabalho
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl text-cosmic-light/70 hover:text-white hover:bg-cosmic-light/10 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-6">
          {/* Lista de jornadas cadastradas */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-cosmic-light/70">
                Jornadas Cadastradas ({jornadas.length})
              </span>
              {editandoId && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="text-xs font-bold text-brand-primary hover:underline cursor-pointer"
                >
                  + Nova Jornada
                </button>
              )}
            </div>

            <div className="space-y-2">
              {jornadas.map((j) => (
                <div
                  key={j.id}
                  onClick={() => carregarParaEdicao(j)}
                  className={clsx(
                    'p-3 rounded-2xl border cursor-pointer transition-all flex items-center justify-between gap-2',
                    editandoId === j.id
                      ? 'bg-brand-primary/15 border-brand-primary'
                      : 'bg-cosmic-void/50 border-cosmic-light/15 hover:border-cosmic-light/35'
                  )}
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      {j.modalidade === 'diarista' ? (
                        <Sun className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                      ) : (
                        <Clock className="w-3.5 h-3.5 text-brand-primary shrink-0" />
                      )}
                      <span className="font-bold text-xs text-surface-light truncate">{j.nome}</span>
                    </div>
                    <p className="text-[11px] text-cosmic-light/70 mt-0.5">
                      {j.modalidade === 'diarista'
                        ? `Diarista${j.valor_diaria_padrao ? ` • Padrão R$ ${Number(j.valor_diaria_padrao).toFixed(2)}` : ''}`
                        : `${Math.round(j.carga_diaria_minutos / 60)}h/dia • Tolerância ${j.tolerancia_minutos}min`}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onExcluirJornada(j.id);
                    }}
                    className="p-1.5 rounded-lg text-cosmic-light/60 hover:text-red-400 hover:bg-red-500/10 cursor-pointer"
                    title="Excluir jornada"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <hr className="border-cosmic-light/15" />

          {/* Formulário */}
          <form onSubmit={handleSubmit} className="space-y-3.5">
            <h4 className="text-xs font-bold uppercase tracking-wider text-brand-primary">
              {editandoId ? 'Editar Jornada' : 'Criar Nova Jornada'}
            </h4>

            <div className="space-y-1">
              <label className="text-xs font-bold text-cosmic-light">Nome da Jornada</label>
              <input
                type="text"
                required
                value={nome}
                onChange={(e) => setNome(e.target.value)}
                placeholder="Ex: Campo 07h-16h / Diarista Chácara"
                className="w-full rounded-xl bg-cosmic-void/70 border border-cosmic-light/20 px-3 py-2 text-xs text-surface-light focus:outline-none focus:border-brand-primary"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-xs font-bold text-cosmic-light">Modalidade</label>
                <select
                  value={modalidade}
                  onChange={(e) => setModalidade(e.target.value as PontoModalidade)}
                  className="w-full rounded-xl bg-cosmic-void/70 border border-cosmic-light/20 px-3 py-2 text-xs text-surface-light focus:outline-none focus:border-brand-primary"
                >
                  <option value="horista_mensalista">Horista / Mensalista</option>
                  <option value="diarista">Diarista / Meia-diária</option>
                </select>
              </div>

              {modalidade === 'diarista' ? (
                <div className="space-y-1">
                  <label className="text-xs font-bold text-cosmic-light">Valor Diária Padrão (R$)</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={valorDiariaPadrao}
                    onChange={(e) => setValorDiariaPadrao(e.target.value)}
                    placeholder="150.00"
                    className="w-full rounded-xl bg-cosmic-void/70 border border-cosmic-light/20 px-3 py-2 text-xs text-surface-light font-mono focus:outline-none focus:border-brand-primary"
                  />
                </div>
              ) : (
                <div className="space-y-1">
                  <label className="text-xs font-bold text-cosmic-light">Carga Diária (horas)</label>
                  <input
                    type="number"
                    min="1"
                    max="24"
                    value={cargaDiariaHoras}
                    onChange={(e) => setCargaDiariaHoras(e.target.value)}
                    className="w-full rounded-xl bg-cosmic-void/70 border border-cosmic-light/20 px-3 py-2 text-xs text-surface-light font-mono focus:outline-none focus:border-brand-primary"
                  />
                </div>
              )}
            </div>

            {modalidade === 'horista_mensalista' && (
              <div className="grid grid-cols-2 gap-3 items-center">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-cosmic-light">Tolerância diária (min)</label>
                  <input
                    type="number"
                    min="0"
                    max="60"
                    value={tolerancia}
                    onChange={(e) => setTolerancia(e.target.value)}
                    className="w-full rounded-xl bg-cosmic-void/70 border border-cosmic-light/20 px-3 py-2 text-xs text-surface-light font-mono focus:outline-none focus:border-brand-primary"
                  />
                </div>
                <label className="flex items-center gap-2 text-xs text-surface-light cursor-pointer pt-4">
                  <input
                    type="checkbox"
                    checked={bancoHoras}
                    onChange={(e) => setBancoHoras(e.target.checked)}
                    className="accent-brand-primary"
                  />
                  Banco de horas ativo
                </label>
              </div>
            )}

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-cosmic-light">Dias de Trabalho Previstos</label>
              <div className="flex flex-wrap gap-1.5">
                {diasSemana.map((d) => (
                  <button
                    key={d.diaSemana}
                    type="button"
                    onClick={() => toggleDia(d.diaSemana)}
                    className={clsx(
                      'px-3 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer',
                      d.ativo
                        ? 'bg-brand-primary/20 border-brand-primary text-brand-primary'
                        : 'bg-cosmic-void/50 border-cosmic-light/15 text-cosmic-light/50'
                    )}
                  >
                    {NOMES_DIAS[d.diaSemana]}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-cosmic-light">Descrição (opcional)</label>
              <input
                type="text"
                value={descricao}
                onChange={(e) => setDescricao(e.target.value)}
                className="w-full rounded-xl bg-cosmic-void/70 border border-cosmic-light/20 px-3 py-2 text-xs text-surface-light focus:outline-none focus:border-brand-primary"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="submit"
                variant="brand"
                size="sm"
                isLoading={salvando}
                icon={editandoId ? <Save className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
              >
                {editandoId ? 'Salvar Alterações' : 'Criar Jornada'}
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
