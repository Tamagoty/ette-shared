// src/patrimonio/components/PatrimonioEtiquetasLoteModal.tsx
import React, { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  Printer,
  QrCode,
  Search,
  CheckSquare,
  Square,
  Scissors,
  Grid,
  Copy,
  AlertCircle,
} from 'lucide-react';
import type {
  PatrimonioBem,
  PatrimonioLocal,
  PatrimonioCategoria,
} from '../types/index.js';

export type LayoutGradeA4 = '2x4' | '2x5' | '3x7';

interface ConfigGrade {
  id: LayoutGradeA4;
  label: string;
  descricao: string;
  colunas: number;
  linhas: number;
  porPagina: number;
  qrPx: number;
  alturaMm: number;
  compacto: boolean;
}

const GRADES_A4: Record<LayoutGradeA4, ConfigGrade> = {
  '2x5': {
    id: '2x5',
    label: '2 × 5 (10/pág)',
    descricao: 'Padrão patrimônio (92 × 52 mm)',
    colunas: 2,
    linhas: 5,
    porPagina: 10,
    qrPx: 76,
    alturaMm: 52,
    compacto: false,
  },
  '2x4': {
    id: '2x4',
    label: '2 × 4 (8/pág)',
    descricao: 'Grande para máquinas e veículos (92 × 65 mm)',
    colunas: 2,
    linhas: 4,
    porPagina: 8,
    qrPx: 92,
    alturaMm: 65,
    compacto: false,
  },
  '3x7': {
    id: '3x7',
    label: '3 × 7 (21/pág)',
    descricao: 'Compacto / folha adesiva A4 (61 × 37 mm)',
    colunas: 3,
    linhas: 7,
    porPagina: 21,
    qrPx: 54,
    alturaMm: 37,
    compacto: true,
  },
};

export interface PatrimonioEtiquetasLoteModalProps {
  isOpen: boolean;
  onClose: () => void;
  bens: PatrimonioBem[];
  bensIniciaisSelecionados?: string[];
  locais?: PatrimonioLocal[];
  categorias?: PatrimonioCategoria[];
  nomeEmpresa?: string;
  baseUrlQrCode?: string;
}

function escapeHtml(text?: string | null): string {
  if (!text) return '';
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export const PatrimonioEtiquetasLoteModal: React.FC<PatrimonioEtiquetasLoteModalProps> = ({
  isOpen,
  onClose,
  bens,
  bensIniciaisSelecionados,
  locais = [],
  categorias = [],
  nomeEmpresa = 'Ettê Ecossistema',
  baseUrlQrCode = 'https://ette.app/patrimonio/',
}) => {
  const [busca, setBusca] = useState('');
  const [categoriaFiltro, setCategoriaFiltro] = useState<string>('todos');
  const [localFiltro, setLocalFiltro] = useState<string>('todos');
  const [apenasAtivos, setApenasAtivos] = useState<boolean>(true);
  const [selecionadosIds, setSelecionadosIds] = useState<string[]>([]);

  // Opções de impressão A4
  const [layout, setLayout] = useState<LayoutGradeA4>('2x5');
  const [copiasPorBem, setCopiasPorBem] = useState<number>(1);
  const [mostrarCorte, setMostrarCorte] = useState<boolean>(true);
  const [mostrarSerie, setMostrarSerie] = useState<boolean>(true);
  const [mostrarLocal, setMostrarLocal] = useState<boolean>(true);
  const [imprimindo, setImprimindo] = useState<boolean>(false);

  // Inicializa seleção ao abrir o modal
  useEffect(() => {
    if (!isOpen) return;
    if (bensIniciaisSelecionados && bensIniciaisSelecionados.length > 0) {
      setSelecionadosIds(bensIniciaisSelecionados);
    } else {
      setSelecionadosIds(
        bens
          .filter((b) => b.status !== 'baixado' && b.status !== 'sucata')
          .map((b) => b.id)
      );
    }
  }, [isOpen, bens, bensIniciaisSelecionados]);

  const bensFiltrados = useMemo(() => {
    return bens.filter((bem) => {
      if (apenasAtivos && (bem.status === 'baixado' || bem.status === 'sucata')) {
        return false;
      }
      if (categoriaFiltro !== 'todos' && bem.categoria_id !== categoriaFiltro) {
        return false;
      }
      if (localFiltro !== 'todos' && bem.local_id !== localFiltro) {
        return false;
      }
      if (busca.trim()) {
        const termo = busca.toLowerCase().trim();
        return (
          bem.nome?.toLowerCase().includes(termo) ||
          bem.codigo_patrimonio?.toLowerCase().includes(termo) ||
          bem.marca?.toLowerCase().includes(termo) ||
          bem.modelo?.toLowerCase().includes(termo) ||
          bem.numero_serie?.toLowerCase().includes(termo)
        );
      }
      return true;
    });
  }, [bens, apenasAtivos, categoriaFiltro, localFiltro, busca]);

  // Lista final expandida com cópias
  const plaquetasParaImprimir = useMemo(() => {
    const setIds = new Set(selecionadosIds);
    const selecionados = bens.filter((b) => setIds.has(b.id));
    const expandido: PatrimonioBem[] = [];
    for (const bem of selecionados) {
      for (let i = 0; i < copiasPorBem; i++) {
        expandido.push(bem);
      }
    }
    return expandido;
  }, [bens, selecionadosIds, copiasPorBem]);

  const grade = GRADES_A4[layout];

  const paginasA4 = useMemo(() => {
    const chunks: PatrimonioBem[][] = [];
    for (let i = 0; i < plaquetasParaImprimir.length; i += grade.porPagina) {
      chunks.push(plaquetasParaImprimir.slice(i, i + grade.porPagina));
    }
    return chunks;
  }, [plaquetasParaImprimir, grade.porPagina]);

  const getQrUrl = (bem: PatrimonioBem) => {
    const base = baseUrlQrCode.endsWith('/') ? baseUrlQrCode : `${baseUrlQrCode}/`;
    const qrData = bem.qrcode_conteudo || `${base}${bem.codigo_patrimonio}`;
    return `https://api.qrserver.com/v1/create-qr-code/?size=220x220&margin=2&data=${encodeURIComponent(qrData)}`;
  };

  const toggleBem = (id: string) => {
    setSelecionadosIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const selecionarTodosFiltrados = () => {
    const filtradosIds = bensFiltrados.map((b) => b.id);
    setSelecionadosIds((prev) => Array.from(new Set([...prev, ...filtradosIds])));
  };

  const desmarcarTodosFiltrados = () => {
    const setFiltrados = new Set(bensFiltrados.map((b) => b.id));
    setSelecionadosIds((prev) => prev.filter((id) => !setFiltrados.has(id)));
  };

  const limparSelecao = () => setSelecionadosIds([]);

  const handleImprimirA4 = () => {
    if (plaquetasParaImprimir.length === 0) return;

    setImprimindo(true);
    const printWin = window.open('', '_blank', 'width=1024,height=768');
    if (!printWin) {
      setImprimindo(false);
      alert('Permita pop-ups no navegador para abrir a folha A4 de impressão.');
      return;
    }

    const paginasHtml = paginasA4
      .map((itensPagina, pageIdx) => {
        const cardsHtml = itensPagina
          .map((bem) => {
            const qrUrl = getQrUrl(bem);
            const localNome = bem.local?.nome || bem.local_detalhe || '';
            return `
              <div class="plaqueta ${mostrarCorte ? 'com-corte' : ''} ${grade.compacto ? 'compacto' : ''}">
                <div class="plaqueta-inner">
                  <div class="plaqueta-header">
                    <span class="empresa">${escapeHtml(nomeEmpresa)}</span>
                    <span class="tag-pat">PATRIMÔNIO</span>
                  </div>
                  <div class="plaqueta-body">
                    <div class="qr-box">
                      <img src="${qrUrl}" alt="QR ${escapeHtml(bem.codigo_patrimonio)}" />
                    </div>
                    <div class="info-box">
                      <div class="lbl-tomb">TOMBAMENTO Nº</div>
                      <div class="codigo">${escapeHtml(bem.codigo_patrimonio)}</div>
                      <div class="nome">${escapeHtml(bem.nome)}</div>
                      ${mostrarLocal && localNome ? `<div class="meta">Local: ${escapeHtml(localNome)}</div>` : ''}
                      ${mostrarSerie && bem.numero_serie ? `<div class="meta mono">S/N: ${escapeHtml(bem.numero_serie)}</div>` : ''}
                    </div>
                  </div>
                  <div class="plaqueta-footer">
                    <span>Não remover esta identificação</span>
                    <span>CPC 27</span>
                  </div>
                </div>
              </div>
            `;
          })
          .join('');

        return `
          <section class="folha-a4 ${pageIdx < paginasA4.length - 1 ? 'page-break' : ''}">
            <div class="grid-a4">
              ${cardsHtml}
            </div>
          </section>
        `;
      })
      .join('');

    const html = `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8" />
  <title>Plaquetas Patrimoniais A4 - ${escapeHtml(nomeEmpresa)}</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    @page {
      size: A4 portrait;
      margin: 8mm;
    }
    body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
      background: #e2e8f0;
      color: #0f172a;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }
    .toolbar-screen {
      position: sticky;
      top: 0;
      z-index: 100;
      background: #0f172a;
      color: #fff;
      padding: 10px 20px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      font-size: 13px;
      box-shadow: 0 2px 8px rgba(0,0,0,.25);
    }
    .toolbar-screen button {
      background: #10b981;
      color: #fff;
      border: none;
      padding: 8px 16px;
      border-radius: 8px;
      font-weight: 700;
      cursor: pointer;
      font-size: 13px;
    }
    .toolbar-screen button:hover { background: #059669; }
    .folha-a4 {
      width: 194mm;
      min-height: 281mm;
      margin: 12px auto;
      background: #ffffff;
      padding: 2mm;
      box-shadow: 0 4px 20px rgba(0,0,0,.12);
    }
    .grid-a4 {
      display: grid;
      grid-template-columns: repeat(${grade.colunas}, 1fr);
      gap: 3mm;
      align-content: start;
    }
    .plaqueta {
      height: ${grade.alturaMm}mm;
      padding: ${mostrarCorte ? '1.5mm' : '0'};
      break-inside: avoid;
      page-break-inside: avoid;
    }
    .plaqueta.com-corte {
      border: 0.3mm dashed #94a3b8;
      border-radius: 2mm;
    }
    .plaqueta-inner {
      width: 100%;
      height: 100%;
      border: 0.5mm solid #0f172a;
      border-radius: 2.5mm;
      padding: ${grade.compacto ? '1.8mm 2.2mm' : '2.5mm 3mm'};
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      background: #fff;
      overflow: hidden;
    }
    .plaqueta-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      border-bottom: 0.45mm solid #0f172a;
      padding-bottom: 1mm;
      gap: 2mm;
    }
    .empresa {
      font-size: ${grade.compacto ? '6.5pt' : '7.5pt'};
      font-weight: 900;
      text-transform: uppercase;
      letter-spacing: 0.04em;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .tag-pat {
      font-size: ${grade.compacto ? '5.5pt' : '6.5pt'};
      font-weight: 700;
      color: #475569;
      flex-shrink: 0;
    }
    .plaqueta-body {
      display: flex;
      align-items: center;
      gap: ${grade.compacto ? '2mm' : '3mm'};
      flex: 1;
      min-height: 0;
      padding: 1mm 0;
    }
    .qr-box {
      border: 0.3mm solid #cbd5e1;
      border-radius: 1.5mm;
      padding: 0.8mm;
      background: #fff;
      flex-shrink: 0;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    .qr-box img {
      width: ${grade.compacto ? '15mm' : layout === '2x4' ? '26mm' : '21mm'};
      height: ${grade.compacto ? '15mm' : layout === '2x4' ? '26mm' : '21mm'};
      display: block;
      object-fit: contain;
    }
    .info-box {
      flex: 1;
      min-width: 0;
      display: flex;
      flex-direction: column;
      justify-content: center;
    }
    .lbl-tomb {
      font-size: ${grade.compacto ? '5pt' : '6pt'};
      font-weight: 700;
      color: #64748b;
      text-transform: uppercase;
    }
    .codigo {
      font-family: "Consolas", "Courier New", monospace;
      font-size: ${grade.compacto ? '8.5pt' : layout === '2x4' ? '12pt' : '10.5pt'};
      font-weight: 900;
      color: #0f172a;
      line-height: 1.15;
      word-break: break-all;
    }
    .nome {
      font-size: ${grade.compacto ? '6.2pt' : '7.8pt'};
      font-weight: 700;
      color: #1e293b;
      margin-top: 0.8mm;
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
      line-height: 1.2;
    }
    .meta {
      font-size: ${grade.compacto ? '5.2pt' : '6.2pt'};
      color: #475569;
      margin-top: 0.5mm;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .meta.mono {
      font-family: "Consolas", "Courier New", monospace;
    }
    .plaqueta-footer {
      border-top: 0.3mm dashed #cbd5e1;
      padding-top: 0.8mm;
      display: flex;
      justify-content: space-between;
      font-size: ${grade.compacto ? '4.8pt' : '5.8pt'};
      font-weight: 700;
      color: #64748b;
      text-transform: uppercase;
      letter-spacing: 0.03em;
    }
    .page-break {
      page-break-after: always;
      break-after: page;
    }
    @media print {
      body { background: #fff; }
      .toolbar-screen { display: none !important; }
      .folha-a4 {
        width: auto;
        min-height: auto;
        margin: 0;
        padding: 0;
        box-shadow: none;
      }
    }
  </style>
</head>
<body>
  <div class="toolbar-screen">
    <div>
      <strong>${escapeHtml(nomeEmpresa)}</strong> — ${plaquetasParaImprimir.length} plaqueta(s) em ${paginasA4.length} folha(s) A4 (Grade ${grade.label})
    </div>
    <button onclick="window.print()">Imprimir / Salvar PDF</button>
  </div>
  ${paginasHtml}
  <script>
    (function() {
      var imgs = Array.prototype.slice.call(document.images || []);
      var pendentes = imgs.length;
      function tentarImprimir() {
        setTimeout(function() { window.print(); }, 250);
      }
      if (pendentes === 0) {
        tentarImprimir();
        return;
      }
      var concluido = false;
      function onDone() {
        pendentes--;
        if (pendentes <= 0 && !concluido) {
          concluido = true;
          tentarImprimir();
        }
      }
      imgs.forEach(function(img) {
        if (img.complete) {
          onDone();
        } else {
          img.addEventListener('load', onDone);
          img.addEventListener('error', onDone);
        }
      });
      setTimeout(function() {
        if (!concluido) {
          concluido = true;
          tentarImprimir();
        }
      }, 4000);
    })();
  </script>
</body>
</html>`;

    printWin.document.open();
    printWin.document.write(html);
    printWin.document.close();
    setImprimindo(false);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/80 backdrop-blur-sm"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            className="relative w-full max-w-6xl max-h-[92vh] bg-[#0b1220] border border-slate-700/80 rounded-3xl shadow-2xl z-10 flex flex-col overflow-hidden text-slate-100"
          >
            {/* CABEÇALHO */}
            <div className="px-6 py-4 border-b border-slate-800 bg-slate-900/80 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
                  <QrCode className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-white">
                    Exportar Plaquetas em Lote (Folha A4)
                  </h2>
                  <p className="text-xs text-slate-400">
                    Selecione os bens patrimoniais e configure a grade para impressão ou PDF em papel A4
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* CORPO EM DUAS COLUNAS */}
            <div className="flex-1 overflow-hidden grid grid-cols-1 lg:grid-cols-12">
              {/* COLUNA ESQUERDA: SELEÇÃO DE BENS */}
              <div className="lg:col-span-5 border-b lg:border-b-0 lg:border-r border-slate-800 flex flex-col max-h-[42vh] lg:max-h-none overflow-hidden">
                <div className="p-4 space-y-3 border-b border-slate-800/80 bg-slate-900/40">
                  {/* Busca */}
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input
                      type="text"
                      value={busca}
                      onChange={(e) => setBusca(e.target.value)}
                      placeholder="Filtrar por código, nome, série..."
                      className="w-full pl-9 pr-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500"
                    />
                  </div>

                  {/* Filtros */}
                  <div className="grid grid-cols-2 gap-2">
                    <select
                      value={categoriaFiltro}
                      onChange={(e) => setCategoriaFiltro(e.target.value)}
                      className="px-2.5 py-1.5 bg-slate-900 border border-slate-700 rounded-lg text-xs text-slate-200 focus:outline-none focus:border-emerald-500"
                    >
                      <option value="todos">Todas Categorias</option>
                      {categorias.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.nome}
                        </option>
                      ))}
                    </select>

                    <select
                      value={localFiltro}
                      onChange={(e) => setLocalFiltro(e.target.value)}
                      className="px-2.5 py-1.5 bg-slate-900 border border-slate-700 rounded-lg text-xs text-slate-200 focus:outline-none focus:border-emerald-500"
                    >
                      <option value="todos">Todos os Locais</option>
                      {locais.map((l) => (
                        <option key={l.id} value={l.id}>
                          {l.nome}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Ações rápidas de seleção */}
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                    <label className="inline-flex items-center gap-1.5 text-slate-300 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={apenasAtivos}
                        onChange={(e) => setApenasAtivos(e.target.checked)}
                        className="rounded border-slate-600 bg-slate-800 text-emerald-500"
                      />
                      <span>Ocultar baixados/sucata</span>
                    </label>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={selecionarTodosFiltrados}
                        className="text-emerald-400 hover:text-emerald-300 font-semibold cursor-pointer"
                      >
                        Marcar filtrados
                      </button>
                      <span className="text-slate-600">•</span>
                      <button
                        type="button"
                        onClick={desmarcarTodosFiltrados}
                        className="text-slate-400 hover:text-slate-200 font-semibold cursor-pointer"
                      >
                        Desmarcar
                      </button>
                      {selecionadosIds.length > 0 && (
                        <>
                          <span className="text-slate-600">•</span>
                          <button
                            type="button"
                            onClick={limparSelecao}
                            className="text-red-400 hover:text-red-300 font-semibold cursor-pointer"
                          >
                            Limpar
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                {/* Lista de bens para marcar */}
                <div className="flex-1 overflow-y-auto p-3 space-y-1.5">
                  {bensFiltrados.length === 0 ? (
                    <div className="py-10 text-center text-xs text-slate-500">
                      Nenhum bem encontrado com esses filtros.
                    </div>
                  ) : (
                    bensFiltrados.map((bem) => {
                      const marcado = selecionadosIds.includes(bem.id);
                      return (
                        <button
                          key={bem.id}
                          type="button"
                          onClick={() => toggleBem(bem.id)}
                          className={`w-full text-left p-2.5 rounded-xl border transition-all flex items-center gap-3 cursor-pointer ${
                            marcado
                              ? 'bg-emerald-500/10 border-emerald-500/40 text-white'
                              : 'bg-slate-900/50 border-slate-800/80 text-slate-300 hover:border-slate-700'
                          }`}
                        >
                          {marcado ? (
                            <CheckSquare className="w-4 h-4 text-emerald-400 shrink-0" />
                          ) : (
                            <Square className="w-4 h-4 text-slate-600 shrink-0" />
                          )}
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-2">
                              <span className="font-mono text-[11px] font-bold text-emerald-300">
                                {bem.codigo_patrimonio}
                              </span>
                              {bem.local?.nome && (
                                <span className="text-[10px] text-slate-500 truncate">
                                  • {bem.local.nome}
                                </span>
                              )}
                            </div>
                            <div className="text-xs font-semibold truncate">{bem.nome}</div>
                          </div>
                        </button>
                      );
                    })
                  )}
                </div>
              </div>

              {/* COLUNA DIREITA: CONFIGURAÇÃO + PREVIEW A4 */}
              <div className="lg:col-span-7 flex flex-col overflow-hidden bg-slate-950/60">
                {/* Configurações da Folha A4 */}
                <div className="p-4 border-b border-slate-800 space-y-3 bg-slate-900/50">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                      <Grid className="w-3.5 h-3.5 text-emerald-400" />
                      Layout da Folha A4
                    </span>

                    <div className="flex items-center gap-2 text-xs">
                      <span className="text-slate-400 flex items-center gap-1">
                        <Copy className="w-3.5 h-3.5" /> Cópias/bem:
                      </span>
                      <select
                        value={copiasPorBem}
                        onChange={(e) => setCopiasPorBem(Number(e.target.value))}
                        className="px-2 py-1 bg-slate-900 border border-slate-700 rounded-lg text-xs text-white"
                      >
                        {[1, 2, 3, 4].map((n) => (
                          <option key={n} value={n}>
                            {n}x
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Opções de Grade */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    {(Object.values(GRADES_A4) as ConfigGrade[]).map((g) => {
                      const ativo = layout === g.id;
                      return (
                        <button
                          key={g.id}
                          type="button"
                          onClick={() => setLayout(g.id)}
                          className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                            ativo
                              ? 'bg-emerald-500/15 border-emerald-500/50 text-white'
                              : 'bg-slate-900/70 border-slate-800 text-slate-400 hover:border-slate-700'
                          }`}
                        >
                          <div className="text-xs font-bold">{g.label}</div>
                          <div className="text-[10px] text-slate-400 mt-0.5">{g.descricao}</div>
                        </button>
                      );
                    })}
                  </div>

                  {/* Toggles visuais */}
                  <div className="flex flex-wrap items-center gap-4 text-xs text-slate-300 pt-1">
                    <label className="inline-flex items-center gap-1.5 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={mostrarCorte}
                        onChange={(e) => setMostrarCorte(e.target.checked)}
                        className="rounded border-slate-600 bg-slate-800 text-emerald-500"
                      />
                      <Scissors className="w-3.5 h-3.5 text-slate-400" />
                      <span>Guia de corte</span>
                    </label>

                    <label className="inline-flex items-center gap-1.5 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={mostrarLocal}
                        onChange={(e) => setMostrarLocal(e.target.checked)}
                        className="rounded border-slate-600 bg-slate-800 text-emerald-500"
                      />
                      <span>Exibir Local</span>
                    </label>

                    <label className="inline-flex items-center gap-1.5 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={mostrarSerie}
                        onChange={(e) => setMostrarSerie(e.target.checked)}
                        className="rounded border-slate-600 bg-slate-800 text-emerald-500"
                      />
                      <span>Exibir S/N</span>
                    </label>
                  </div>
                </div>

                {/* Preview da primeira folha A4 */}
                <div className="flex-1 overflow-y-auto p-4">
                  {plaquetasParaImprimir.length === 0 ? (
                    <div className="h-full min-h-[220px] flex flex-col items-center justify-center text-slate-500 text-center p-6">
                      <AlertCircle className="w-10 h-10 text-slate-600 mb-2" />
                      <p className="text-sm font-semibold text-slate-300">
                        Nenhuma plaqueta selecionada
                      </p>
                      <p className="text-xs text-slate-500 mt-1">
                        Marque um ou mais bens na coluna ao lado para montar a folha A4.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <div className="flex items-center justify-between text-[11px] text-slate-400">
                        <span>
                          Pré-visualização — Página 1 de {paginasA4.length}
                        </span>
                        <span>
                          {plaquetasParaImprimir.length} plaqueta(s) no total
                        </span>
                      </div>

                      <div className="bg-white text-slate-900 rounded-xl p-3 shadow-xl border border-slate-300">
                        <div
                          className="grid gap-2"
                          style={{
                            gridTemplateColumns: `repeat(${grade.colunas}, minmax(0, 1fr))`,
                          }}
                        >
                          {paginasA4[0].map((bem, idx) => (
                            <div
                              key={`${bem.id}-${idx}`}
                              className={`p-1 rounded-lg ${
                                mostrarCorte ? 'border border-dashed border-slate-400' : ''
                              }`}
                            >
                              <div className="border-2 border-slate-900 rounded-lg p-2 flex flex-col justify-between bg-white h-full">
                                <div className="flex items-center justify-between border-b border-slate-900 pb-0.5 gap-1">
                                  <span className="text-[8px] font-black uppercase tracking-wider truncate">
                                    {nomeEmpresa}
                                  </span>
                                  <span className="text-[7px] font-bold text-slate-500 shrink-0">
                                    PATRIMÔNIO
                                  </span>
                                </div>

                                <div className="flex items-center gap-2 py-1.5">
                                  <img
                                    src={getQrUrl(bem)}
                                    alt={bem.codigo_patrimonio}
                                    className="border border-slate-300 rounded p-0.5 shrink-0 object-contain"
                                    style={{
                                      width: grade.compacto ? 38 : 52,
                                      height: grade.compacto ? 38 : 52,
                                    }}
                                  />
                                  <div className="min-w-0 flex-1">
                                    <div className="text-[7px] font-bold text-slate-500 uppercase">
                                      TOMBAMENTO Nº
                                    </div>
                                    <div
                                      className={`font-mono font-black text-slate-900 leading-tight break-all ${
                                        grade.compacto ? 'text-[10px]' : 'text-xs'
                                      }`}
                                    >
                                      {bem.codigo_patrimonio}
                                    </div>
                                    <div className="text-[9px] font-bold text-slate-700 line-clamp-2 leading-tight mt-0.5">
                                      {bem.nome}
                                    </div>
                                    {mostrarLocal && (bem.local?.nome || bem.local_detalhe) && (
                                      <div className="text-[7px] text-slate-500 truncate mt-0.5">
                                        {bem.local?.nome || bem.local_detalhe}
                                      </div>
                                    )}
                                    {mostrarSerie && bem.numero_serie && (
                                      <div className="text-[7px] font-mono text-slate-400 truncate">
                                        S/N: {bem.numero_serie}
                                      </div>
                                    )}
                                  </div>
                                </div>

                                <div className="border-t border-dashed border-slate-300 pt-0.5 flex items-center justify-between text-[6.5px] font-bold text-slate-500 uppercase">
                                  <span>Não remover</span>
                                  <span>CPC 27</span>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      {paginasA4.length > 1 && (
                        <p className="text-center text-[11px] text-slate-400">
                          + {paginasA4.length - 1} folha(s) A4 adicional(is) serão geradas automaticamente na impressão.
                        </p>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* RODAPÉ */}
            <div className="px-6 py-4 border-t border-slate-800 bg-slate-900/80 flex flex-wrap items-center justify-between gap-3">
              <div className="text-xs text-slate-300">
                <strong className="text-emerald-400">{selecionadosIds.length}</strong> bem(ns) selecionado(s)
                {' • '}
                <strong className="text-white">{plaquetasParaImprimir.length}</strong> plaqueta(s)
                {' • '}
                <strong className="text-white">{paginasA4.length}</strong> página(s) A4
              </div>

              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold transition-colors cursor-pointer"
                >
                  Fechar
                </button>
                <button
                  type="button"
                  disabled={plaquetasParaImprimir.length === 0 || imprimindo}
                  onClick={handleImprimirA4}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 disabled:cursor-not-allowed text-white text-xs font-bold shadow-lg shadow-emerald-950/40 transition-all cursor-pointer"
                >
                  <Printer className="w-4 h-4" />
                  <span>Imprimir / Exportar PDF (A4)</span>
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
