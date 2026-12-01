import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
// src/patrimonio/components/PatrimonioRelatorioModal.tsx
import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Printer, FileSpreadsheet, Search, FileText, LayoutTemplate } from 'lucide-react';
import { calcularDepreciacao } from '../engine/depreciacaoEngine.js';
export const PatrimonioRelatorioModal = ({ isOpen, onClose, bens, locais, categorias, nomeEmpresa = 'Ettê Ecossistema', }) => {
    const [busca, setBusca] = useState('');
    const [categoriaFiltro, setCategoriaFiltro] = useState('todos');
    const [localFiltro, setLocalFiltro] = useState('todos');
    const [statusFiltro, setStatusFiltro] = useState('todos');
    const [modoAuditoria, setModoAuditoria] = useState(false);
    const [orientacao, setOrientacao] = useState('landscape');
    // Filtragem
    const bensFiltrados = useMemo(() => {
        return bens.filter((bem) => {
            if (categoriaFiltro !== 'todos' && bem.categoria_id !== categoriaFiltro)
                return false;
            if (localFiltro !== 'todos' && bem.local_id !== localFiltro)
                return false;
            if (statusFiltro !== 'todos' && bem.status !== statusFiltro)
                return false;
            if (busca.trim()) {
                const termo = busca.toLowerCase().trim();
                return (bem.nome?.toLowerCase().includes(termo) ||
                    bem.codigo_patrimonio?.toLowerCase().includes(termo) ||
                    bem.marca?.toLowerCase().includes(termo) ||
                    bem.modelo?.toLowerCase().includes(termo) ||
                    bem.numero_serie?.toLowerCase().includes(termo) ||
                    bem.responsavel_nome?.toLowerCase().includes(termo));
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
    const formatarMoeda = (val) => {
        return new Intl.NumberFormat('pt-BR', {
            style: 'currency',
            currency: 'BRL',
        }).format(val);
    };
    const formatarData = (dt) => {
        if (!dt)
            return '-';
        try {
            const [ano, mes, dia] = dt.split('-');
            return `${dia}/${mes}/${ano}`;
        }
        catch {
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
            }
            else {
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
            }
            catch (e) {
                console.error('Erro ao acionar impressão:', e);
                window.print();
            }
            finally {
                setTimeout(() => {
                    if (document.body.contains(iframe)) {
                        document.body.removeChild(iframe);
                    }
                }, 1500);
            }
        }, 350);
    };
    return (_jsx(AnimatePresence, { children: isOpen && (_jsxs("div", { className: "fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 overflow-hidden", children: [_jsx(motion.div, { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 }, onClick: onClose, className: "fixed inset-0 bg-black/80 backdrop-blur-sm" }), _jsxs(motion.div, { initial: { opacity: 0, scale: 0.95 }, animate: { opacity: 1, scale: 1 }, exit: { opacity: 0, scale: 0.95 }, className: "relative w-full max-w-7xl h-[92vh] bg-[#0b1220] border border-slate-700 rounded-3xl shadow-2xl z-10 flex flex-col text-slate-100 overflow-hidden", children: [_jsxs("div", { className: "p-5 border-b border-slate-800 bg-slate-900/90 flex flex-col sm:flex-row sm:items-center justify-between gap-4", children: [_jsxs("div", { className: "flex items-center gap-3", children: [_jsx("div", { className: "p-2.5 rounded-xl bg-[var(--color-brand-primary,#3BAA51)]/10 text-[var(--color-brand-primary,#3BAA51)] border border-[var(--color-brand-primary,#3BAA51)]/20", children: _jsx(FileText, { className: "w-5 h-5" }) }), _jsxs("div", { children: [_jsx("h3", { className: "text-base font-bold text-white", children: "Relat\u00F3rio Patrimonial & Confer\u00EAncia de Ativos" }), _jsx("p", { className: "text-xs text-slate-400", children: "Visualiza\u00E7\u00E3o panor\u00E2mica em Modo Paisagem (A4 Horizontal) para descri\u00E7\u00F5es completas" })] })] }), _jsxs("div", { className: "flex items-center gap-2", children: [_jsxs("button", { type: "button", onClick: handleExportarCSV, className: "inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 transition-all cursor-pointer", children: [_jsx(FileSpreadsheet, { className: "w-4 h-4 text-[var(--color-brand-primary,#3BAA51)]" }), _jsx("span", { children: "Baixar CSV" })] }), _jsxs("button", { type: "button", onClick: handleImprimir, className: "inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[var(--color-brand-primary,#3BAA51)] hover:brightness-110 text-[var(--color-brand-contrast,#ffffff)] text-xs font-bold shadow-lg shadow-[var(--color-brand-primary,#3BAA51)]/40 transition-all cursor-pointer", children: [_jsx(Printer, { className: "w-4 h-4" }), _jsx("span", { children: orientacao === 'landscape' ? 'Imprimir em Paisagem' : 'Imprimir em Retrato' })] }), _jsx("button", { onClick: onClose, className: "p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors ml-1", children: _jsx(X, { className: "w-5 h-5" }) })] })] }), _jsxs("div", { className: "p-4 border-b border-slate-800 bg-slate-900/50 flex flex-wrap items-center justify-between gap-3 text-xs", children: [_jsxs("div", { className: "flex items-center gap-2 flex-1 min-w-[200px]", children: [_jsx(Search, { className: "w-4 h-4 text-slate-400" }), _jsx("input", { type: "text", value: busca, onChange: (e) => setBusca(e.target.value), placeholder: "Filtrar por nome, c\u00F3digo, marca, s\u00E9rie...", className: "w-full px-3 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-xs text-white placeholder-slate-400 focus:outline-none focus:border-emerald-500" })] }), _jsxs("div", { className: "flex flex-wrap items-center gap-2", children: [_jsxs("div", { className: "flex items-center gap-1.5 bg-slate-800 px-2.5 py-1.5 rounded-lg border border-slate-700 text-slate-300", children: [_jsx(LayoutTemplate, { className: "w-3.5 h-3.5 text-emerald-400 shrink-0" }), _jsxs("select", { value: orientacao, onChange: (e) => setOrientacao(e.target.value), className: "bg-slate-800 text-xs text-slate-100 font-medium focus:outline-none cursor-pointer", style: { backgroundColor: '#1e293b', color: '#f1f5f9' }, children: [_jsx("option", { value: "landscape", style: { backgroundColor: '#0f172a', color: '#f1f5f9' }, children: "Paisagem (Horizontal A4)" }), _jsx("option", { value: "portrait", style: { backgroundColor: '#0f172a', color: '#f1f5f9' }, children: "Retrato (Vertical A4)" })] })] }), _jsxs("select", { value: categoriaFiltro, onChange: (e) => setCategoriaFiltro(e.target.value), className: "px-2.5 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-xs text-slate-100 focus:outline-none focus:border-emerald-500 cursor-pointer", style: { backgroundColor: '#1e293b', color: '#f1f5f9' }, children: [_jsx("option", { value: "todos", style: { backgroundColor: '#0f172a', color: '#f1f5f9' }, children: "Todas Categorias" }), categorias.map((c) => (_jsx("option", { value: c.id, style: { backgroundColor: '#0f172a', color: '#f1f5f9' }, children: c.nome }, c.id)))] }), _jsxs("select", { value: localFiltro, onChange: (e) => setLocalFiltro(e.target.value), className: "px-2.5 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-xs text-slate-100 focus:outline-none focus:border-emerald-500 cursor-pointer", style: { backgroundColor: '#1e293b', color: '#f1f5f9' }, children: [_jsx("option", { value: "todos", style: { backgroundColor: '#0f172a', color: '#f1f5f9' }, children: "Todos os Locais" }), locais.map((l) => (_jsx("option", { value: l.id, style: { backgroundColor: '#0f172a', color: '#f1f5f9' }, children: l.nome }, l.id)))] }), _jsxs("select", { value: statusFiltro, onChange: (e) => setStatusFiltro(e.target.value), className: "px-2.5 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-xs text-slate-100 focus:outline-none focus:border-emerald-500 cursor-pointer", style: { backgroundColor: '#1e293b', color: '#f1f5f9' }, children: [_jsx("option", { value: "todos", style: { backgroundColor: '#0f172a', color: '#f1f5f9' }, children: "Todos Status" }), _jsx("option", { value: "ativo", style: { backgroundColor: '#0f172a', color: '#f1f5f9' }, children: "Ativo" }), _jsx("option", { value: "em_manutencao", style: { backgroundColor: '#0f172a', color: '#f1f5f9' }, children: "Em Manuten\u00E7\u00E3o" }), _jsx("option", { value: "cedido", style: { backgroundColor: '#0f172a', color: '#f1f5f9' }, children: "Cedido" }), _jsx("option", { value: "ocioso", style: { backgroundColor: '#0f172a', color: '#f1f5f9' }, children: "Ocioso" }), _jsx("option", { value: "baixado", style: { backgroundColor: '#0f172a', color: '#f1f5f9' }, children: "Baixado" })] }), _jsxs("label", { className: "flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800/80 border border-slate-700 cursor-pointer select-none text-slate-300", children: [_jsx("input", { type: "checkbox", checked: modoAuditoria, onChange: (e) => setModoAuditoria(e.target.checked), className: "rounded text-emerald-500 focus:ring-0" }), _jsx("span", { children: "Modo Auditoria F\u00EDsica" })] })] })] }), _jsxs("div", { className: "flex-1 overflow-y-auto p-6 space-y-6", children: [_jsxs("div", { className: "border-b-2 border-slate-700 pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4", children: [_jsxs("div", { children: [_jsx("div", { className: "text-[11px] font-black uppercase tracking-widest text-emerald-400", children: nomeEmpresa }), _jsx("h1", { className: "text-xl font-black text-white mt-0.5", children: modoAuditoria
                                                        ? 'Folha de Conferência & Inventário Físico de Ativos'
                                                        : 'Relatório Geral de Ativo Imobilizado & Patrimônio' }), _jsxs("p", { className: "text-xs text-slate-400 mt-1", children: ["Emitido em: ", new Date().toLocaleDateString('pt-BR'), " \u00E0s", ' ', new Date().toLocaleTimeString('pt-BR'), " \u2022 Orienta\u00E7\u00E3o: ", orientacao === 'landscape' ? 'Paisagem (297x210mm)' : 'Retrato (210x297mm)', " \u2022 Norma Cont\u00E1bil CPC 27 / RFB"] })] }), _jsxs("div", { className: "text-right text-xs space-y-1", children: [_jsxs("div", { className: "text-slate-400", children: ["Total de Itens: ", _jsx("strong", { className: "text-white", children: totais.totalItens })] }), !modoAuditoria && (_jsxs(_Fragment, { children: [_jsxs("div", { className: "text-slate-400", children: ["Total Imobilizado: ", _jsx("strong", { className: "text-[var(--color-brand-primary,#3BAA51)]", children: formatarMoeda(totais.totalInvestido) })] }), _jsxs("div", { className: "text-slate-400", children: ["Valor L\u00EDquido (VCL): ", _jsx("strong", { className: "text-[var(--color-cosmic-light,#3BBDD9)]", children: formatarMoeda(totais.totalVCL) })] })] }))] })] }), _jsx("div", { className: "overflow-x-auto rounded-xl border border-slate-800", children: _jsxs("table", { className: "w-full text-left text-xs", children: [_jsx("thead", { className: "bg-slate-900/80 text-slate-300 uppercase font-bold text-[10px]", children: _jsxs("tr", { children: [_jsx("th", { className: "p-3 border-b border-slate-800 whitespace-nowrap", children: "Tombamento" }), _jsx("th", { className: "p-3 border-b border-slate-800 min-w-[280px]", children: "Descri\u00E7\u00E3o do Ativo & Especifica\u00E7\u00F5es" }), _jsx("th", { className: "p-3 border-b border-slate-800 whitespace-nowrap", children: "Categoria" }), _jsx("th", { className: "p-3 border-b border-slate-800 whitespace-nowrap", children: "Local Alocado" }), _jsx("th", { className: "p-3 border-b border-slate-800 whitespace-nowrap", children: "Respons\u00E1vel" }), !modoAuditoria ? (_jsxs(_Fragment, { children: [_jsx("th", { className: "p-3 border-b border-slate-800 text-center whitespace-nowrap", children: "Aquisi\u00E7\u00E3o" }), _jsx("th", { className: "p-3 border-b border-slate-800 text-right whitespace-nowrap", children: "Valor Inicial" }), _jsx("th", { className: "p-3 border-b border-slate-800 text-right whitespace-nowrap", children: "VCL Atual" }), _jsx("th", { className: "p-3 border-b border-slate-800 text-center whitespace-nowrap", children: "Status" })] })) : (_jsxs(_Fragment, { children: [_jsx("th", { className: "p-3 border-b border-slate-800 text-center w-20 whitespace-nowrap", children: "Confere [ ]" }), _jsx("th", { className: "p-3 border-b border-slate-800 whitespace-nowrap", children: "Estado Encontrado" }), _jsx("th", { className: "p-3 border-b border-slate-800 whitespace-nowrap", children: "Rubrica Auditor" })] }))] }) }), _jsx("tbody", { className: "divide-y divide-slate-800/60 bg-slate-900/30", children: bensFiltrados.length === 0 ? (_jsx("tr", { children: _jsx("td", { colSpan: 9, className: "p-8 text-center text-slate-500", children: "Nenhum bem patrimonial localizado para os filtros informados." }) })) : (bensFiltrados.map((b) => {
                                                    const calc = calcularDepreciacao(b);
                                                    return (_jsxs("tr", { className: "hover:bg-slate-900/50 transition-colors", children: [_jsx("td", { className: "p-3 font-mono font-bold text-[var(--color-brand-primary,#3BAA51)] whitespace-nowrap", children: b.codigo_patrimonio }), _jsxs("td", { className: "p-3 font-medium text-white", children: [_jsx("div", { className: "font-bold text-sm text-slate-100", children: b.nome }), (b.marca || b.modelo || b.numero_serie) && (_jsxs("div", { className: "text-xs text-slate-400 mt-0.5", children: [[b.marca, b.modelo].filter(Boolean).join(' • '), b.numero_serie && ` | S/N: ${b.numero_serie}`] }))] }), _jsx("td", { className: "p-3 text-slate-300 capitalize whitespace-nowrap", children: b.subtipo || b.categoria?.nome || b.categoria_id }), _jsx("td", { className: "p-3 text-slate-300 whitespace-nowrap", children: b.local?.nome || b.local_detalhe || '-' }), _jsx("td", { className: "p-3 text-slate-300 whitespace-nowrap", children: b.responsavel_nome || '-' }), !modoAuditoria ? (_jsxs(_Fragment, { children: [_jsx("td", { className: "p-3 text-center text-slate-300 whitespace-nowrap", children: formatarData(b.data_aquisicao) }), _jsx("td", { className: "p-3 text-right text-slate-300 whitespace-nowrap", children: formatarMoeda(calc.valorAquisicao) }), _jsx("td", { className: "p-3 text-right font-bold text-[var(--color-brand-primary,#3BAA51)] whitespace-nowrap", children: formatarMoeda(calc.valorContabilLiquido) }), _jsx("td", { className: "p-3 text-center capitalize text-slate-300 whitespace-nowrap", children: b.status.replace('_', ' ') })] })) : (_jsxs(_Fragment, { children: [_jsx("td", { className: "p-3 text-center text-slate-400 font-mono", children: "[ \u00A0 ]" }), _jsx("td", { className: "p-3 text-slate-400 text-xs", children: "( ) \u00D3timo ( ) Bom ( ) Danif." }), _jsx("td", { className: "p-3 text-center border-b border-dashed border-slate-700", children: "\u00A0" })] }))] }, b.id));
                                                })) })] }) }), _jsxs("div", { className: "pt-8 border-t border-slate-800 grid grid-cols-2 gap-8 text-center text-xs", children: [_jsxs("div", { children: [_jsx("div", { className: "w-64 mx-auto border-b border-slate-600 mb-1" }), _jsx("span", { className: "font-bold text-slate-300 block", children: "Respons\u00E1vel pelo Controle Patrimonial" }), _jsx("span", { className: "text-[10px] text-slate-500", children: "Assinatura & Data" })] }), _jsxs("div", { children: [_jsx("div", { className: "w-64 mx-auto border-b border-slate-600 mb-1" }), _jsx("span", { className: "font-bold text-slate-300 block", children: "Gest\u00E3o Geral / Diretoria" }), _jsx("span", { className: "text-[10px] text-slate-500", children: "Aprova\u00E7\u00E3o Cont\u00E1bil" })] })] })] })] })] })) }));
};
//# sourceMappingURL=PatrimonioRelatorioModal.js.map