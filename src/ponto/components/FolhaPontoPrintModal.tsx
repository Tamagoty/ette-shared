// src/ponto/components/FolhaPontoPrintModal.tsx
import React from 'react';
import { X, Printer } from 'lucide-react';
import { Button } from '../../ui/Button.js';
import { formatarHoraCurta, formatarMinutosHHMM } from '../engine/pontoEngine.js';
import type { PontoColaboradorResumo, PontoResumoMensal } from '../types/index.js';

export interface FolhaPontoPrintModalProps {
  isOpen: boolean;
  onClose: () => void;
  empresaNome?: string;
  colaborador: PontoColaboradorResumo;
  resumo: PontoResumoMensal;
}

const DIAS_CURTOS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

export const FolhaPontoPrintModal: React.FC<FolhaPontoPrintModalProps> = ({
  isOpen,
  onClose,
  empresaNome = 'Empresa / Empregador',
  colaborador,
  resumo,
}) => {
  if (!isOpen) return null;

  const [ano, mes] = resumo.competencia.split('-');

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4 print:p-0 print:bg-white">
      <div className="w-full max-w-4xl max-h-[90vh] flex flex-col rounded-3xl bg-white text-slate-900 shadow-2xl overflow-hidden print:max-h-none print:shadow-none print:rounded-none">
        {/* Barra superior (oculta na impressão) */}
        <div className="flex items-center justify-between px-5 py-3 bg-slate-900 text-white print:hidden">
          <span className="text-sm font-bold">Espelho de Ponto — Impressão A4</span>
          <div className="flex items-center gap-2">
            <Button
              variant="brand"
              size="sm"
              icon={<Printer className="w-4 h-4" />}
              onClick={() => window.print()}
            >
              Imprimir / Salvar PDF
            </Button>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-300 hover:text-white cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Conteúdo imprimível */}
        <div className="p-6 overflow-y-auto space-y-4 text-xs print:overflow-visible print:p-4">
          <div className="flex items-start justify-between border-b-2 border-slate-800 pb-3">
            <div>
              <h2 className="text-base font-extrabold uppercase tracking-wide">{empresaNome}</h2>
              <p className="text-slate-600 font-semibold">Espelho de Ponto Mensal</p>
            </div>
            <div className="text-right">
              <p className="font-bold">Competência: {mes}/{ano}</p>
              <p className="text-slate-600">Emissão: {new Date().toLocaleDateString('pt-BR')}</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 bg-slate-100 p-3 rounded-lg border border-slate-200">
            <div>
              <span className="text-[10px] uppercase text-slate-500 font-bold block">Colaborador</span>
              <span className="font-bold text-sm">{colaborador.nome}</span>
            </div>
            <div>
              <span className="text-[10px] uppercase text-slate-500 font-bold block">Função / Cargo</span>
              <span className="font-semibold">{colaborador.cargo || 'Não informado'}</span>
            </div>
          </div>

          <table className="w-full border-collapse border border-slate-300 text-[11px]">
            <thead>
              <tr className="bg-slate-200 text-slate-800">
                <th className="border border-slate-300 py-1 px-2 text-left">Data</th>
                <th className="border border-slate-300 py-1 px-2 text-left">Marcações / Diária</th>
                <th className="border border-slate-300 py-1 px-2 text-center">Previsto</th>
                <th className="border border-slate-300 py-1 px-2 text-center">Trabalhado</th>
                <th className="border border-slate-300 py-1 px-2 text-center">Saldo / Diária</th>
                <th className="border border-slate-300 py-1 px-2 text-left">Ocorrência</th>
              </tr>
            </thead>
            <tbody>
              {resumo.dias.map((d) => (
                <tr key={d.data} className={d.diaSemana === 0 ? 'bg-slate-50' : ''}>
                  <td className="border border-slate-300 py-0.5 px-2 font-mono">
                    {d.data.slice(8, 10)}/{d.data.slice(5, 7)} ({DIAS_CURTOS[d.diaSemana]})
                  </td>
                  <td className="border border-slate-300 py-0.5 px-2 font-mono">
                    {d.statusDia === 'diaria'
                      ? 'Diária Inteira (1,0)'
                      : d.statusDia === 'meia_diaria'
                      ? 'Meia-diária (0,5)'
                      : d.registros.map((r) => formatarHoraCurta(r.horario)).join(' | ') || '—'}
                  </td>
                  <td className="border border-slate-300 py-0.5 px-2 text-center font-mono">
                    {d.previstoMin > 0 ? formatarMinutosHHMM(d.previstoMin) : '—'}
                  </td>
                  <td className="border border-slate-300 py-0.5 px-2 text-center font-mono">
                    {d.trabalhadoMin > 0 ? formatarMinutosHHMM(d.trabalhadoMin) : '—'}
                  </td>
                  <td className="border border-slate-300 py-0.5 px-2 text-center font-mono">
                    {d.diariaPeso > 0
                      ? `${d.diariaPeso} d`
                      : d.saldoMin !== 0
                      ? formatarMinutosHHMM(d.saldoMin, true)
                      : '00:00'}
                  </td>
                  <td className="border border-slate-300 py-0.5 px-2">
                    {d.ocorrencia?.tipo.replace('_', ' ') || (d.statusDia === 'falta' ? 'Falta' : '')}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* Totais */}
          <div
            className={`grid ${resumo.salarioBase > 0 ? 'grid-cols-5' : 'grid-cols-4'} gap-2 bg-slate-100 p-3 rounded-lg border border-slate-200 font-mono`}
          >
            <div>
              <span className="text-[10px] uppercase text-slate-500 block font-sans font-bold">Trabalhado</span>
              <span className="font-bold text-sm">{formatarMinutosHHMM(resumo.totalTrabalhadoMin)}</span>
            </div>
            <div>
              <span className="text-[10px] uppercase text-slate-500 block font-sans font-bold">Horas Extras</span>
              <span className="font-bold text-sm">
                {formatarMinutosHHMM(resumo.totalExtras50Min + resumo.totalExtras100Min)}
              </span>
            </div>
            <div>
              <span className="text-[10px] uppercase text-slate-500 block font-sans font-bold">Saldo Final</span>
              <span className="font-bold text-sm">{formatarMinutosHHMM(resumo.saldoFinalMin, true)}</span>
            </div>
            <div>
              <span className="text-[10px] uppercase text-slate-500 block font-sans font-bold">Diárias</span>
              <span className="font-bold text-sm">
                {resumo.totalDiarias} d{resumo.valorTotalDiarias > 0 ? ` (R$ ${resumo.valorTotalDiarias.toFixed(2)})` : ''}
              </span>
            </div>
            {resumo.salarioBase > 0 && (
              <div>
                <span className="text-[10px] uppercase text-slate-500 block font-sans font-bold">Remunerado</span>
                <span className="font-bold text-sm">
                  R$ {resumo.valorRemunerado.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </span>
                {resumo.descontoFaltas > 0 && (
                  <span className="block text-[9px] text-rose-600 font-sans">
                    Desc. faltas: -R$ {resumo.descontoFaltas.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </span>
                )}
              </div>
            )}
          </div>

          {/* Assinaturas */}
          <div className="grid grid-cols-2 gap-10 pt-10">
            <div className="text-center">
              <div className="border-t border-slate-800 pt-1 font-semibold">{colaborador.nome}</div>
              <div className="text-[10px] text-slate-500">Assinatura do Colaborador</div>
            </div>
            <div className="text-center">
              <div className="border-t border-slate-800 pt-1 font-semibold">{empresaNome}</div>
              <div className="text-[10px] text-slate-500">Responsável / Gestor</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
