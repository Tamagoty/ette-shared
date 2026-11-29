import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
// src/pages/pessoas/components/googleSync/tabs/TabFotos.tsx
import { useState, useMemo, useEffect } from 'react';
import { Camera, CheckSquare, Square, Download, Upload, Loader2, CheckCircle2, Image as ImageIcon, Search, ShieldAlert, ArrowRight, MessageCircle, RefreshCw, QrCode, Power, LogOut, Settings, ShieldCheck, X, Terminal, Info, Smartphone, Plus, Sparkles, UserCheck, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from 'lucide-react';
import { clsx } from 'clsx';
import { mascaraCPFouCNPJ, formatarCelular } from '../../utils/index.js';
import Avatar from '../../ui/Avatar.js';
import Button from '../../ui/Button.js';
import { normalizarPerfilWpp, } from '../services/whatsappPhotoService.js';
export const TabFotos = ({ toImportPhotos, toUploadPhoto, isSyncing, importingPhotoId, isGoogleConnected, appName = 'Vai e Volta', groupName = 'V&V', entityLabel = 'Tripulante', onCompararHashes, isComparingHashes = false, wppBridgeUrl, onSaveWppBridgeUrl, wppProfile, onChangeWppProfile, wppStatus, isCheckingWppStatus, isConnectingWpp, isShuttingDownWpp, onRefreshWppStatus, onConnectWpp, onDisconnectWpp, onLogoutWpp, onShutdownWpp, wppScanState, wppBatchSize, onChangeWppBatchSize, wppRitmo, onChangeWppRitmo, apenasSemFotoNoWpp, onToggleApenasSemFotoNoWpp, pularJaPesquisados, onTogglePularJaPesquisados, wppPesquisadosCount, isAutorizandoNovaRodada, onAutorizarNovaRodadaWpp, totalComTelefone, totalSemFotoComTelefone, totalElegiveisWpp, opcoesBuscaWpp, onBuscarWhatsApp, onCancelarBuscaWhatsApp, onImportarFotoUnitaria, onImportarFotosEmLote, onDescartarFoto, onExportarFotosGoogle, }) => {
    const [filtroStatusFoto, setFiltroStatusFoto] = useState('todas');
    const [filtroFonte, setFiltroFonte] = useState('todas');
    const [searchFoto, setSearchFoto] = useState('');
    const [selecionadosFotos, setSelecionadosFotos] = useState(new Set());
    const [editandoBridgeUrl, setEditandoBridgeUrl] = useState(false);
    const [bridgeUrlInput, setBridgeUrlInput] = useState(wppBridgeUrl);
    // Estados de múltiplas contas WhatsApp
    const [criandoNovaConta, setCriandoNovaConta] = useState(false);
    const [novaContaInput, setNovaContaInput] = useState('');
    // Estados da busca direcionada por Pills
    const [termoPillsWpp, setTermoPillsWpp] = useState('');
    const [pillsApenasSemFoto, setPillsApenasSemFoto] = useState(true);
    const [selecionadosBuscaWpp, setSelecionadosBuscaWpp] = useState(new Set());
    const perfisDisponiveis = useMemo(() => {
        const map = new Map();
        map.set('vv', { id: 'vv', hasSavedAuth: false, status: 'disconnected' });
        (wppStatus.profiles || []).forEach(p => {
            map.set(p.id, {
                id: p.id,
                hasSavedAuth: p.hasSavedAuth,
                status: p.status,
                userName: p.user?.name,
            });
        });
        if (!map.has(wppProfile)) {
            map.set(wppProfile, {
                id: wppProfile,
                hasSavedAuth: false,
                status: wppStatus.profile === wppProfile ? wppStatus.status : 'disconnected',
                userName: wppStatus.profile === wppProfile ? wppStatus.user?.name : undefined,
            });
        }
        return Array.from(map.values());
    }, [wppStatus.profiles, wppStatus.profile, wppStatus.status, wppStatus.user, wppProfile]);
    const opcoesMapPorId = useMemo(() => {
        const m = new Map();
        opcoesBuscaWpp.forEach(op => m.set(op.pessoaId, op));
        return m;
    }, [opcoesBuscaWpp]);
    const sugestoesPillsWpp = useMemo(() => {
        let base = opcoesBuscaWpp.filter(op => !selecionadosBuscaWpp.has(op.pessoaId));
        if (pillsApenasSemFoto) {
            base = base.filter(op => !op.hasCurrentAvatar);
        }
        const q = termoPillsWpp.trim().toLowerCase();
        if (q) {
            const qDigits = q.replace(/\D/g, '');
            base = base.filter(op => {
                const matchNome = op.nome.toLowerCase().includes(q);
                const matchApelido = (op.apelido || '').toLowerCase().includes(q);
                const matchCpf = Boolean(op.cpf && qDigits && op.cpf.replace(/\D/g, '').includes(qDigits));
                const matchFone = Boolean(qDigits && op.phones.some(f => f.includes(qDigits)));
                return matchNome || matchApelido || matchCpf || matchFone;
            });
        }
        return base.slice(0, 14);
    }, [opcoesBuscaWpp, selecionadosBuscaWpp, pillsApenasSemFoto, termoPillsWpp]);
    const togglePillBuscaWpp = (pessoaId) => {
        setSelecionadosBuscaWpp(prev => {
            const next = new Set(prev);
            if (next.has(pessoaId))
                next.delete(pessoaId);
            else
                next.add(pessoaId);
            return next;
        });
    };
    const qtdGoogle = useMemo(() => toImportPhotos.filter(item => item.source === 'google').length, [toImportPhotos]);
    const qtdWhatsApp = useMemo(() => toImportPhotos.filter(item => item.source === 'whatsapp').length, [toImportPhotos]);
    const qtdSemFoto = useMemo(() => toImportPhotos.filter(p => !p.hasCurrentAvatar).length, [toImportPhotos]);
    const qtdComFoto = useMemo(() => toImportPhotos.filter(p => p.hasCurrentAvatar).length, [toImportPhotos]);
    const qtdDiferentes = useMemo(() => toImportPhotos.filter(p => p.hasCurrentAvatar && p.diffStatus === 'different').length, [toImportPhotos]);
    const qtdIdenticas = useMemo(() => toImportPhotos.filter(p => p.hasCurrentAvatar && p.diffStatus === 'identical').length, [toImportPhotos]);
    const qtdNaoComparadas = useMemo(() => toImportPhotos.filter(p => p.hasCurrentAvatar && p.diffStatus === 'not_checked').length, [toImportPhotos]);
    // Estados da Paginação
    const [paginaAtual, setPaginaAtual] = useState(1);
    const [itensPorPagina, setItensPorPagina] = useState(24);
    // Lista filtrada
    const fotosFiltradas = useMemo(() => {
        let list = toImportPhotos || [];
        if (filtroFonte !== 'todas') {
            list = list.filter(item => item.source === filtroFonte);
        }
        if (filtroStatusFoto === 'sem_foto') {
            list = list.filter(item => !item.hasCurrentAvatar);
        }
        else if (filtroStatusFoto === 'com_foto') {
            list = list.filter(item => item.hasCurrentAvatar);
        }
        else if (filtroStatusFoto === 'diferentes') {
            list = list.filter(item => item.hasCurrentAvatar && item.diffStatus === 'different');
        }
        else if (filtroStatusFoto === 'identicas') {
            list = list.filter(item => item.hasCurrentAvatar && item.diffStatus === 'identical');
        }
        else if (filtroStatusFoto === 'nao_comparadas') {
            list = list.filter(item => item.hasCurrentAvatar && item.diffStatus === 'not_checked');
        }
        if (searchFoto.trim() !== '') {
            const q = searchFoto.toLowerCase().trim();
            list = list.filter(item => {
                const nomeAlvo = item.pessoa.nome || item.pessoa.full_name || '';
                const apelidoAlvo = item.pessoa.apelido || item.pessoa.nickname || '';
                const docAlvo = item.pessoa.cpf || item.pessoa.cpf_cnpj || '';
                const nomeMatch = nomeAlvo.toLowerCase().includes(q);
                const apelidoMatch = apelidoAlvo.toLowerCase().includes(q);
                const docLimpo = docAlvo ? docAlvo.replace(/[^A-Za-z0-9]/g, '').toLowerCase() : '';
                const qLimpo = q.replace(/[^A-Za-z0-9]/g, '').toLowerCase();
                const cpfMatch = docLimpo && qLimpo && docLimpo.includes(qLimpo);
                const phoneLimpo = (item.sourcePhone || '').replace(/\D/g, '');
                const qPhone = q.replace(/\D/g, '');
                const phoneMatch = Boolean(phoneLimpo && qPhone && phoneLimpo.includes(qPhone));
                return nomeMatch || apelidoMatch || Boolean(cpfMatch) || phoneMatch;
            });
        }
        return list;
    }, [toImportPhotos, filtroFonte, filtroStatusFoto, searchFoto]);
    // Reseta página ao mudar filtros ou busca
    useEffect(() => {
        setPaginaAtual(1);
    }, [searchFoto, filtroStatusFoto, filtroFonte]);
    const totalPaginas = Math.max(1, Math.ceil(fotosFiltradas.length / itensPorPagina));
    const paginaValida = Math.min(Math.max(1, paginaAtual), totalPaginas);
    // Fatiamento paginado da lista
    const fotosPaginadas = useMemo(() => {
        const inicio = (paginaValida - 1) * itensPorPagina;
        return fotosFiltradas.slice(inicio, inicio + itensPorPagina);
    }, [fotosFiltradas, paginaValida, itensPorPagina]);
    // Contatos da página atual que já têm foto mas ainda não tiveram o hash comparado
    const itensPaginaPendentes = useMemo(() => {
        return fotosPaginadas.filter(item => item.hasCurrentAvatar && item.diffStatus === 'not_checked');
    }, [fotosPaginadas]);
    // Na seleção em massa, evita marcar fotos idênticas (a não ser que o filtro ativo seja 'identicas')
    const alvosSelecionaveis = useMemo(() => {
        if (filtroStatusFoto === 'identicas')
            return fotosFiltradas;
        return fotosFiltradas.filter(i => i.diffStatus !== 'identical');
    }, [fotosFiltradas, filtroStatusFoto]);
    const todosAlvosMarcados = alvosSelecionaveis.length > 0 && alvosSelecionaveis.every(i => selecionadosFotos.has(i.id));
    const toggleSelecionarTodas = () => {
        if (todosAlvosMarcados) {
            setSelecionadosFotos(new Set());
        }
        else {
            setSelecionadosFotos(new Set(alvosSelecionaveis.map(i => i.id)));
        }
    };
    const toggleSelecionarFoto = (itemId) => {
        setSelecionadosFotos(prev => {
            const next = new Set(prev);
            if (next.has(itemId))
                next.delete(itemId);
            else
                next.add(itemId);
            return next;
        });
    };
    const itensRecomendadosLote = useMemo(() => fotosFiltradas.filter(i => !i.hasCurrentAvatar || i.diffStatus === 'different'), [fotosFiltradas]);
    const qtdProximaRodada = Math.min(wppBatchSize, totalElegiveisWpp);
    const progressPercent = wppScanState.total > 0
        ? Math.min(100, Math.round((wppScanState.checked / wppScanState.total) * 100))
        : 0;
    const handleConfirmarNovaConta = () => {
        const limpo = normalizarPerfilWpp(novaContaInput);
        if (!limpo)
            return;
        onChangeWppProfile(limpo);
        setNovaContaInput('');
        setCriandoNovaConta(false);
    };
    const statusBadge = () => {
        if (!wppStatus.online || wppStatus.status === 'offline') {
            return (_jsx("span", { className: "px-2 py-0.5 rounded-full text-[10px] font-bold bg-cosmic-light/10 text-cosmic-light border border-cosmic-light/20", children: "Ponte Offline" }));
        }
        if (wppStatus.status === 'connected') {
            return (_jsxs("span", { className: "px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 flex items-center gap-1", children: [_jsx("span", { className: "w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" }), "Conectado (", wppProfile, ")", wppStatus.user?.name ? `: ${wppStatus.user.name}` : ''] }));
        }
        if (wppStatus.status === 'qr') {
            return (_jsxs("span", { className: "px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/15 text-amber-300 border border-amber-500/30", children: ["Aguardando QR Code (", wppProfile, ")"] }));
        }
        if (wppStatus.status === 'connecting') {
            return (_jsxs("span", { className: "px-2 py-0.5 rounded-full text-[10px] font-bold bg-sky-500/15 text-sky-300 border border-sky-500/30", children: ["Conectando (", wppProfile, ")..."] }));
        }
        return (_jsxs("span", { className: "px-2 py-0.5 rounded-full text-[10px] font-bold bg-zinc-500/15 text-zinc-300 border border-zinc-500/30", children: ["Conta \u201C", wppProfile, "\u201D desconectada"] }));
    };
    const renderDiffBadge = (item) => {
        const nomeSistema = groupName || 'V&V';
        if (!item.hasCurrentAvatar) {
            return (_jsxs("span", { className: "px-2 py-0.5 rounded-md bg-emerald-500/20 text-emerald-300 text-[9px] font-bold border border-emerald-500/40 shrink-0", children: ["Sem foto no ", nomeSistema] }));
        }
        if (item.diffStatus === 'not_checked') {
            return (_jsx("span", { className: "px-2 py-0.5 rounded-md bg-zinc-500/15 text-zinc-300 text-[9px] font-bold border border-zinc-500/30 shrink-0 flex items-center gap-1", title: "Hash visual ainda n\u00E3o comparado. Clique em 'Comparar' para verificar se a foto mudou.", children: "Aguardando compara\u00E7\u00E3o" }));
        }
        if (item.diffStatus === 'checking') {
            return (_jsxs("span", { className: "px-2 py-0.5 rounded-md bg-sky-500/15 text-sky-300 text-[9px] font-bold border border-sky-500/35 shrink-0 flex items-center gap-1", children: [_jsx(Loader2, { className: "w-2.5 h-2.5 animate-spin" }), " Comparando hash..."] }));
        }
        if (item.diffStatus === 'identical') {
            return (_jsxs("span", { className: "px-2 py-0.5 rounded-md bg-sky-500/15 text-sky-300 text-[9px] font-bold border border-sky-500/30 shrink-0 flex items-center gap-1", title: `O hash visual indica que esta foto é a mesma já cadastrada no ${nomeSistema}`, children: [_jsx(CheckCircle2, { size: 10 }), "Id\u00EAntica \u00E0 atual", typeof item.diffSimilarity === 'number' ? ` (${item.diffSimilarity}%)` : ''] }));
        }
        if (item.diffStatus === 'different') {
            return (_jsxs("span", { className: "px-2 py-0.5 rounded-md bg-amber-500/20 text-amber-300 text-[9px] font-bold border border-amber-500/45 shrink-0 flex items-center gap-1", title: `O hash visual detectou que esta foto é diferente da cadastrada atualmente no ${nomeSistema}`, children: [_jsx(Sparkles, { size: 10 }), "Foto diferente", typeof item.diffSimilarity === 'number' ? ` (${item.diffSimilarity}% similar)` : ''] }));
        }
        return (_jsxs("span", { className: "px-2 py-0.5 rounded-md bg-amber-500/20 text-amber-300 text-[9px] font-bold border border-amber-500/40 shrink-0 flex items-center gap-1", children: [_jsx(ShieldAlert, { size: 10 }), " Substituir foto atual"] }));
    };
    const renderPaginacao = () => {
        if (fotosFiltradas.length === 0)
            return null;
        const inicioIdx = (paginaValida - 1) * itensPorPagina + 1;
        const fimIdx = Math.min(paginaValida * itensPorPagina, fotosFiltradas.length);
        return (_jsxs("div", { className: "flex flex-col sm:flex-row items-center justify-between gap-3 p-3 bg-cosmic-void/40 border border-cosmic-light/10 rounded-2xl text-xs", children: [_jsxs("div", { className: "flex items-center gap-2 text-cosmic-light", children: [_jsxs("span", { children: ["Exibindo ", _jsxs("strong", { className: "text-surface-light", children: [inicioIdx, "\u2013", fimIdx] }), " de", ' ', _jsx("strong", { className: "text-surface-light", children: fotosFiltradas.length }), " contatos"] }), _jsx("span", { className: "text-cosmic-light/40", children: "\u2022" }), _jsxs("div", { className: "flex items-center gap-1.5", children: [_jsx("span", { children: "Por p\u00E1g:" }), _jsxs("select", { value: itensPorPagina, onChange: e => {
                                        setItensPorPagina(Number(e.target.value));
                                        setPaginaAtual(1);
                                    }, className: "bg-surface-dark border border-cosmic-light/20 rounded-lg px-2 py-1 text-xs text-surface-light outline-none focus:border-et-green cursor-pointer", children: [_jsx("option", { value: 12, children: "12" }), _jsx("option", { value: 24, children: "24" }), _jsx("option", { value: 48, children: "48" }), _jsx("option", { value: 96, children: "96" })] })] })] }), _jsxs("div", { className: "flex items-center gap-1", children: [_jsx("button", { type: "button", disabled: paginaValida <= 1, onClick: () => setPaginaAtual(1), className: "p-1.5 rounded-lg text-cosmic-light hover:text-surface-light hover:bg-cosmic-light/10 disabled:opacity-30 disabled:pointer-events-none cursor-pointer", title: "Primeira p\u00E1gina", children: _jsx(ChevronsLeft, { className: "w-4 h-4" }) }), _jsx("button", { type: "button", disabled: paginaValida <= 1, onClick: () => setPaginaAtual(prev => Math.max(1, prev - 1)), className: "p-1.5 rounded-lg text-cosmic-light hover:text-surface-light hover:bg-cosmic-light/10 disabled:opacity-30 disabled:pointer-events-none cursor-pointer", title: "P\u00E1gina anterior", children: _jsx(ChevronLeft, { className: "w-4 h-4" }) }), _jsxs("span", { className: "px-3 py-1 text-xs font-medium text-surface-light", children: ["P\u00E1gina ", _jsx("strong", { className: "text-et-green", children: paginaValida }), " de ", _jsx("strong", { children: totalPaginas })] }), _jsx("button", { type: "button", disabled: paginaValida >= totalPaginas, onClick: () => setPaginaAtual(prev => Math.min(totalPaginas, prev + 1)), className: "p-1.5 rounded-lg text-cosmic-light hover:text-surface-light hover:bg-cosmic-light/10 disabled:opacity-30 disabled:pointer-events-none cursor-pointer", title: "Pr\u00F3xima p\u00E1gina", children: _jsx(ChevronRight, { className: "w-4 h-4" }) }), _jsx("button", { type: "button", disabled: paginaValida >= totalPaginas, onClick: () => setPaginaAtual(totalPaginas), className: "p-1.5 rounded-lg text-cosmic-light hover:text-surface-light hover:bg-cosmic-light/10 disabled:opacity-30 disabled:pointer-events-none cursor-pointer", title: "\u00DAltima p\u00E1gina", children: _jsx(ChevronsRight, { className: "w-4 h-4" }) })] })] }));
    };
    return (_jsxs("div", { className: "space-y-4", children: [_jsxs("div", { className: "p-4 bg-cosmic-void/40 border border-cosmic-light/10 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-md", children: [_jsxs("div", { children: [_jsxs("h4", { className: "font-bold text-surface-light text-sm flex items-center gap-2", children: [_jsx(Camera, { className: "w-4 h-4 text-et-green" }), "Central de Fotos \u2014 ", appName || 'Ettê', " (", toImportPhotos.length, ")"] }), _jsxs("p", { className: "text-xs text-cosmic-light/70 mt-0.5", children: ["Sincronize avatares de ", entityLabel.toLowerCase(), "s do Google e do WhatsApp com comparativo inteligente sob demanda de hash visual. Fotos antigas no storage s\u00E3o limpas automaticamente."] })] }), _jsxs("div", { className: "flex flex-wrap items-center gap-2 shrink-0", children: [onCompararHashes && itensPaginaPendentes.length > 0 && (_jsxs(Button, { variant: "outline", size: "sm", disabled: isSyncing || Boolean(isComparingHashes), onClick: () => onCompararHashes(itensPaginaPendentes), className: "text-xs flex items-center gap-1.5 border-sky-500/35 text-sky-300 hover:bg-sky-500/15", title: "Baixar e comparar hashes das fotos da p\u00E1gina atual que possuem foto", children: [isComparingHashes ? (_jsx(Loader2, { className: "w-3.5 h-3.5 animate-spin" })) : (_jsx(Search, { className: "w-3.5 h-3.5 text-sky-400" })), _jsxs("span", { children: ["Comparar Hashes Desta P\u00E1gina (", itensPaginaPendentes.length, ")"] })] })), alvosSelecionaveis.length > 0 && (_jsxs(Button, { variant: "secondary", size: "sm", onClick: toggleSelecionarTodas, className: "text-xs flex items-center gap-1.5", children: [todosAlvosMarcados ? (_jsx(CheckSquare, { className: "w-3.5 h-3.5 text-et-green" })) : (_jsx(Square, { className: "w-3.5 h-3.5" })), _jsx("span", { children: todosAlvosMarcados ? 'Desmarcar Todos' : 'Selecionar Úteis' })] })), _jsxs(Button, { variant: "primary", size: "sm", disabled: isSyncing ||
                                    wppScanState.isScanning ||
                                    (selecionadosFotos.size === 0 && itensRecomendadosLote.length === 0), onClick: () => {
                                    const itens = selecionadosFotos.size > 0
                                        ? fotosFiltradas.filter(i => selecionadosFotos.has(i.id))
                                        : itensRecomendadosLote;
                                    onImportarFotosEmLote(itens);
                                }, className: "text-xs flex items-center gap-1.5 shadow-neon-green", children: [isSyncing ? (_jsx(Loader2, { className: "w-3.5 h-3.5 animate-spin" })) : (_jsx(Download, { className: "w-3.5 h-3.5" })), _jsx("span", { children: selecionadosFotos.size > 0
                                            ? `Importar Selecionadas (${selecionadosFotos.size})`
                                            : qtdDiferentes > 0
                                                ? `Importar Novas + Diferentes (${itensRecomendadosLote.length})`
                                                : `Importar Sem Foto (${qtdSemFoto})` })] }), isGoogleConnected && toUploadPhoto.length > 0 && (_jsxs(Button, { variant: "outline", size: "sm", disabled: isSyncing, onClick: onExportarFotosGoogle, className: "text-xs flex items-center gap-1.5", title: "Enviar fotos cadastradas no V&V para os contatos no Google", children: [_jsx(Upload, { className: "w-3.5 h-3.5 text-stellar-yellow" }), _jsxs("span", { children: ["Enviar para o Google (", toUploadPhoto.length, ")"] })] }))] })] }), _jsxs("div", { className: "p-4 bg-emerald-500/5 border border-emerald-500/20 rounded-2xl space-y-3 shadow-sm", children: [_jsxs("div", { className: "flex flex-col sm:flex-row sm:items-center justify-between gap-2", children: [_jsxs("div", { className: "flex flex-wrap items-center gap-2", children: [_jsxs("h5", { className: "font-bold text-surface-light text-xs flex items-center gap-2", children: [_jsx(MessageCircle, { className: "w-4 h-4 text-emerald-400" }), "Busca Moderada no WhatsApp (Anti-Banimento)"] }), statusBadge()] }), _jsxs("div", { className: "flex flex-wrap items-center gap-1.5 shrink-0", children: [_jsx("button", { type: "button", onClick: () => {
                                            setBridgeUrlInput(wppBridgeUrl);
                                            setEditandoBridgeUrl(prev => !prev);
                                        }, className: "p-1.5 rounded-lg text-cosmic-light hover:text-surface-light bg-cosmic-void/60 border border-cosmic-light/15 cursor-pointer", title: "Configurar URL da ponte local", children: _jsx(Settings, { className: "w-3.5 h-3.5" }) }), _jsxs("button", { type: "button", disabled: isCheckingWppStatus, onClick: () => onRefreshWppStatus(true), className: "flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-bold text-cosmic-light hover:text-surface-light bg-cosmic-void/60 border border-cosmic-light/15 cursor-pointer disabled:opacity-50", title: "Verificar status da ponte local", children: [_jsx(RefreshCw, { className: clsx("w-3 h-3", isCheckingWppStatus && "animate-spin") }), _jsx("span", { children: "Atualizar" })] }), wppStatus.online && (_jsxs("button", { type: "button", disabled: wppScanState.isScanning || isShuttingDownWpp, onClick: onShutdownWpp, className: "flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-bold text-red-300 hover:bg-red-500/15 bg-cosmic-void/60 border border-red-500/25 cursor-pointer disabled:opacity-50", title: "Encerrar o processo da ponte em segundo plano no notebook (preserva sess\u00F5es salvas)", children: [isShuttingDownWpp ? _jsx(Loader2, { className: "w-3 h-3 animate-spin" }) : _jsx(Power, { className: "w-3 h-3" }), _jsx("span", { children: "Desligar Ponte" })] }))] })] }), _jsxs("p", { className: "text-[10px] text-cosmic-light/65 flex items-center gap-1.5", children: [_jsx(Info, { className: "w-3 h-3 shrink-0 text-emerald-400/80" }), _jsx("span", { children: "A ponte roda localmente no seu notebook (sem janela preta pelo atalho invis\u00EDvel) e suporta m\u00FAltiplas contas de WhatsApp." })] }), editandoBridgeUrl && (_jsxs("div", { className: "flex flex-col sm:flex-row items-stretch sm:items-center gap-2 p-2.5 bg-cosmic-void/70 border border-cosmic-light/15 rounded-xl text-xs", children: [_jsx("span", { className: "text-[11px] text-cosmic-light shrink-0 font-bold", children: "URL da Ponte:" }), _jsx("input", { type: "text", value: bridgeUrlInput, onChange: e => setBridgeUrlInput(e.target.value), placeholder: "http://127.0.0.1:3333", className: "flex-1 bg-surface-dark border border-cosmic-light/20 rounded-lg px-2.5 py-1 text-xs text-surface-light font-mono outline-none focus:border-emerald-500" }), _jsx(Button, { variant: "secondary", size: "sm", onClick: () => {
                                    onSaveWppBridgeUrl(bridgeUrlInput);
                                    setEditandoBridgeUrl(false);
                                }, className: "text-xs", children: "Salvar URL" })] })), wppStatus.online && (_jsxs("div", { className: "p-2.5 bg-cosmic-void/55 border border-cosmic-light/10 rounded-xl space-y-2 text-xs", children: [_jsx("div", { className: "flex flex-wrap items-center justify-between gap-2", children: _jsxs("div", { className: "flex flex-wrap items-center gap-1.5", children: [_jsxs("span", { className: "text-[11px] font-bold text-cosmic-light flex items-center gap-1 mr-1", children: [_jsx(Smartphone, { className: "w-3.5 h-3.5 text-emerald-400" }), "Conta WhatsApp:"] }), perfisDisponiveis.map(p => {
                                            const ativo = p.id === wppProfile;
                                            const conectado = p.status === 'connected';
                                            return (_jsxs("button", { type: "button", disabled: wppScanState.isScanning, onClick: () => onChangeWppProfile(p.id), className: clsx("px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-50", ativo
                                                    ? "bg-emerald-500 text-surface-dark shadow-sm"
                                                    : "bg-surface-dark text-cosmic-light hover:text-surface-light border border-cosmic-light/15"), title: conectado
                                                    ? `Conectado${p.userName ? `: ${p.userName}` : ''}`
                                                    : p.hasSavedAuth
                                                        ? 'Sessão já pareada e salva no disco'
                                                        : 'Nova sessão (ainda não pareada)', children: [_jsx("span", { className: clsx("w-1.5 h-1.5 rounded-full", conectado
                                                            ? ativo
                                                                ? "bg-surface-dark"
                                                                : "bg-emerald-400"
                                                            : p.hasSavedAuth
                                                                ? ativo
                                                                    ? "bg-surface-dark/70"
                                                                    : "bg-amber-400"
                                                                : "bg-cosmic-light/40") }), _jsx("span", { children: p.id }), p.userName && (_jsxs("span", { className: clsx("text-[10px] font-normal truncate max-w-24", ativo ? "text-surface-dark/80" : "text-cosmic-light/70"), children: ["(", p.userName, ")"] }))] }, p.id));
                                        }), _jsxs("button", { type: "button", disabled: wppScanState.isScanning, onClick: () => setCriandoNovaConta(prev => !prev), className: "px-2 py-1 rounded-lg text-[11px] font-bold text-emerald-300 bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/25 flex items-center gap-1 cursor-pointer disabled:opacity-50", title: "Adicionar outra conta de WhatsApp (ex: pc, boletzao, comercial)", children: [_jsx(Plus, { className: "w-3 h-3" }), _jsx("span", { children: "Outra conta" })] })] }) }), criandoNovaConta && (_jsxs("div", { className: "flex flex-col sm:flex-row items-stretch sm:items-center gap-2 pt-1", children: [_jsx("input", { type: "text", value: novaContaInput, onChange: e => setNovaContaInput(e.target.value), onKeyDown: e => {
                                            if (e.key === 'Enter') {
                                                e.preventDefault();
                                                handleConfirmarNovaConta();
                                            }
                                        }, placeholder: "Identificador da conta (ex: pc, boletzao, chip2)...", className: "flex-1 bg-surface-dark border border-cosmic-light/20 rounded-lg px-2.5 py-1 text-xs text-surface-light outline-none focus:border-emerald-500" }), _jsxs("div", { className: "flex items-center gap-1.5", children: [_jsx(Button, { variant: "secondary", size: "sm", onClick: handleConfirmarNovaConta, className: "text-xs", children: "Selecionar Conta" }), _jsx(Button, { variant: "ghost", size: "sm", onClick: () => setCriandoNovaConta(false), className: "text-xs", children: "Cancelar" })] })] }))] })), (!wppStatus.online || wppStatus.status === 'offline') && (_jsxs("div", { className: "p-3 bg-cosmic-void/60 border border-cosmic-light/10 rounded-xl flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs", children: [_jsxs("div", { className: "space-y-1.5", children: [_jsxs("p", { className: "font-bold text-surface-light flex items-center gap-1.5", children: [_jsx(Terminal, { className: "w-3.5 h-3.5 text-emerald-400" }), "Ponte local do WhatsApp desligada (", _jsx("code", { className: "text-emerald-300 font-mono", children: wppBridgeUrl }), ")"] }), _jsxs("p", { className: "text-[11px] text-cosmic-light/80 leading-relaxed", children: ["D\u00EA dois cliques no atalho ", _jsx("strong", { children: "Iniciar Ponte WhatsApp" }), " (ou no arquivo", ' ', _jsx("code", { className: "px-1 py-0.5 rounded bg-black/50 border border-cosmic-light/15 text-emerald-300 font-mono", children: "tools/whatsapp-bridge/iniciar-ponte-invisivel.vbs" }), ") para ligar sem janela preta e clique em ", _jsx("strong", { children: "Verificar Conex\u00E3o" }), "."] })] }), _jsxs(Button, { variant: "secondary", size: "sm", disabled: isCheckingWppStatus, onClick: () => onRefreshWppStatus(true), className: "text-xs shrink-0 border-emerald-500/30 text-emerald-300 hover:bg-emerald-500/15", children: [isCheckingWppStatus ? _jsx(Loader2, { className: "w-3.5 h-3.5 animate-spin mr-1.5" }) : _jsx(RefreshCw, { className: "w-3.5 h-3.5 mr-1.5" }), "Verificar Conex\u00E3o"] })] })), wppStatus.online && (wppStatus.status === 'disconnected' || wppStatus.status === 'connecting') && (_jsxs("div", { className: "p-3 bg-cosmic-void/60 border border-cosmic-light/10 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs", children: [_jsxs("div", { className: "space-y-0.5", children: [_jsx("p", { className: "font-bold text-surface-light", children: wppStatus.status === 'connecting'
                                            ? `Iniciando conexão da conta "${wppProfile}" com o WhatsApp Web...`
                                            : `Conta "${wppProfile}" pronta para conectar ao WhatsApp` }), _jsx("p", { className: "text-[11px] text-cosmic-light/75", children: wppStatus.lastError
                                            ? `Último aviso: ${wppStatus.lastError}`
                                            : 'Se esta conta já foi pareada antes, conectará direto sem pedir QR Code; caso contrário, gerará o QR Code abaixo.' })] }), _jsxs(Button, { variant: "primary", size: "sm", disabled: isConnectingWpp || wppStatus.status === 'connecting', onClick: onConnectWpp, className: "text-xs shrink-0 bg-emerald-600 hover:bg-emerald-500 border-emerald-500/40", children: [isConnectingWpp || wppStatus.status === 'connecting' ? (_jsx(Loader2, { className: "w-3.5 h-3.5 animate-spin mr-1.5" })) : (_jsx(QrCode, { className: "w-3.5 h-3.5 mr-1.5" })), "Conectar Conta \u201C", wppProfile, "\u201D"] })] })), wppStatus.online && wppStatus.status === 'qr' && (_jsxs("div", { className: "p-4 bg-cosmic-void/70 border border-amber-500/30 rounded-xl flex flex-col sm:flex-row items-center gap-4 text-xs", children: [wppStatus.qrDataUrl ? (_jsx("div", { className: "p-2 bg-white rounded-xl shrink-0 shadow-md", children: _jsx("img", { src: wppStatus.qrDataUrl, alt: "QR Code WhatsApp", className: "w-44 h-44 object-contain" }) })) : (_jsx("div", { className: "w-44 h-44 flex items-center justify-center bg-cosmic-void rounded-xl border border-cosmic-light/15 shrink-0", children: _jsx(Loader2, { className: "w-6 h-6 text-amber-400 animate-spin" }) })), _jsxs("div", { className: "space-y-2 text-center sm:text-left", children: [_jsxs("p", { className: "font-bold text-surface-light text-sm", children: ["Escaneie o QR Code para a conta ", _jsxs("span", { className: "text-emerald-300", children: ["\u201C", wppProfile, "\u201D"] })] }), _jsxs("ol", { className: "text-[11px] text-cosmic-light/85 space-y-1 list-decimal list-inside", children: [_jsxs("li", { children: ["Abra o WhatsApp correspondente no celular \u2192 ", _jsx("strong", { children: "Dispositivos conectados" }), "."] }), _jsxs("li", { children: ["Toque em ", _jsx("strong", { children: "Conectar dispositivo" }), " e aponte para o QR Code ao lado."] }), _jsxs("li", { children: ["A sess\u00E3o ficar\u00E1 salva exclusivamente na pasta da conta ", _jsx("strong", { children: wppProfile }), "."] })] }), _jsx("p", { className: "text-[11px] text-amber-300/90", children: "Dica: use a conta de WhatsApp cujo n\u00FAmero seus contatos t\u00EAm salvo na agenda \u2014 assim at\u00E9 fotos restritas a \u201CMeus contatos\u201D aparecem." })] })] })), wppStatus.online && wppStatus.status === 'connected' && (_jsxs("div", { className: "space-y-3", children: [_jsxs("div", { className: "flex flex-wrap items-center justify-between gap-2 p-2.5 bg-cosmic-void/60 border border-emerald-500/20 rounded-xl text-xs", children: [_jsxs("div", { className: "flex items-center gap-2 text-emerald-300 font-medium", children: [_jsx(ShieldCheck, { className: "w-4 h-4 shrink-0" }), _jsxs("span", { children: ["Consultas 1 por vez com intervalo aleat\u00F3rio usando a conta ", _jsx("strong", { children: wppProfile }), "."] })] }), _jsxs("div", { className: "flex items-center gap-2 shrink-0", children: [_jsxs("button", { type: "button", disabled: wppScanState.isScanning, onClick: onDisconnectWpp, className: "flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold text-cosmic-light hover:text-surface-light bg-surface-dark border border-cosmic-light/15 cursor-pointer disabled:opacity-50", title: "Desconectar mantendo a sess\u00E3o desta conta salva para a pr\u00F3xima vez", children: [_jsx(Power, { className: "w-3 h-3" }), _jsx("span", { children: "Pausar Conta" })] }), _jsxs("button", { type: "button", disabled: wppScanState.isScanning, onClick: onLogoutWpp, className: "flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold text-red-300 hover:bg-red-500/15 bg-surface-dark border border-red-500/25 cursor-pointer disabled:opacity-50", title: "Apagar o pareamento desta conta para ler outro QR Code nela", children: [_jsx(LogOut, { className: "w-3 h-3" }), _jsx("span", { children: "Desvincular N\u00FAmero" })] })] })] }), _jsxs("div", { className: "p-3 bg-cosmic-void/60 border border-cosmic-light/15 rounded-xl space-y-2.5 text-xs", children: [_jsxs("div", { className: "flex flex-col sm:flex-row sm:items-center justify-between gap-2", children: [_jsxs("span", { className: "font-bold text-surface-light flex items-center gap-1.5 text-[11px]", children: [_jsx(UserCheck, { className: "w-3.5 h-3.5 text-et-green" }), "Busca Direcionada por Tripulantes (opcional)"] }), _jsxs("label", { className: "flex items-center gap-1.5 text-[11px] text-cosmic-light cursor-pointer select-none", children: [_jsx("input", { type: "checkbox", checked: pillsApenasSemFoto, onChange: e => setPillsApenasSemFoto(e.target.checked), className: "w-3.5 h-3.5 rounded bg-surface-dark border-cosmic-light/30 text-et-green focus:ring-et-green cursor-pointer" }), _jsx("span", { children: "Sugerir apenas sem foto" })] })] }), _jsxs("div", { className: "relative", children: [_jsx(Search, { className: "w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-cosmic-light/50" }), _jsx("input", { type: "text", value: termoPillsWpp, disabled: wppScanState.isScanning, onChange: e => setTermoPillsWpp(e.target.value), placeholder: "Digite nome, apelido ou telefone para selecionar tripulantes espec\u00EDficos...", className: "w-full bg-surface-dark/90 border border-cosmic-light/20 focus:border-et-green text-surface-light pl-8 pr-3 py-1.5 rounded-xl outline-none text-xs placeholder:text-cosmic-light/40" })] }), selecionadosBuscaWpp.size > 0 && (_jsxs("div", { className: "flex flex-wrap items-center gap-1.5 pt-0.5", children: [_jsxs("span", { className: "text-[10px] font-bold uppercase tracking-wider text-et-green mr-1", children: ["Selecionados (", selecionadosBuscaWpp.size, "):"] }), Array.from(selecionadosBuscaWpp).map(id => {
                                                const p = opcoesMapPorId.get(id);
                                                if (!p)
                                                    return null;
                                                return (_jsxs("button", { type: "button", disabled: wppScanState.isScanning, onClick: () => togglePillBuscaWpp(id), className: "inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-et-green/20 text-et-green border border-et-green/40 hover:bg-red-500/20 hover:text-red-300 hover:border-red-500/40 transition-colors cursor-pointer", title: "Clique para remover da sele\u00E7\u00E3o", children: [_jsx("span", { className: "truncate max-w-44", children: p.nome }), _jsx(X, { className: "w-3 h-3 shrink-0" })] }, id));
                                            }), _jsx("button", { type: "button", disabled: wppScanState.isScanning, onClick: () => setSelecionadosBuscaWpp(new Set()), className: "text-[10px] text-cosmic-light/70 hover:text-red-300 underline ml-1 cursor-pointer", children: "Limpar sele\u00E7\u00E3o" })] })), sugestoesPillsWpp.length > 0 ? (_jsxs("div", { className: "flex flex-wrap items-center gap-1.5", children: [_jsx("span", { className: "text-[10px] text-cosmic-light/60 mr-0.5", children: termoPillsWpp.trim() ? 'Resultados:' : 'Sem foto (clique p/ selecionar):' }), sugestoesPillsWpp.map(op => (_jsxs("button", { type: "button", disabled: wppScanState.isScanning, onClick: () => togglePillBuscaWpp(op.pessoaId), className: "inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] bg-surface-dark hover:bg-emerald-500/15 text-cosmic-light hover:text-emerald-300 border border-cosmic-light/15 hover:border-emerald-500/35 transition-colors cursor-pointer disabled:opacity-50", title: `${op.nome} — ${formatarCelular(op.phones[0] || '')}`, children: [_jsx(Plus, { className: "w-2.5 h-2.5 text-emerald-400 shrink-0" }), _jsx("span", { className: "truncate max-w-40", children: op.nome }), op.hasCurrentAvatar && (_jsx("span", { className: "text-[9px] text-amber-300/80", children: "(j\u00E1 tem foto)" }))] }, op.pessoaId)))] })) : (termoPillsWpp.trim() !== '' && (_jsxs("p", { className: "text-[11px] text-cosmic-light/55", children: ["Nenhum tripulante com telefone v\u00E1lido encontrado para \u201C", termoPillsWpp, "\u201D."] })))] }), _jsxs("div", { className: "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 text-xs", children: [_jsxs("div", { className: "space-y-1", children: [_jsx("label", { className: "text-[10px] font-bold uppercase tracking-wider text-cosmic-light/70 block", children: "Lote por rodada" }), _jsxs("select", { value: wppBatchSize, disabled: wppScanState.isScanning || selecionadosBuscaWpp.size > 0, onChange: e => onChangeWppBatchSize(Number(e.target.value)), className: "w-full bg-cosmic-void/80 border border-cosmic-light/20 rounded-xl px-3 py-1.5 text-xs text-surface-light outline-none focus:border-emerald-500 disabled:opacity-50", children: [_jsx("option", { value: 10, children: "10 tripulantes por rodada" }), _jsx("option", { value: 15, children: "15 tripulantes (Recomendado)" }), _jsx("option", { value: 25, children: "25 tripulantes por rodada" }), _jsx("option", { value: 40, children: "40 tripulantes por rodada" })] })] }), _jsxs("div", { className: "space-y-1", children: [_jsx("label", { className: "text-[10px] font-bold uppercase tracking-wider text-cosmic-light/70 block", children: "Ritmo / Intervalo" }), _jsxs("select", { value: wppRitmo, disabled: wppScanState.isScanning, onChange: e => onChangeWppRitmo(e.target.value), className: "w-full bg-cosmic-void/80 border border-cosmic-light/20 rounded-xl px-3 py-1.5 text-xs text-surface-light outline-none focus:border-emerald-500", children: [_jsx("option", { value: "seguro", children: "Ultra-seguro (6\u201312s)" }), _jsx("option", { value: "moderado", children: "Moderado (4\u20138s)" }), _jsx("option", { value: "rapido", children: "R\u00E1pido (2\u20135s)" })] })] }), _jsxs("div", { className: "flex flex-col justify-center gap-1.5 lg:col-span-2", children: [_jsxs("label", { className: "flex items-center gap-2 text-xs text-cosmic-light cursor-pointer select-none", children: [_jsx("input", { type: "checkbox", checked: apenasSemFotoNoWpp, disabled: wppScanState.isScanning || selecionadosBuscaWpp.size > 0, onChange: e => onToggleApenasSemFotoNoWpp(e.target.checked), className: "w-4 h-4 rounded bg-surface-dark border-cosmic-light/30 text-emerald-500 focus:ring-emerald-500 cursor-pointer disabled:opacity-50" }), _jsxs("span", { children: ["Fila: apenas sem foto no V&V (", totalSemFotoComTelefone, " de ", totalComTelefone, " com telefone)"] })] }), _jsxs("div", { className: "flex flex-wrap items-center gap-2", children: [_jsxs("label", { className: "flex items-center gap-2 text-xs text-cosmic-light cursor-pointer select-none", children: [_jsx("input", { type: "checkbox", checked: pularJaPesquisados, disabled: wppScanState.isScanning || selecionadosBuscaWpp.size > 0, onChange: e => onTogglePularJaPesquisados(e.target.checked), className: "w-4 h-4 rounded bg-surface-dark border-cosmic-light/30 text-emerald-500 focus:ring-emerald-500 cursor-pointer disabled:opacity-50" }), _jsxs("span", { children: ["Pular contatos j\u00E1 pesquisados (", wppPesquisadosCount, " j\u00E1 pesquisados)"] })] }), wppPesquisadosCount > 0 && (_jsxs("button", { type: "button", disabled: wppScanState.isScanning || isSyncing || isAutorizandoNovaRodada, onClick: onAutorizarNovaRodadaWpp, className: "inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-[11px] font-bold text-amber-300 bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 cursor-pointer disabled:opacity-50", children: [isAutorizandoNovaRodada && _jsx(Loader2, { className: "w-3 h-3 animate-spin" }), _jsxs("span", { children: ["Autorizar nova rodada (", wppPesquisadosCount, ")"] })] }))] })] })] }), _jsxs("div", { className: "flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1", children: [_jsx("div", { className: "text-[11px] text-cosmic-light/80", children: selecionadosBuscaWpp.size > 0 ? (_jsxs("span", { children: ["Modo direcionado ativo: ser\u00E3o consultados apenas os", ' ', _jsxs("strong", { className: "text-et-green", children: [selecionadosBuscaWpp.size, " tripulante(s)"] }), " selecionados acima."] })) : (_jsxs(_Fragment, { children: ["Eleg\u00EDveis na fila: ", _jsx("strong", { className: "text-emerald-300", children: totalElegiveisWpp }), " tripulante(s)", wppPesquisadosCount > 0 && (_jsxs("span", { className: "text-cosmic-light/65", children: [" \u2022 ", wppPesquisadosCount, " j\u00E1 pesquisado(s)"] })), ".", ' ', totalElegiveisWpp > qtdProximaRodada && (_jsxs("span", { children: ["Ser\u00E3o verificados os pr\u00F3ximos ", qtdProximaRodada, " nesta rodada."] }))] })) }), wppScanState.isScanning ? (_jsxs(Button, { variant: "secondary", size: "sm", onClick: onCancelarBuscaWhatsApp, className: "text-xs flex items-center gap-1.5 border-red-500/30 text-red-300 hover:bg-red-500/10 shrink-0", children: [_jsx(X, { className: "w-3.5 h-3.5" }), _jsx("span", { children: "Parar Busca" })] })) : selecionadosBuscaWpp.size > 0 ? (_jsxs(Button, { variant: "primary", size: "sm", disabled: isSyncing, onClick: () => {
                                            const ids = Array.from(selecionadosBuscaWpp);
                                            setSelecionadosBuscaWpp(new Set());
                                            onBuscarWhatsApp(ids);
                                        }, className: "text-xs flex items-center gap-1.5 shadow-neon-green shrink-0", children: [_jsx(UserCheck, { className: "w-3.5 h-3.5" }), _jsxs("span", { children: ["Buscar Selecionados (", selecionadosBuscaWpp.size, ")"] })] })) : (_jsxs(Button, { variant: "primary", size: "sm", disabled: isSyncing || qtdProximaRodada === 0, onClick: () => onBuscarWhatsApp(), className: "text-xs flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-500 border-emerald-500/40 shrink-0", children: [_jsx(MessageCircle, { className: "w-3.5 h-3.5" }), _jsxs("span", { children: ["Buscar Fotos da Fila (pr\u00F3ximos ", qtdProximaRodada, ")"] })] }))] }), wppScanState.isScanning && (_jsxs("div", { className: "space-y-1.5 pt-1 p-3 bg-cosmic-void/60 border border-emerald-500/20 rounded-xl", children: [_jsxs("div", { className: "flex flex-wrap items-center justify-between gap-2 text-[11px] text-emerald-300 font-medium", children: [_jsxs("span", { className: "flex items-center gap-1.5", children: [_jsx(Loader2, { className: "w-3.5 h-3.5 animate-spin shrink-0" }), _jsxs("span", { children: ["Verificando ", wppScanState.checked, " de ", wppScanState.total, " \u2022 ", wppScanState.found, " encontrada(s)", wppScanState.currentName ? ` — ${wppScanState.currentName}` : ''] })] }), _jsxs("span", { children: [progressPercent, "%"] })] }), _jsx("div", { className: "w-full h-1.5 bg-cosmic-void/80 rounded-full overflow-hidden border border-emerald-500/20", children: _jsx("div", { className: "h-full bg-emerald-400 transition-all duration-300", style: { width: `${progressPercent}%` } }) }), typeof wppScanState.waitingSeconds === 'number' && wppScanState.waitingSeconds > 0 && (_jsxs("p", { className: "text-[11px] text-cosmic-light/75", children: ["Aguardando ", wppScanState.waitingSeconds, "s para proteger o n\u00FAmero..."] }))] })), !wppScanState.isScanning && wppScanState.lastScannedAt && (_jsxs("div", { className: "text-[11px] space-y-1", children: [_jsxs("p", { className: "text-cosmic-light/75", children: ["\u00DAltima rodada: ", _jsxs("strong", { className: "text-emerald-300", children: [wppScanState.lastFoundCount, " foto(s)"] }), " encontrada(s) em", ' ', wppScanState.lastScannedTotal, " tripulante(s) verificados."] }), wppScanState.stoppedByErrors && (_jsx("p", { className: "text-amber-300 font-medium", children: "A rodada foi interrompida automaticamente ap\u00F3s 3 erros consecutivos de consulta para proteger a conta." }))] }))] }))] }), _jsxs("div", { className: "flex flex-col gap-3 p-3 bg-cosmic-void/30 border border-cosmic-light/10 rounded-2xl text-xs", children: [_jsxs("div", { className: "flex flex-col sm:flex-row items-center justify-between gap-3", children: [_jsxs("div", { className: "flex items-center gap-2 overflow-x-auto w-full sm:w-auto", children: [_jsxs("button", { type: "button", onClick: () => setFiltroStatusFoto('todas'), className: clsx("px-3 py-1.5 rounded-xl font-bold transition-all shrink-0 cursor-pointer text-xs", filtroStatusFoto === 'todas'
                                            ? "bg-et-green text-surface-dark font-extrabold shadow-sm"
                                            : "bg-surface-dark text-cosmic-light hover:text-surface-light border border-cosmic-light/10"), children: ["Todas (", toImportPhotos.length, ")"] }), _jsxs("button", { type: "button", onClick: () => setFiltroStatusFoto('sem_foto'), className: clsx("px-3 py-1.5 rounded-xl font-bold transition-all shrink-0 cursor-pointer text-xs", filtroStatusFoto === 'sem_foto'
                                            ? "bg-et-green text-surface-dark font-extrabold shadow-sm"
                                            : "bg-surface-dark text-cosmic-light hover:text-surface-light border border-cosmic-light/10"), children: ["Sem Foto no ", groupName || 'V&V', " (", qtdSemFoto, ")"] }), qtdNaoComparadas > 0 && (_jsxs("button", { type: "button", onClick: () => setFiltroStatusFoto('nao_comparadas'), className: clsx("px-3 py-1.5 rounded-xl font-bold transition-all shrink-0 cursor-pointer text-xs", filtroStatusFoto === 'nao_comparadas'
                                            ? "bg-zinc-200 text-surface-dark font-extrabold shadow-sm"
                                            : "bg-zinc-500/10 text-zinc-300 hover:text-zinc-200 border border-zinc-500/30"), children: ["N\u00E3o Comparadas (", qtdNaoComparadas, ")"] })), qtdDiferentes > 0 && (_jsxs("button", { type: "button", onClick: () => setFiltroStatusFoto('diferentes'), className: clsx("px-3 py-1.5 rounded-xl font-bold transition-all shrink-0 cursor-pointer text-xs", filtroStatusFoto === 'diferentes'
                                            ? "bg-stellar-yellow text-surface-dark font-extrabold shadow-sm"
                                            : "bg-amber-500/10 text-amber-300 hover:bg-amber-500/20 border border-amber-500/30"), children: ["Fotos Diferentes (", qtdDiferentes, ")"] })), qtdIdenticas > 0 && (_jsxs("button", { type: "button", onClick: () => setFiltroStatusFoto('identicas'), className: clsx("px-3 py-1.5 rounded-xl font-bold transition-all shrink-0 cursor-pointer text-xs", filtroStatusFoto === 'identicas'
                                            ? "bg-sky-400 text-surface-dark font-extrabold shadow-sm"
                                            : "bg-surface-dark text-sky-300/80 hover:text-sky-200 border border-sky-500/25"), children: ["Id\u00EAnticas (", qtdIdenticas, ")"] })), qtdComFoto > 0 && qtdDiferentes === 0 && qtdIdenticas === 0 && qtdNaoComparadas === 0 && (_jsxs("button", { type: "button", onClick: () => setFiltroStatusFoto('com_foto'), className: clsx("px-3 py-1.5 rounded-xl font-bold transition-all shrink-0 cursor-pointer text-xs", filtroStatusFoto === 'com_foto'
                                            ? "bg-stellar-yellow text-surface-dark font-extrabold shadow-sm"
                                            : "bg-surface-dark text-cosmic-light hover:text-surface-light border border-cosmic-light/10"), children: ["J\u00E1 Possuem Foto (", qtdComFoto, ")"] }))] }), _jsxs("div", { className: "relative w-full sm:w-64", children: [_jsx(Search, { className: "w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-cosmic-light/50" }), _jsx("input", { type: "text", value: searchFoto, onChange: e => setSearchFoto(e.target.value), placeholder: "Filtrar por nome, telefone ou CPF...", className: "w-full bg-cosmic-void/80 border border-cosmic-light/20 focus:border-et-green text-surface-light pl-8 pr-3 py-1.5 rounded-xl outline-none text-xs placeholder:text-cosmic-light/40 transition-colors" })] })] }), (qtdGoogle > 0 || qtdWhatsApp > 0) && (_jsxs("div", { className: "flex items-center gap-2 pt-2 border-t border-cosmic-light/10 overflow-x-auto", children: [_jsx("span", { className: "text-[11px] text-cosmic-light/60 font-bold uppercase tracking-wider shrink-0", children: "Fonte:" }), _jsxs("button", { type: "button", onClick: () => setFiltroFonte('todas'), className: clsx("px-2.5 py-1 rounded-lg font-bold transition-all shrink-0 cursor-pointer text-[11px]", filtroFonte === 'todas'
                                    ? "bg-cosmic-light/20 text-surface-light border border-cosmic-light/30"
                                    : "bg-surface-dark text-cosmic-light hover:text-surface-light border border-cosmic-light/10"), children: ["Todas Fontes (", toImportPhotos.length, ")"] }), qtdGoogle > 0 && (_jsxs("button", { type: "button", onClick: () => setFiltroFonte('google'), className: clsx("px-2.5 py-1 rounded-lg font-bold transition-all shrink-0 cursor-pointer text-[11px]", filtroFonte === 'google'
                                    ? "bg-et-green text-surface-dark font-extrabold"
                                    : "bg-surface-dark text-cosmic-light hover:text-surface-light border border-cosmic-light/10"), children: ["Google (", qtdGoogle, ")"] })), qtdWhatsApp > 0 && (_jsxs("button", { type: "button", onClick: () => setFiltroFonte('whatsapp'), className: clsx("px-2.5 py-1 rounded-lg font-bold transition-all shrink-0 cursor-pointer text-[11px]", filtroFonte === 'whatsapp'
                                    ? "bg-emerald-500 text-surface-dark font-extrabold"
                                    : "bg-surface-dark text-cosmic-light hover:text-surface-light border border-cosmic-light/10"), children: ["WhatsApp (", qtdWhatsApp, ")"] }))] }))] }), toImportPhotos.length === 0 ? (_jsxs("div", { className: "p-12 text-center bg-cosmic-void/25 border border-cosmic-light/10 rounded-2xl text-cosmic-light space-y-2", children: [_jsx(ImageIcon, { className: "w-10 h-10 text-cosmic-light mx-auto opacity-50" }), _jsx("p", { className: "font-bold text-surface-light text-sm", children: "Nenhuma foto dispon\u00EDvel para importa\u00E7\u00E3o no momento." }), _jsx("span", { className: "text-xs text-cosmic-light/60 block", children: isGoogleConnected
                            ? 'Nenhum contato sincronizado possui foto no Google e você pode iniciar uma busca no WhatsApp acima.'
                            : 'Ligue e conecte a ponte local do WhatsApp acima para buscar fotos por seleção ou em lote.' })] })) : fotosFiltradas.length === 0 ? (_jsxs("div", { className: "p-12 text-center bg-cosmic-void/25 border border-cosmic-light/10 rounded-2xl text-cosmic-light space-y-2", children: [_jsx(CheckCircle2, { className: "w-10 h-10 text-emerald-400 mx-auto opacity-80" }), _jsx("p", { className: "font-bold text-surface-light text-sm", children: "Nenhum contato corresponde ao filtro aplicado." })] })) : (_jsxs("div", { className: "space-y-3.5", children: [renderPaginacao(), _jsx("div", { className: "grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-3.5", children: fotosPaginadas.map(item => {
                            const isSelected = selecionadosFotos.has(item.id);
                            const isImportingThis = importingPhotoId === item.id;
                            const isWhatsApp = item.source === 'whatsapp';
                            const isIdentical = item.hasCurrentAvatar && item.diffStatus === 'identical';
                            const isDifferent = item.hasCurrentAvatar && item.diffStatus === 'different';
                            return (_jsxs("div", { className: clsx("p-3.5 bg-cosmic-void/40 border rounded-2xl space-y-3 shadow-md transition-all", isSelected
                                    ? "border-et-green bg-cosmic-void/70 ring-1 ring-et-green/40"
                                    : isDifferent
                                        ? "border-amber-500/35 hover:border-amber-400/60"
                                        : isIdentical
                                            ? "border-cosmic-light/10 opacity-75 hover:opacity-100"
                                            : "border-cosmic-light/10 hover:border-cosmic-light/25"), children: [_jsxs("div", { className: "flex items-start justify-between gap-2", children: [_jsxs("div", { className: "flex items-center gap-2.5 min-w-0", children: [_jsx("button", { type: "button", onClick: () => toggleSelecionarFoto(item.id), className: "text-cosmic-light hover:text-et-green transition-colors cursor-pointer", children: isSelected ? (_jsx(CheckSquare, { className: "w-4 h-4 text-et-green" })) : (_jsx(Square, { className: "w-4 h-4 text-cosmic-light/50" })) }), _jsxs("div", { className: "min-w-0", children: [_jsxs("span", { className: "font-bold text-surface-light text-xs block truncate", title: item.pessoa.nome || item.pessoa.full_name, children: [item.pessoa.nome || item.pessoa.full_name || 'Sem nome', (item.pessoa.apelido || item.pessoa.nickname) && (_jsxs("span", { className: "text-cosmic-light/70 font-normal ml-1", children: ["(", item.pessoa.apelido || item.pessoa.nickname, ")"] }))] }), _jsx("span", { className: "text-[10px] text-cosmic-light/70 block truncate font-mono", children: item.pessoa.cpf || item.pessoa.cpf_cnpj ? mascaraCPFouCNPJ(item.pessoa.cpf || item.pessoa.cpf_cnpj) : 'Sem documento' }), isWhatsApp && item.sourcePhone && (_jsx("span", { className: "text-[10px] text-emerald-300/90 block truncate font-mono", children: formatarCelular(item.sourcePhone) }))] })] }), renderDiffBadge(item)] }), _jsxs("div", { className: "flex items-center justify-between bg-cosmic-void/60 p-2.5 rounded-xl border border-cosmic-light/10 gap-3", children: [_jsxs("div", { className: "flex items-center gap-2.5 min-w-0", children: [_jsx(Avatar, { url: item.currentAvatarUrl || null, fallback: item.pessoa.nome || item.pessoa.full_name || 'Contato', size: "md" }), _jsxs("div", { className: "min-w-0", children: [_jsxs("span", { className: "text-[9px] font-bold text-cosmic-light/60 uppercase tracking-wider block", children: ["No ", groupName || 'V&V'] }), _jsx("span", { className: "text-[11px] font-medium text-surface-light truncate block", children: item.hasCurrentAvatar ? 'Foto atual' : 'Avatar padrão' })] })] }), _jsx(ArrowRight, { className: "w-4 h-4 text-cosmic-light/40 shrink-0" }), _jsxs("div", { className: "flex items-center gap-2.5 min-w-0", children: [_jsxs("div", { className: clsx("w-10 h-10 rounded-full overflow-hidden border-2 bg-cosmic-void shrink-0 shadow-sm relative", isWhatsApp ? "border-emerald-400/60" : "border-et-green/60"), children: [_jsx("img", { src: item.photoUrl, alt: item.pessoa.nome || item.pessoa.full_name || 'Contato', referrerPolicy: "no-referrer", className: "w-full h-full object-cover", onError: e => {
                                                                    e.currentTarget.style.display = 'none';
                                                                } }), _jsx("span", { className: clsx("absolute -bottom-0.5 -right-0.5 text-[7px] font-bold px-1 rounded-full", isWhatsApp ? "bg-emerald-500 text-surface-dark" : "bg-et-green text-surface-dark"), children: isWhatsApp ? 'W' : 'G' })] }), _jsxs("div", { className: "min-w-0", children: [_jsx("span", { className: clsx("text-[9px] font-bold uppercase tracking-wider block", isWhatsApp ? "text-emerald-400" : "text-et-green"), children: isWhatsApp ? 'No WhatsApp' : 'No Google' }), _jsx("span", { className: "text-[11px] font-medium text-surface-light truncate block", children: isIdentical ? 'Mesma imagem' : isDifferent ? 'Imagem nova' : 'Foto Real' })] })] })] }), _jsxs("div", { className: "flex items-center justify-end gap-2 pt-1", children: [onCompararHashes && item.hasCurrentAvatar && item.diffStatus === 'not_checked' && (_jsxs(Button, { variant: "ghost", size: "sm", disabled: isSyncing || wppScanState.isScanning || Boolean(isComparingHashes), onClick: () => onCompararHashes([item]), className: "text-xs py-1 px-2.5 text-sky-400 hover:text-sky-300 hover:bg-sky-500/10 border border-sky-500/25", title: "Comparar hash visual desta foto com o avatar atual", children: [_jsx(Search, { className: "w-3.5 h-3.5 mr-1" }), "Comparar"] })), isWhatsApp && (_jsxs(Button, { variant: "ghost", size: "sm", disabled: isSyncing || wppScanState.isScanning || Boolean(isImportingThis), onClick: () => onDescartarFoto(item), className: "text-xs py-1 px-2.5 text-cosmic-light hover:text-red-300 hover:bg-red-500/10", title: "Descartar esta foto encontrada no WhatsApp", children: [_jsx(X, { className: "w-3.5 h-3.5 mr-1" }), "Descartar"] })), _jsx(Button, { variant: "outline", size: "sm", disabled: isSyncing || wppScanState.isScanning || Boolean(isImportingThis), onClick: () => onImportarFotoUnitaria(item), className: clsx("text-xs py-1 px-3", isIdentical
                                                    ? "opacity-75 hover:opacity-100"
                                                    : item.hasCurrentAvatar
                                                        ? "hover:border-amber-400 hover:text-amber-400"
                                                        : "hover:border-et-green hover:text-et-green"), children: isImportingThis ? (_jsxs(_Fragment, { children: [_jsx(Loader2, { className: "w-3.5 h-3.5 animate-spin mr-1" }), "Salvando foto..."] })) : (_jsxs(_Fragment, { children: [_jsx(Download, { className: "w-3.5 h-3.5 mr-1" }), isIdentical
                                                            ? 'Reenviar Mesmo Assim'
                                                            : item.hasCurrentAvatar
                                                                ? 'Substituir Foto Atual'
                                                                : 'Importar Foto'] })) })] })] }, item.id));
                        }) }), renderPaginacao()] }))] }));
};
//# sourceMappingURL=TabFotos.js.map