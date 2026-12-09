// src/ponto/components/EspelhoPontoMensal.tsx
import React from 'react';
import {
  Clock,
  Edit2,
  FileText,
  AlertTriangle,
  Sun,
  SunMedium,
  Trash2,
} from 'lucide-react';
import { clsx } from 'clsx';
import { formatarHoraCurta, formatarMinutosHHMM } from '../engine/pontoEngine.js';
import type { PontoDiaCalculado, PontoResumoMensal } from '../types/index.js';

export interface EspelhoPontoMensalProps {
  resumo: PontoResumoMensal;
  bloqueado?: boolean;
  suportarDiaristas?: boolean;
  diasProcessando?: Set<string>;
  onEditarDia: (dia: PontoDiaCalculado) => void;
  onLancarJustificativa: (data: string) => void;
  onLancarDiariaRapida?: (data: string, tipo: 'diaria' | 'meia_diaria') => void;
  onExcluirRegistrosDia?: (data: string) => void;
  onExcluirOcorrencia?: (ocorrenciaId: string) => void;
}

const DIAS_CURTOS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

export const EspelhoPontoMensal: React.FC<EspelhoPontoMensalProps> = ({
  resumo,
  bloqueado = false,
  suportarDiaristas = true,
  diasProcessando,
  onEditarDia,
  onLancarJustificativa,
  onLancarDiariaRapida,
  onExcluirRegistrosDia,
  onExcluirOcorrencia,
}) => {
  return (
    <div className="rounded-2xl border border-cosmic-light/15 bg-surface-dark/60 overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="bg-cosmic-void/80 border-b border-cosmic-light/15 text-[10px] uppercase tracking-wider text-cosmic-light/75">
              <th className="py-2.5 px-3 font-bold">Data</th>
              <th className="py-2.5 px-3 font-bold">Registros / Marcações</th>
              <th className="py-2.5 px-3 font-bold text-center">Previsto</th>
              <th className="py-2.5 px-3 font-bold text-center">Trabalhado</th>
              <th className="py-2.5 px-3 font-bold text-center">Saldo / Diária</th>
              <th className="py-2.5 px-3 font-bold">Status / Ocorrência</th>
              {!bloqueado && <th className="py-2.5 px-3 font-bold text-right">Ações</th>}
            </tr>
          </thead>
          <tbody className="divide-y divide-cosmic-light/10">
            {resumo.dias.map((dia) => {
              const isFimSemana = dia.diaSemana === 0 || dia.diaSemana === 6;
              const dataCurta = dia.data.slice(8, 10) + '/' + dia.data.slice(5, 7);
              const diaNome = DIAS_CURTOS[dia.diaSemana];

              return (
                <tr
                  key={dia.data}
                  className={clsx(
                    'transition-colors hover:bg-cosmic-light/[0.06]',
                    isFimSemana && 'bg-cosmic-void/30',
                    dia.inconsistente && 'bg-amber-500/[0.07]'
                  )}
                >
                  <td className="py-2 px-3 whitespace-nowrap">
                    <div className="flex items-center gap-1.5">
                      <span className="font-mono font-bold text-surface-light">{dataCurta}</span>
                      <span
                        className={clsx(
                          'text-[10px] font-bold uppercase px-1.5 py-0.5 rounded',
                          dia.diaSemana === 0
                            ? 'bg-rose-500/15 text-rose-300'
                            : isFimSemana
                            ? 'bg-sky-500/15 text-sky-300'
                            : 'bg-cosmic-void/60 text-cosmic-light/70'
                        )}
                      >
                        {diaNome}
                      </span>
                    </div>
                  </td>

                  <td className="py-2 px-3">
                    {dia.statusDia === 'diaria' || dia.statusDia === 'meia_diaria' ? (
                      <span
                        className={clsx(
                          'inline-flex items-center gap-1 px-2 py-0.5 rounded-md font-bold text-[11px] border',
                          dia.statusDia === 'diaria'
                            ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                            : 'bg-amber-500/15 text-amber-300 border-amber-500/30'
                        )}
                      >
                        {dia.statusDia === 'diaria' ? (
                          <Sun className="w-3 h-3" />
                        ) : (
                          <SunMedium className="w-3 h-3" />
                        )}
                        {dia.statusDia === 'diaria' ? 'Diária Inteira (1,0)' : 'Meia-diária (0,5)'}
                        {dia.diariaValor > 0 && ` • R$ ${dia.diariaValor.toFixed(2)}`}
                      </span>
                    ) : dia.registros.length > 0 ? (
                      <div className="flex flex-wrap items-center gap-1.5">
                        {dia.registros.map((reg) => (
                          <span
                            key={reg.id}
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-cosmic-void/70 border border-cosmic-light/20 font-mono text-[11px] text-surface-light"
                            title={reg.motivo_ajuste || reg.observacao || reg.tipo}
                          >
                            <Clock className="w-2.5 h-2.5 text-brand-primary" />
                            {formatarHoraCurta(reg.horario)}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <span className="text-cosmic-light/40">—</span>
                    )}
                  </td>

                  <td className="py-2 px-3 text-center font-mono text-cosmic-light/75">
                    {dia.previstoMin > 0 ? formatarMinutosHHMM(dia.previstoMin) : '—'}
                  </td>

                  <td className="py-2 px-3 text-center font-mono font-bold text-surface-light">
                    {dia.trabalhadoMin > 0 ? formatarMinutosHHMM(dia.trabalhadoMin) : '—'}
                  </td>

                  <td className="py-2 px-3 text-center font-mono font-bold">
                    {dia.diariaPeso > 0 ? (
                      <span className="text-emerald-400">
                        {dia.diariaPeso === 1 ? '1,0 d' : '0,5 d'}
                      </span>
                    ) : dia.saldoMin !== 0 ? (
                      <span className={dia.saldoMin > 0 ? 'text-emerald-400' : 'text-rose-400'}>
                        {formatarMinutosHHMM(dia.saldoMin, true)}
                      </span>
                    ) : (
                      <span className="text-cosmic-light/40">00:00</span>
                    )}
                  </td>

                  <td className="py-2 px-3">
                    <div className="flex items-center gap-1.5">
                      {dia.inconsistente && (
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/40">
                          <AlertTriangle className="w-2.5 h-2.5" /> Batida Ímpar
                        </span>
                      )}
                      {dia.ocorrencia ? (
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase px-1.5 py-0.5 rounded bg-sky-500/15 text-sky-300 border border-sky-500/30">
                          {dia.ocorrencia.tipo.replace('_', ' ')}
                          {!bloqueado && onExcluirOcorrencia && (
                            <button
                              type="button"
                              onClick={() => onExcluirOcorrencia(dia.ocorrencia!.id)}
                              className="ml-1 hover:text-red-400 cursor-pointer"
                              title="Remover ocorrência"
                            >
                              <Trash2 className="w-2.5 h-2.5" />
                            </button>
                          )}
                        </span>
                      ) : !dia.inconsistente && dia.statusDia === 'falta' ? (
                        <span className="text-[10px] font-bold uppercase px-1.5 py-0.5 rounded bg-rose-500/15 text-rose-300 border border-rose-500/30">
                          Falta
                        </span>
                      ) : !dia.inconsistente && dia.statusDia === 'folga' ? (
                        <span className="text-[10px] text-cosmic-light/50">Folga</span>
                      ) : !dia.inconsistente && dia.statusDia === 'futuro' ? (
                        <span className="text-[10px] text-cosmic-light/35">—</span>
                      ) : null}
                    </div>
                  </td>

                  {!bloqueado && (
                    <td className="py-2 px-3 text-right whitespace-nowrap">
                      {(() => {
                        const processando = diasProcessando?.has(dia.data) ?? false;
                        return (
                          <div className="inline-flex items-center gap-1">
                            {suportarDiaristas && onLancarDiariaRapida && (
                              <>
                                <button
                                  type="button"
                                  disabled={processando}
                                  onClick={() => onLancarDiariaRapida(dia.data, 'diaria')}
                                  title="Marcar Diária Inteira"
                                  className="px-1.5 py-1 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/25 text-emerald-300 text-[10px] font-bold cursor-pointer transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                                >
                                  1d
                                </button>
                                <button
                                  type="button"
                                  disabled={processando}
                                  onClick={() => onLancarDiariaRapida(dia.data, 'meia_diaria')}
                                  title="Marcar Meia-diária"
                                  className="px-1.5 py-1 rounded-lg bg-amber-500/10 hover:bg-amber-500/25 text-amber-300 text-[10px] font-bold cursor-pointer transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                                >
                                  ½d
                                </button>
                              </>
                            )}
                            <button
                              type="button"
                              disabled={processando}
                              onClick={() => onEditarDia(dia)}
                              title="Lançar / Editar Ponto"
                              className="p-1.5 rounded-lg bg-cosmic-void/60 text-cosmic-light/80 hover:text-brand-primary hover:bg-brand-primary/15 cursor-pointer transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              disabled={processando}
                              onClick={() => onLancarJustificativa(dia.data)}
                              title="Lançar Ocorrência / Atestado"
                              className="p-1.5 rounded-lg bg-cosmic-void/60 text-cosmic-light/80 hover:text-sky-300 hover:bg-sky-500/15 cursor-pointer transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                            >
                              <FileText className="w-3.5 h-3.5" />
                            </button>
                            {dia.registros.length > 0 && onExcluirRegistrosDia && (
                              <button
                                type="button"
                                disabled={processando}
                                onClick={() => onExcluirRegistrosDia(dia.data)}
                                title="Remover marcação do dia"
                                className="p-1.5 rounded-lg bg-cosmic-void/60 text-cosmic-light/70 hover:text-rose-400 hover:bg-rose-500/15 cursor-pointer transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        );
                      })()}
                    </td>
                  )}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
