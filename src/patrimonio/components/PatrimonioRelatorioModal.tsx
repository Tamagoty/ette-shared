// src/patrimonio/components/PatrimonioRelatorioModal.tsx
import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  X, 
  Printer, 
  FileSpreadsheet, 
  Search, 
  FileText, 
  Building2, 
  CheckSquare, 
  DollarSign, 
  Box,
  LayoutTemplate
} from 'lucide-react';
import type { 
  PatrimonioBem, 
  PatrimonioLocal, 
  PatrimonioCategoria 
} from '../types/index.js';
import { calcularDepreciacao } from '../engine/depreciacaoEngine.js';

export interface PatrimonioRelatorioModalProps {
  isOpen: boolean;
  onClose: () => void;
  bens: PatrimonioBem[];
  locais: PatrimonioLocal[];
  categorias: PatrimonioCategoria[];
  nomeEmpresa?: string;
}

export const PatrimonioRelatorioModal: React.FC<PatrimonioRelatorioModalProps> = ({
  isOpen,
  onClose,
  bens,
  locais,
  categorias,
  nomeEmpresa = 'Ettê Ecossistema',
}) => {
  const [busca, setBusca] = useState('');
  const [categoriaFiltro, setCategoriaFiltro] = useState<string>('todos');
  const [localFiltro, setLocalFiltro] = useState<string>('todos');
  const [statusFiltro, setStatusFiltro] = useState<string>('todos');
  const [modoAuditoria, setModoAuditoria] = useState<boolean>(false);
  const [orientacao, setOrientacao] = useState<'landscape' | 'portrait'>('landscape');

  // Filtragem
  const bensFiltrados = useMemo(() => {
    return bens.filter((bem) => {
      if (categoriaFiltro !== 'todos' && bem.categoria_id !== categoriaFiltro) return false;
      if (localFiltro !== 'todos' && bem.local_id !== localFiltro) return false;
      if (statusFiltro !== 'todos' && bem.status !== statusFiltro) return false;

      if (busca.trim()) {
        const termo = busca.toLowerCase().trim();
        return (
          bem.nome?.toLowerCase().includes(termo) ||
          bem.codigo_patrimonio?.toLowerCase().includes(termo) ||
          bem.marca?.toLowerCase().includes(termo) ||
          bem.modelo?.toLowerCase().includes(termo) ||
          bem.numero_serie?.toLowerCase().includes(termo) ||
          bem.responsavel_nome?.toLowerCase().includes(termo)
        );
      }
      return true;
    });
  }, [bens, categoriaFiltro, localFiltro, statusFiltro, busca]);

  // Totais do Relatório
  const totais = useMemo(() => {
    let totalInvestido = 0;
    let totalVCL = 0;
    let totalDepreciado = 0;

    bensFiltrados.forEach((b) => {
      const calc = calcularDepreciacao(b);
      totalInvestido += calc.valorAquisicao;
      totalVCL += calc.valorContabilLiquido;
      totalDepreciado += calc.depreciacaoAcumulada;
    });

    return { totalInvestido, totalVCL, totalDepreciado, totalItens: bensFiltrados.length };
  }, [bensFiltrados]);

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

  // Exportação CSV
  const handleExportarCSV = () => {
    const cabecalhos = [
      'Código Tombamento',
      'Nome do Bem',
      'Categoria',
      'Subtipo',
      'Marca / Modelo',
      'Número de Série',
      'Local Físico',
      'Responsável',
      'Status',
      'Condição Física',
      'Data Aquisição',
      'Valor Aquisição (R$)',
      'Valor Contábil Líquido (R$)',
      'Depreciação Acumulada (R$)',
    ];

    const linhas = bensFiltrados.map((b) => {
      const calc = calcularDepreciacao(b);
      return [
        b.codigo_patrimonio,
        `"${(b.nome || '').replace(/"/g, '""')}"`,
        b.categoria?.nome || b.categoria_id,
        b.subtipo || '',
        `"${[b.marca, b.modelo].filter(Boolean).join(' - ').replace(/"/g, '""')}"`,
        b.numero_serie || '',
        `"${(b.local?.nome || b.local_detalhe || '').replace(/"/g, '""')}"`,
        `"${(b.responsavel_nome || '').replace(/"/g, '""')}"`,
        b.status,
        b.condicao_fisica,
        b.data_aquisicao,
        calc.valorAquisicao.toFixed(2),
        calc.valorContabilLiquido.toFixed(2),
        calc.depreciacaoAcumulada.toFixed(2),
      ];
    });

    const csvContent = '\uFEFF' + [cabecalhos.join(';'), ...linhas.map((l) => l.join(';'))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `relatorio_patrimonio_${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // GERAÇÃO DE HTML ISOLADO PARA IMPRESSÃO EM FOLHA A4 (MODO PAISAGEM / RETRATO)
  const gerarHTMLImpressao = () => {
    const dataHoraEmissao = `${new Date().toLocaleDateString('pt-BR')} às ${new Date().toLocaleTimeString('pt-BR')}`;
    const tituloDoc = modoAuditoria 
      ? 'Folha de Conferência & Inventário Físico de Ativos' 
      : 'Relatório Oficial de Ativo Imobilizado & Patrimônio';

    const linhasHtml = bensFiltrados.map((b) => {
      const calc = calcularDepreciacao(b);
      const detalhesSpecs = [b.marca, b.modelo].filter(Boolean).join(' • ');
      const snStr = b.numero_serie ? ` | S/N: ${b.numero_serie}` : '';

      if (modoAuditoria) {
        return `
          <tr>
            <td class="tombamento">${b.codigo_patrimonio}</td>
            <td class="col-descricao">
              <div class="nome-bem">${b.nome}</div>
              ${detalhesSpecs || snStr ? `<div class="specs">${detalhesSpecs}${snStr}</div>` : ''}
            </td>
            <td>${b.subtipo || b.categoria?.nome || b.categoria_id}</td>
            <td>${b.local?.nome || b.local_detalhe || '-'}</td>
            <td>${b.responsavel_nome || '-'}</td>
            <td class="text-center font-mono" style="font-size: 11pt;">[ &nbsp; ]</td>
            <td style="font-size: 7.5pt; color: #4b5563;">( ) Ótimo &nbsp; ( ) Bom &nbsp; ( ) Regular &nbsp; ( ) Danif.</td>
            <td></td>
          </tr>
        `;
      } else {
        return `
          <tr>
            <td class="tombamento">${b.codigo_patrimonio}</td>
            <td class="col-descricao">
              <div class="nome-bem">${b.nome}</div>
              ${detalhesSpecs || snStr ? `<div class="specs">${detalhesSpecs}${snStr}</div>` : ''}
            </td>
            <td>${b.subtipo || b.categoria?.nome || b.categoria_id}</td>
            <td>${b.local?.nome || b.local_detalhe || '-'}</td>
            <td>${b.responsavel_nome || '-'}</td>
            <td class="text-center">${formatarData(b.data_aquisicao)}</td>
            <td class="text-right">${formatarMoeda(calc.valorAquisicao)}</td>
            <td class="text-right valor-vcl">${formatarMoeda(calc.valorContabilLiquido)}</td>
            <td class="text-center" style="text-transform: capitalize;">${b.status.replace('_', ' ')}</td>
          </tr>
        `;
      }
    }).join('');

    return `
      <!DOCTYPE html>
      <html lang="pt-BR">
      <head>
        <meta charset="utf-8" />
        <title>${tituloDoc} - ${nomeEmpresa}</title>
        <style>
          @page {
            size: A4 ${orientacao};
            margin: ${orientacao === 'landscape' ? '8mm 10mm 10mm 10mm' : '12mm 10mm 15mm 10mm'};
          }
          * {
            box-sizing: border-box;
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
          }
          body {
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Arial, sans-serif;
            font-size: ${orientacao === 'landscape' ? '8pt' : '7.5pt'};
            line-height: 1.25;
            color: #111827;
            background: #ffffff;
            margin: 0;
            padding: 0;
          }
          .header-doc {
            border-bottom: 2px solid #111827;
            padding-bottom: 6px;
            margin-bottom: 10px;
            display: flex;
            justify-content: space-between;
            align-items: flex-end;
          }
          .empresa-tag {
            font-size: 8pt;
            font-weight: 900;
            letter-spacing: 1.5px;
            text-transform: uppercase;
            color: #059669;
          }
          .doc-titulo {
            font-size: ${orientacao === 'landscape' ? '14pt' : '12pt'};
            font-weight: 800;
            color: #111827;
            margin: 2px 0 3px 0;
          }
          .doc-meta {
            font-size: 7.5pt;
            color: #4b5563;
          }
          .totais-doc {
            text-align: right;
            font-size: 8pt;
            line-height: 1.35;
          }
          .totais-doc div {
            color: #4b5563;
          }
          .totais-doc strong {
            color: #111827;
          }
          table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 16px;
          }
          thead {
            display: table-header-group;
          }
          th {
            background-color: #f3f4f6;
            color: #1f2937;
            font-size: 7.5pt;
            font-weight: 700;
            text-transform: uppercase;
            padding: 5px 6px;
            border: 1px solid #d1d5db;
            text-align: left;
          }
          th.text-right, td.text-right {
            text-align: right;
          }
          th.text-center, td.text-center {
            text-align: center;
          }
          tr {
            page-break-inside: avoid;
          }
          tr:nth-child(even) {
            background-color: #f9fafb;
          }
          td {
            padding: 5px 6px;
            border: 1px solid #e5e7eb;
            font-size: 8pt;
            vertical-align: middle;
          }
          .tombamento {
            font-family: "Courier New", Courier, monospace;
            font-weight: 700;
            color: #065f46;
            white-space: nowrap;
          }
          .col-descricao {
            width: auto;
            min-width: ${orientacao === 'landscape' ? '280px' : '180px'};
          }
          .nome-bem {
            font-weight: 700;
            color: #111827;
            font-size: 8.5pt;
          }
          .specs {
            font-size: 7pt;
            color: #4b5563;
            margin-top: 1px;
          }
          .valor-vcl {
            font-weight: 700;
            color: #111827;
          }
          .assinaturas {
            page-break-inside: avoid;
            margin-top: 24px;
            padding-top: 12px;
            display: flex;
            justify-content: space-around;
            text-align: center;
            font-size: 8pt;
          }
          .linha-assinatura {
            width: 250px;
            border-top: 1px solid #111827;
            margin: 36px auto 4px auto;
          }
          .cargo-assinatura {
            font-size: 7pt;
            color: #6b7280;
          }
        </style>
      </head>
      <body>
        <div class="header-doc">
          <div>
            <div class="empresa-tag">${nomeEmpresa}</div>
            <div class="doc-titulo">${tituloDoc}</div>
            <div class="doc-meta">Emitido em: ${dataHoraEmissao} • Orientação: ${orientacao === 'landscape' ? 'Paisagem (Horizontal)' : 'Retrato (Vertical)'} • Norma Contábil CPC 27 / RFB</div>
          </div>
          <div class="totais-doc">
            <div>Total de Itens: <strong>${totais.totalItens}</strong></div>
            ${!modoAuditoria ? `
              <div>Total Imobilizado: <strong>${formatarMoeda(totais.totalInvestido)}</strong></div>
              <div>Valor Líquido (VCL): <strong>${formatarMoeda(totais.totalVCL)}</strong></div>
            ` : ''}
          </div>
        </div>

        <table>
          <thead>
            <tr>
              <th style="width: 95px;">Tombamento</th>
              <th>Descrição do Ativo & Especificações</th>
              <th style="width: 110px;">Categoria</th>
              <th style="width: 130px;">Local Físico</th>
              <th style="width: 130px;">Responsável</th>
              ${!modoAuditoria ? `
                <th class="text-center" style="width: 80px;">Aquisição</th>
                <th class="text-right" style="width: 100px;">Valor Inicial</th>
                <th class="text-right" style="width: 105px;">VCL Atual</th>
                <th class="text-center" style="width: 80px;">Status</th>
              ` : `
                <th class="text-center" style="width: 75px;">Confere</th>
                <th style="width: 150px;">Estado Físico</th>
                <th style="width: 100px;">Rubrica</th>
              `}
            </tr>
          </thead>
          <tbody>
            ${linhasHtml.length > 0 ? linhasHtml : '<tr><td colspan="9" style="text-align:center; padding: 20px;">Nenhum bem patrimonial localizado.</td></tr>'}
          </tbody>
        </table>

        <div class="assinaturas">
          <div>
            <div class="linha-assinatura"></div>
            <strong>Responsável pelo Patrimônio</strong>
            <div class="cargo-assinatura">Assinatura & Data</div>
          </div>
          <div>
            <div class="linha-assinatura"></div>
            <strong>Diretoria / Gestão Geral</strong>
            <div class="cargo-assinatura">Aprovação & Auditoria</div>
          </div>
        </div>
      </body>
      </html>
    `;
  };

  // IMPRESSÃO EM IFRAME ISOLADO
  const handleImprimir = () => {
    const iframe = document.createElement('iframe');
    iframe.style.position = 'fixed';
    iframe.style.right = '0';
    iframe.style.bottom = '0';
    iframe.style.width = '0';
    iframe.style.height = '0';
    iframe.style.border = '0';
    iframe.setAttribute('aria-hidden', 'true');
    document.body.appendChild(iframe);

    const doc = iframe.contentWindow?.document;
    if (!doc) {
      window.print();
      return;
    }

    doc.open();
    doc.write(gerarHTMLImpressao());
    doc.close();

    setTimeout(() => {
      try {
        iframe.contentWindow?.focus();
        iframe.contentWindow?.print();
      } catch (e) {
        console.error('Erro ao acionar impressão:', e);
        window.print();
      } finally {
        setTimeout(() => {
          if (document.body.contains(iframe)) {
            document.body.removeChild(iframe);
          }
        }, 1500);
      }
    }, 350);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 overflow-hidden">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/80 backdrop-blur-sm"
          />

          {/* Modal Container amplo para visualização em modo Paisagem */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="relative w-full max-w-7xl h-[92vh] bg-[#0b1220] border border-slate-700 rounded-3xl shadow-2xl z-10 flex flex-col text-slate-100 overflow-hidden"
          >
            {/* CABEÇALHO DO MODAL */}
            <div className="p-5 border-b border-slate-800 bg-slate-900/90 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-[var(--color-brand-primary,#3BAA51)]/10 text-[var(--color-brand-primary,#3BAA51)] border border-[var(--color-brand-primary,#3BAA51)]/20">
                  <FileText className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white">
                    Relatório Patrimonial & Conferência de Ativos
                  </h3>
                  <p className="text-xs text-slate-400">
                    Visualização panorâmica em Modo Paisagem (A4 Horizontal) para descrições completas
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleExportarCSV}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 transition-all cursor-pointer"
                >
                  <FileSpreadsheet className="w-4 h-4 text-[var(--color-brand-primary,#3BAA51)]" />
                  <span>Baixar CSV</span>
                </button>

                <button
                  type="button"
                  onClick={handleImprimir}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[var(--color-brand-primary,#3BAA51)] hover:brightness-110 text-[var(--color-brand-contrast,#ffffff)] text-xs font-bold shadow-lg shadow-[var(--color-brand-primary,#3BAA51)]/40 transition-all cursor-pointer"
                >
                  <Printer className="w-4 h-4" />
                  <span>{orientacao === 'landscape' ? 'Imprimir em Paisagem' : 'Imprimir em Retrato'}</span>
                </button>

                <button
                  onClick={onClose}
                  className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors ml-1"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* BARRA DE FILTROS & ORIENTAÇÃO */}
            <div className="p-4 border-b border-slate-800 bg-slate-900/50 flex flex-wrap items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-2 flex-1 min-w-[200px]">
                <Search className="w-4 h-4 text-slate-400" />
                <input
                  type="text"
                  value={busca}
                  onChange={(e) => setBusca(e.target.value)}
                  placeholder="Filtrar por nome, código, marca, série..."
                  className="w-full px-3 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-xs text-white placeholder-slate-400 focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {/* Seletor de Orientação com cores forçadas contra conflitos do browser */}
                <div className="flex items-center gap-1.5 bg-slate-800 px-2.5 py-1.5 rounded-lg border border-slate-700 text-slate-300">
                  <LayoutTemplate className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  <select
                    value={orientacao}
                    onChange={(e) => setOrientacao(e.target.value as 'landscape' | 'portrait')}
                    className="bg-slate-800 text-xs text-slate-100 font-medium focus:outline-none cursor-pointer"
                    style={{ backgroundColor: '#1e293b', color: '#f1f5f9' }}
                  >
                    <option value="landscape" style={{ backgroundColor: '#0f172a', color: '#f1f5f9' }}>
                      Paisagem (Horizontal A4)
                    </option>
                    <option value="portrait" style={{ backgroundColor: '#0f172a', color: '#f1f5f9' }}>
                      Retrato (Vertical A4)
                    </option>
                  </select>
                </div>

                <select
                  value={categoriaFiltro}
                  onChange={(e) => setCategoriaFiltro(e.target.value)}
                  className="px-2.5 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-xs text-slate-100 focus:outline-none focus:border-emerald-500 cursor-pointer"
                  style={{ backgroundColor: '#1e293b', color: '#f1f5f9' }}
                >
                  <option value="todos" style={{ backgroundColor: '#0f172a', color: '#f1f5f9' }}>
                    Todas Categorias
                  </option>
                  {categorias.map((c) => (
                    <option key={c.id} value={c.id} style={{ backgroundColor: '#0f172a', color: '#f1f5f9' }}>
                      {c.nome}
                    </option>
                  ))}
                </select>

                <select
                  value={localFiltro}
                  onChange={(e) => setLocalFiltro(e.target.value)}
                  className="px-2.5 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-xs text-slate-100 focus:outline-none focus:border-emerald-500 cursor-pointer"
                  style={{ backgroundColor: '#1e293b', color: '#f1f5f9' }}
                >
                  <option value="todos" style={{ backgroundColor: '#0f172a', color: '#f1f5f9' }}>
                    Todos os Locais
                  </option>
                  {locais.map((l) => (
                    <option key={l.id} value={l.id} style={{ backgroundColor: '#0f172a', color: '#f1f5f9' }}>
                      {l.nome}
                    </option>
                  ))}
                </select>

                <select
                  value={statusFiltro}
                  onChange={(e) => setStatusFiltro(e.target.value)}
                  className="px-2.5 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-xs text-slate-100 focus:outline-none focus:border-emerald-500 cursor-pointer"
                  style={{ backgroundColor: '#1e293b', color: '#f1f5f9' }}
                >
                  <option value="todos" style={{ backgroundColor: '#0f172a', color: '#f1f5f9' }}>Todos Status</option>
                  <option value="ativo" style={{ backgroundColor: '#0f172a', color: '#f1f5f9' }}>Ativo</option>
                  <option value="em_manutencao" style={{ backgroundColor: '#0f172a', color: '#f1f5f9' }}>Em Manutenção</option>
                  <option value="cedido" style={{ backgroundColor: '#0f172a', color: '#f1f5f9' }}>Cedido</option>
                  <option value="ocioso" style={{ backgroundColor: '#0f172a', color: '#f1f5f9' }}>Ocioso</option>
                  <option value="baixado" style={{ backgroundColor: '#0f172a', color: '#f1f5f9' }}>Baixado</option>
                </select>

                <label className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800/80 border border-slate-700 cursor-pointer select-none text-slate-300">
                  <input
                    type="checkbox"
                    checked={modoAuditoria}
                    onChange={(e) => setModoAuditoria(e.target.checked)}
                    className="rounded text-emerald-500 focus:ring-0"
                  />
                  <span>Modo Auditoria Física</span>
                </label>
              </div>
            </div>

            {/* PRÉVIA EM TELA AMPLA */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              <div className="border-b-2 border-slate-700 pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <div className="text-[11px] font-black uppercase tracking-widest text-emerald-400">
                    {nomeEmpresa}
                  </div>
                  <h1 className="text-xl font-black text-white mt-0.5">
                    {modoAuditoria
                      ? 'Folha de Conferência & Inventário Físico de Ativos'
                      : 'Relatório Geral de Ativo Imobilizado & Patrimônio'}
                  </h1>
                  <p className="text-xs text-slate-400 mt-1">
                    Emitido em: {new Date().toLocaleDateString('pt-BR')} às{' '}
                    {new Date().toLocaleTimeString('pt-BR')} • Orientação: {orientacao === 'landscape' ? 'Paisagem (297x210mm)' : 'Retrato (210x297mm)'} • Norma Contábil CPC 27 / RFB
                  </p>
                </div>

                <div className="text-right text-xs space-y-1">
                  <div className="text-slate-400">
                    Total de Itens: <strong className="text-white">{totais.totalItens}</strong>
                  </div>
                  {!modoAuditoria && (
                    <>
                      <div className="text-slate-400">
                        Total Imobilizado: <strong className="text-[var(--color-brand-primary,#3BAA51)]">{formatarMoeda(totais.totalInvestido)}</strong>
                      </div>
                      <div className="text-slate-400">
                        Valor Líquido (VCL): <strong className="text-[var(--color-cosmic-light,#3BBDD9)]">{formatarMoeda(totais.totalVCL)}</strong>
                      </div>
                    </>
                  )}
                </div>
              </div>

              {/* TABELA DE PRÉVIA */}
              <div className="overflow-x-auto rounded-xl border border-slate-800">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-900/80 text-slate-300 uppercase font-bold text-[10px]">
                    <tr>
                      <th className="p-3 border-b border-slate-800 whitespace-nowrap">Tombamento</th>
                      <th className="p-3 border-b border-slate-800 min-w-[280px]">Descrição do Ativo & Especificações</th>
                      <th className="p-3 border-b border-slate-800 whitespace-nowrap">Categoria</th>
                      <th className="p-3 border-b border-slate-800 whitespace-nowrap">Local Alocado</th>
                      <th className="p-3 border-b border-slate-800 whitespace-nowrap">Responsável</th>
                      {!modoAuditoria ? (
                        <>
                          <th className="p-3 border-b border-slate-800 text-center whitespace-nowrap">Aquisição</th>
                          <th className="p-3 border-b border-slate-800 text-right whitespace-nowrap">Valor Inicial</th>
                          <th className="p-3 border-b border-slate-800 text-right whitespace-nowrap">VCL Atual</th>
                          <th className="p-3 border-b border-slate-800 text-center whitespace-nowrap">Status</th>
                        </>
                      ) : (
                        <>
                          <th className="p-3 border-b border-slate-800 text-center w-20 whitespace-nowrap">Confere [ ]</th>
                          <th className="p-3 border-b border-slate-800 whitespace-nowrap">Estado Encontrado</th>
                          <th className="p-3 border-b border-slate-800 whitespace-nowrap">Rubrica Auditor</th>
                        </>
                      )}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60 bg-slate-900/30">
                    {bensFiltrados.length === 0 ? (
                      <tr>
                        <td colSpan={9} className="p-8 text-center text-slate-500">
                          Nenhum bem patrimonial localizado para os filtros informados.
                        </td>
                      </tr>
                    ) : (
                      bensFiltrados.map((b) => {
                        const calc = calcularDepreciacao(b);
                        return (
                          <tr key={b.id} className="hover:bg-slate-900/50 transition-colors">
                            <td className="p-3 font-mono font-bold text-[var(--color-brand-primary,#3BAA51)] whitespace-nowrap">
                              {b.codigo_patrimonio}
                            </td>
                            <td className="p-3 font-medium text-white">
                              <div className="font-bold text-sm text-slate-100">{b.nome}</div>
                              {(b.marca || b.modelo || b.numero_serie) && (
                                <div className="text-xs text-slate-400 mt-0.5">
                                  {[b.marca, b.modelo].filter(Boolean).join(' • ')}
                                  {b.numero_serie && ` | S/N: ${b.numero_serie}`}
                                </div>
                              )}
                            </td>
                            <td className="p-3 text-slate-300 capitalize whitespace-nowrap">
                              {b.subtipo || b.categoria?.nome || b.categoria_id}
                            </td>
                            <td className="p-3 text-slate-300 whitespace-nowrap">
                              {b.local?.nome || b.local_detalhe || '-'}
                            </td>
                            <td className="p-3 text-slate-300 whitespace-nowrap">
                              {b.responsavel_nome || '-'}
                            </td>
                            {!modoAuditoria ? (
                              <>
                                <td className="p-3 text-center text-slate-300 whitespace-nowrap">
                                  {formatarData(b.data_aquisicao)}
                                </td>
                                <td className="p-3 text-right text-slate-300 whitespace-nowrap">
                                  {formatarMoeda(calc.valorAquisicao)}
                                </td>
                                <td className="p-3 text-right font-bold text-[var(--color-brand-primary,#3BAA51)] whitespace-nowrap">
                                  {formatarMoeda(calc.valorContabilLiquido)}
                                </td>
                                <td className="p-3 text-center capitalize text-slate-300 whitespace-nowrap">
                                  {b.status.replace('_', ' ')}
                                </td>
                              </>
                            ) : (
                              <>
                                <td className="p-3 text-center text-slate-400 font-mono">
                                  [ &nbsp; ]
                                </td>
                                <td className="p-3 text-slate-400 text-xs">
                                  ( ) Ótimo ( ) Bom ( ) Danif.
                                </td>
                                <td className="p-3 text-center border-b border-dashed border-slate-700">
                                  &nbsp;
                                </td>
                              </>
                            )}
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>

              {/* ASSINATURAS NO RODAPÉ */}
              <div className="pt-8 border-t border-slate-800 grid grid-cols-2 gap-8 text-center text-xs">
                <div>
                  <div className="w-64 mx-auto border-b border-slate-600 mb-1" />
                  <span className="font-bold text-slate-300 block">
                    Responsável pelo Controle Patrimonial
                  </span>
                  <span className="text-[10px] text-slate-500">
                    Assinatura & Data
                  </span>
                </div>

                <div>
                  <div className="w-64 mx-auto border-b border-slate-600 mb-1" />
                  <span className="font-bold text-slate-300 block">
                    Gestão Geral / Diretoria
                  </span>
                  <span className="text-[10px] text-slate-500">
                    Aprovação Contábil
                  </span>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
