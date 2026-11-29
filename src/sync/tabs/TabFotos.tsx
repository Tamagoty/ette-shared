// src/pages/pessoas/components/googleSync/tabs/TabFotos.tsx
import React, { useState, useMemo, useEffect } from 'react';
import {
  Camera, CheckSquare, Square, Download, Upload,
  Loader2, CheckCircle2, Image as ImageIcon, Search, ShieldAlert, ArrowRight,
  MessageCircle, RefreshCw, QrCode, Power, LogOut, Settings, ShieldCheck, X, Terminal, Info,
  Smartphone, Plus, Sparkles, UserCheck, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight
} from 'lucide-react';
import { clsx } from 'clsx';
import { mascaraCPFouCNPJ, formatarCelular } from '../../utils/index.js';
import Avatar from '../../ui/Avatar.js';
import Button from '../../ui/Button.js';
import {
  normalizarPerfilWpp,
  type WhatsAppBridgeStatus,
  type WhatsAppRitmo,
} from '../services/whatsappPhotoService.js';
import type {
  ContactPhotoSyncItem,
  WhatsAppScanState,
  WhatsAppSelectablePerson,
} from '../types.js';

export type { WhatsAppRitmo };

type FiltroStatusFoto = 'todas' | 'sem_foto' | 'diferentes' | 'identicas' | 'nao_comparadas' | 'com_foto';

interface TabFotosProps {
  toImportPhotos: ContactPhotoSyncItem[];
  toUploadPhoto: Array<{ resourceName: string; avatarUrl: string }>;
  isSyncing: boolean;
  importingPhotoId: string | null;
  isGoogleConnected: boolean;
  appName?: string;
  groupName?: string;
  entityLabel?: string;
  onCompararHashes?: (itens: ContactPhotoSyncItem[]) => Promise<void>;
  isComparingHashes?: boolean;
  wppBridgeUrl: string;
  onSaveWppBridgeUrl: (url: string) => void;
  wppProfile: string;
  onChangeWppProfile: (profile: string) => void;
  wppStatus: WhatsAppBridgeStatus;
  isCheckingWppStatus: boolean;
  isConnectingWpp: boolean;
  isShuttingDownWpp: boolean;
  onRefreshWppStatus: (manual?: boolean) => void;
  onConnectWpp: () => void;
  onDisconnectWpp: () => void;
  onLogoutWpp: () => void;
  onShutdownWpp: () => void;
  wppScanState: WhatsAppScanState;
  wppBatchSize: number;
  onChangeWppBatchSize: (size: number) => void;
  wppRitmo: WhatsAppRitmo;
  onChangeWppRitmo: (ritmo: WhatsAppRitmo) => void;
  apenasSemFotoNoWpp: boolean;
  onToggleApenasSemFotoNoWpp: (checked: boolean) => void;
  pularJaPesquisados: boolean;
  onTogglePularJaPesquisados: (checked: boolean) => void;
  wppPesquisadosCount: number;
  isAutorizandoNovaRodada: boolean;
  onAutorizarNovaRodadaWpp: () => void;
  totalComTelefone: number;
  totalSemFotoComTelefone: number;
  totalElegiveisWpp: number;
  opcoesBuscaWpp: WhatsAppSelectablePerson[];
  onBuscarWhatsApp: (idsEspecificos?: string[]) => void;
  onCancelarBuscaWhatsApp: () => void;
  onImportarFotoUnitaria: (item: ContactPhotoSyncItem) => Promise<void>;
  onImportarFotosEmLote: (itens: ContactPhotoSyncItem[]) => Promise<void>;
  onDescartarFoto: (item: ContactPhotoSyncItem) => void;
  onExportarFotosGoogle: () => Promise<void>;
}

export const TabFotos: React.FC<TabFotosProps> = ({
  toImportPhotos,
  toUploadPhoto,
  isSyncing,
  importingPhotoId,
  isGoogleConnected,
  appName = 'Vai e Volta',
  groupName = 'V&V',
  entityLabel = 'Tripulante',
  onCompararHashes,
  isComparingHashes = false,
  wppBridgeUrl,
  onSaveWppBridgeUrl,
  wppProfile,
  onChangeWppProfile,
  wppStatus,
  isCheckingWppStatus,
  isConnectingWpp,
  isShuttingDownWpp,
  onRefreshWppStatus,
  onConnectWpp,
  onDisconnectWpp,
  onLogoutWpp,
  onShutdownWpp,
  wppScanState,
  wppBatchSize,
  onChangeWppBatchSize,
  wppRitmo,
  onChangeWppRitmo,
  apenasSemFotoNoWpp,
  onToggleApenasSemFotoNoWpp,
  pularJaPesquisados,
  onTogglePularJaPesquisados,
  wppPesquisadosCount,
  isAutorizandoNovaRodada,
  onAutorizarNovaRodadaWpp,
  totalComTelefone,
  totalSemFotoComTelefone,
  totalElegiveisWpp,
  opcoesBuscaWpp,
  onBuscarWhatsApp,
  onCancelarBuscaWhatsApp,
  onImportarFotoUnitaria,
  onImportarFotosEmLote,
  onDescartarFoto,
  onExportarFotosGoogle,
}) => {
  const [filtroStatusFoto, setFiltroStatusFoto] = useState<FiltroStatusFoto>('todas');
  const [filtroFonte, setFiltroFonte] = useState<'todas' | 'google' | 'whatsapp'>('todas');
  const [searchFoto, setSearchFoto] = useState('');
  const [selecionadosFotos, setSelecionadosFotos] = useState<Set<string>>(new Set());
  const [editandoBridgeUrl, setEditandoBridgeUrl] = useState(false);
  const [bridgeUrlInput, setBridgeUrlInput] = useState(wppBridgeUrl);

  // Estados de múltiplas contas WhatsApp
  const [criandoNovaConta, setCriandoNovaConta] = useState(false);
  const [novaContaInput, setNovaContaInput] = useState('');

  // Estados da busca direcionada por Pills
  const [termoPillsWpp, setTermoPillsWpp] = useState('');
  const [pillsApenasSemFoto, setPillsApenasSemFoto] = useState(true);
  const [selecionadosBuscaWpp, setSelecionadosBuscaWpp] = useState<Set<string>>(new Set());

  const perfisDisponiveis = useMemo(() => {
    const map = new Map<string, { id: string; hasSavedAuth: boolean; status: string; userName?: string }>();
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
    const m = new Map<string, WhatsAppSelectablePerson>();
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

  const togglePillBuscaWpp = (pessoaId: string) => {
    setSelecionadosBuscaWpp(prev => {
      const next = new Set(prev);
      if (next.has(pessoaId)) next.delete(pessoaId);
      else next.add(pessoaId);
      return next;
    });
  };

  const qtdGoogle = useMemo(
    () => toImportPhotos.filter(item => item.source === 'google').length,
    [toImportPhotos]
  );
  const qtdWhatsApp = useMemo(
    () => toImportPhotos.filter(item => item.source === 'whatsapp').length,
    [toImportPhotos]
  );

  const qtdSemFoto = useMemo(
    () => toImportPhotos.filter(p => !p.hasCurrentAvatar).length,
    [toImportPhotos]
  );
  const qtdComFoto = useMemo(
    () => toImportPhotos.filter(p => p.hasCurrentAvatar).length,
    [toImportPhotos]
  );
  const qtdDiferentes = useMemo(
    () => toImportPhotos.filter(p => p.hasCurrentAvatar && p.diffStatus === 'different').length,
    [toImportPhotos]
  );
  const qtdIdenticas = useMemo(
    () => toImportPhotos.filter(p => p.hasCurrentAvatar && p.diffStatus === 'identical').length,
    [toImportPhotos]
  );
  const qtdNaoComparadas = useMemo(
    () => toImportPhotos.filter(p => p.hasCurrentAvatar && p.diffStatus === 'not_checked').length,
    [toImportPhotos]
  );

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
    } else if (filtroStatusFoto === 'com_foto') {
      list = list.filter(item => item.hasCurrentAvatar);
    } else if (filtroStatusFoto === 'diferentes') {
      list = list.filter(item => item.hasCurrentAvatar && item.diffStatus === 'different');
    } else if (filtroStatusFoto === 'identicas') {
      list = list.filter(item => item.hasCurrentAvatar && item.diffStatus === 'identical');
    } else if (filtroStatusFoto === 'nao_comparadas') {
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
    return fotosPaginadas.filter(
      item => item.hasCurrentAvatar && item.diffStatus === 'not_checked'
    );
  }, [fotosPaginadas]);

  // Na seleção em massa, evita marcar fotos idênticas (a não ser que o filtro ativo seja 'identicas')
  const alvosSelecionaveis = useMemo(() => {
    if (filtroStatusFoto === 'identicas') return fotosFiltradas;
    return fotosFiltradas.filter(i => i.diffStatus !== 'identical');
  }, [fotosFiltradas, filtroStatusFoto]);

  const todosAlvosMarcados =
    alvosSelecionaveis.length > 0 && alvosSelecionaveis.every(i => selecionadosFotos.has(i.id));

  const toggleSelecionarTodas = () => {
    if (todosAlvosMarcados) {
      setSelecionadosFotos(new Set());
    } else {
      setSelecionadosFotos(new Set(alvosSelecionaveis.map(i => i.id)));
    }
  };

  const toggleSelecionarFoto = (itemId: string) => {
    setSelecionadosFotos(prev => {
      const next = new Set(prev);
      if (next.has(itemId)) next.delete(itemId);
      else next.add(itemId);
      return next;
    });
  };

  const itensRecomendadosLote = useMemo(
    () => fotosFiltradas.filter(i => !i.hasCurrentAvatar || i.diffStatus === 'different'),
    [fotosFiltradas]
  );

  const qtdProximaRodada = Math.min(wppBatchSize, totalElegiveisWpp);
  const progressPercent =
    wppScanState.total > 0
      ? Math.min(100, Math.round((wppScanState.checked / wppScanState.total) * 100))
      : 0;

  const handleConfirmarNovaConta = () => {
    const limpo = normalizarPerfilWpp(novaContaInput);
    if (!limpo) return;
    onChangeWppProfile(limpo);
    setNovaContaInput('');
    setCriandoNovaConta(false);
  };

  const statusBadge = () => {
    if (!wppStatus.online || wppStatus.status === 'offline') {
      return (
        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-cosmic-light/10 text-cosmic-light border border-cosmic-light/20">
          Ponte Offline
        </span>
      );
    }
    if (wppStatus.status === 'connected') {
      return (
        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 flex items-center gap-1">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
          Conectado ({wppProfile}){wppStatus.user?.name ? `: ${wppStatus.user.name}` : ''}
        </span>
      );
    }
    if (wppStatus.status === 'qr') {
      return (
        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/15 text-amber-300 border border-amber-500/30">
          Aguardando QR Code ({wppProfile})
        </span>
      );
    }
    if (wppStatus.status === 'connecting') {
      return (
        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-sky-500/15 text-sky-300 border border-sky-500/30">
          Conectando ({wppProfile})...
        </span>
      );
    }
    return (
      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-zinc-500/15 text-zinc-300 border border-zinc-500/30">
        Conta &ldquo;{wppProfile}&rdquo; desconectada
      </span>
    );
  };

  const renderDiffBadge = (item: ContactPhotoSyncItem) => {
    const nomeSistema = groupName || 'V&V';

    if (!item.hasCurrentAvatar) {
      return (
        <span className="px-2 py-0.5 rounded-md bg-emerald-500/20 text-emerald-300 text-[9px] font-bold border border-emerald-500/40 shrink-0">
          Sem foto no {nomeSistema}
        </span>
      );
    }
    if (item.diffStatus === 'not_checked') {
      return (
        <span
          className="px-2 py-0.5 rounded-md bg-zinc-500/15 text-zinc-300 text-[9px] font-bold border border-zinc-500/30 shrink-0 flex items-center gap-1"
          title="Hash visual ainda não comparado. Clique em 'Comparar' para verificar se a foto mudou."
        >
          Aguardando comparação
        </span>
      );
    }
    if (item.diffStatus === 'checking') {
      return (
        <span className="px-2 py-0.5 rounded-md bg-sky-500/15 text-sky-300 text-[9px] font-bold border border-sky-500/35 shrink-0 flex items-center gap-1">
          <Loader2 className="w-2.5 h-2.5 animate-spin" /> Comparando hash...
        </span>
      );
    }
    if (item.diffStatus === 'identical') {
      return (
        <span
          className="px-2 py-0.5 rounded-md bg-sky-500/15 text-sky-300 text-[9px] font-bold border border-sky-500/30 shrink-0 flex items-center gap-1"
          title={`O hash visual indica que esta foto é a mesma já cadastrada no ${nomeSistema}`}
        >
          <CheckCircle2 size={10} />
          Idêntica à atual{typeof item.diffSimilarity === 'number' ? ` (${item.diffSimilarity}%)` : ''}
        </span>
      );
    }
    if (item.diffStatus === 'different') {
      return (
        <span
          className="px-2 py-0.5 rounded-md bg-amber-500/20 text-amber-300 text-[9px] font-bold border border-amber-500/45 shrink-0 flex items-center gap-1"
          title={`O hash visual detectou que esta foto é diferente da cadastrada atualmente no ${nomeSistema}`}
        >
          <Sparkles size={10} />
          Foto diferente{typeof item.diffSimilarity === 'number' ? ` (${item.diffSimilarity}% similar)` : ''}
        </span>
      );
    }
    return (
      <span className="px-2 py-0.5 rounded-md bg-amber-500/20 text-amber-300 text-[9px] font-bold border border-amber-500/40 shrink-0 flex items-center gap-1">
        <ShieldAlert size={10} /> Substituir foto atual
      </span>
    );
  };

  const renderPaginacao = () => {
    if (fotosFiltradas.length === 0) return null;

    const inicioIdx = (paginaValida - 1) * itensPorPagina + 1;
    const fimIdx = Math.min(paginaValida * itensPorPagina, fotosFiltradas.length);

    return (
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 p-3 bg-cosmic-void/40 border border-cosmic-light/10 rounded-2xl text-xs">
        <div className="flex items-center gap-2 text-cosmic-light">
          <span>
            Exibindo <strong className="text-surface-light">{inicioIdx}–{fimIdx}</strong> de{' '}
            <strong className="text-surface-light">{fotosFiltradas.length}</strong> contatos
          </span>
          <span className="text-cosmic-light/40">•</span>
          <div className="flex items-center gap-1.5">
            <span>Por pág:</span>
            <select
              value={itensPorPagina}
              onChange={e => {
                setItensPorPagina(Number(e.target.value));
                setPaginaAtual(1);
              }}
              className="bg-surface-dark border border-cosmic-light/20 rounded-lg px-2 py-1 text-xs text-surface-light outline-none focus:border-et-green cursor-pointer"
            >
              <option value={12}>12</option>
              <option value={24}>24</option>
              <option value={48}>48</option>
              <option value={96}>96</option>
            </select>
          </div>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            disabled={paginaValida <= 1}
            onClick={() => setPaginaAtual(1)}
            className="p-1.5 rounded-lg text-cosmic-light hover:text-surface-light hover:bg-cosmic-light/10 disabled:opacity-30 disabled:pointer-events-none cursor-pointer"
            title="Primeira página"
          >
            <ChevronsLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            disabled={paginaValida <= 1}
            onClick={() => setPaginaAtual(prev => Math.max(1, prev - 1))}
            className="p-1.5 rounded-lg text-cosmic-light hover:text-surface-light hover:bg-cosmic-light/10 disabled:opacity-30 disabled:pointer-events-none cursor-pointer"
            title="Página anterior"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <span className="px-3 py-1 text-xs font-medium text-surface-light">
            Página <strong className="text-et-green">{paginaValida}</strong> de <strong>{totalPaginas}</strong>
          </span>

          <button
            type="button"
            disabled={paginaValida >= totalPaginas}
            onClick={() => setPaginaAtual(prev => Math.min(totalPaginas, prev + 1))}
            className="p-1.5 rounded-lg text-cosmic-light hover:text-surface-light hover:bg-cosmic-light/10 disabled:opacity-30 disabled:pointer-events-none cursor-pointer"
            title="Próxima página"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
          <button
            type="button"
            disabled={paginaValida >= totalPaginas}
            onClick={() => setPaginaAtual(totalPaginas)}
            className="p-1.5 rounded-lg text-cosmic-light hover:text-surface-light hover:bg-cosmic-light/10 disabled:opacity-30 disabled:pointer-events-none cursor-pointer"
            title="Última página"
          >
            <ChevronsRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-4">
      {/* BARRA SUPERIOR: KPI E AÇÕES EM LOTE */}
      <div className="p-4 bg-cosmic-void/40 border border-cosmic-light/10 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-md">
        <div>
          <h4 className="font-bold text-surface-light text-sm flex items-center gap-2">
            <Camera className="w-4 h-4 text-et-green" />
            Central de Fotos — {appName || 'Ettê'} ({toImportPhotos.length})
          </h4>
          <p className="text-xs text-cosmic-light/70 mt-0.5">
            Sincronize avatares de {entityLabel.toLowerCase()}s do Google e do WhatsApp com comparativo inteligente sob demanda de hash visual. Fotos antigas no storage são limpas automaticamente.
          </p>
        </div>

        {/* AÇÕES EM LOTE */}
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {onCompararHashes && itensPaginaPendentes.length > 0 && (
            <Button
              variant="outline"
              size="sm"
              disabled={isSyncing || Boolean(isComparingHashes)}
              onClick={() => onCompararHashes(itensPaginaPendentes)}
              className="text-xs flex items-center gap-1.5 border-sky-500/35 text-sky-300 hover:bg-sky-500/15"
              title="Baixar e comparar hashes das fotos da página atual que possuem foto"
            >
              {isComparingHashes ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Search className="w-3.5 h-3.5 text-sky-400" />
              )}
              <span>Comparar Hashes Desta Página ({itensPaginaPendentes.length})</span>
            </Button>
          )}

          {alvosSelecionaveis.length > 0 && (
            <Button
              variant="secondary"
              size="sm"
              onClick={toggleSelecionarTodas}
              className="text-xs flex items-center gap-1.5"
            >
              {todosAlvosMarcados ? (
                <CheckSquare className="w-3.5 h-3.5 text-et-green" />
              ) : (
                <Square className="w-3.5 h-3.5" />
              )}
              <span>{todosAlvosMarcados ? 'Desmarcar Todos' : 'Selecionar Úteis'}</span>
            </Button>
          )}

          <Button
            variant="primary"
            size="sm"
            disabled={
              isSyncing ||
              wppScanState.isScanning ||
              (selecionadosFotos.size === 0 && itensRecomendadosLote.length === 0)
            }
            onClick={() => {
              const itens =
                selecionadosFotos.size > 0
                  ? fotosFiltradas.filter(i => selecionadosFotos.has(i.id))
                  : itensRecomendadosLote;
              onImportarFotosEmLote(itens);
            }}
            className="text-xs flex items-center gap-1.5 shadow-neon-green"
          >
            {isSyncing ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Download className="w-3.5 h-3.5" />
            )}
            <span>
              {selecionadosFotos.size > 0
                ? `Importar Selecionadas (${selecionadosFotos.size})`
                : qtdDiferentes > 0
                  ? `Importar Novas + Diferentes (${itensRecomendadosLote.length})`
                  : `Importar Sem Foto (${qtdSemFoto})`}
            </span>
          </Button>

          {isGoogleConnected && toUploadPhoto.length > 0 && (
            <Button
              variant="outline"
              size="sm"
              disabled={isSyncing}
              onClick={onExportarFotosGoogle}
              className="text-xs flex items-center gap-1.5"
              title="Enviar fotos cadastradas no V&V para os contatos no Google"
            >
              <Upload className="w-3.5 h-3.5 text-stellar-yellow" />
              <span>Enviar para o Google ({toUploadPhoto.length})</span>
            </Button>
          )}
        </div>
      </div>

      {/* PAINEL DE BUSCA MODERADA NO WHATSAPP */}
      <div className="p-4 bg-emerald-500/5 border border-emerald-500/20 rounded-2xl space-y-3 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <h5 className="font-bold text-surface-light text-xs flex items-center gap-2">
              <MessageCircle className="w-4 h-4 text-emerald-400" />
              Busca Moderada no WhatsApp (Anti-Banimento)
            </h5>
            {statusBadge()}
          </div>

          <div className="flex flex-wrap items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => {
                setBridgeUrlInput(wppBridgeUrl);
                setEditandoBridgeUrl(prev => !prev);
              }}
              className="p-1.5 rounded-lg text-cosmic-light hover:text-surface-light bg-cosmic-void/60 border border-cosmic-light/15 cursor-pointer"
              title="Configurar URL da ponte local"
            >
              <Settings className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              disabled={isCheckingWppStatus}
              onClick={() => onRefreshWppStatus(true)}
              className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-bold text-cosmic-light hover:text-surface-light bg-cosmic-void/60 border border-cosmic-light/15 cursor-pointer disabled:opacity-50"
              title="Verificar status da ponte local"
            >
              <RefreshCw className={clsx("w-3 h-3", isCheckingWppStatus && "animate-spin")} />
              <span>Atualizar</span>
            </button>
            {wppStatus.online && (
              <button
                type="button"
                disabled={wppScanState.isScanning || isShuttingDownWpp}
                onClick={onShutdownWpp}
                className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-bold text-red-300 hover:bg-red-500/15 bg-cosmic-void/60 border border-red-500/25 cursor-pointer disabled:opacity-50"
                title="Encerrar o processo da ponte em segundo plano no notebook (preserva sessões salvas)"
              >
                {isShuttingDownWpp ? <Loader2 className="w-3 h-3 animate-spin" /> : <Power className="w-3 h-3" />}
                <span>Desligar Ponte</span>
              </button>
            )}
          </div>
        </div>

        <p className="text-[10px] text-cosmic-light/65 flex items-center gap-1.5">
          <Info className="w-3 h-3 shrink-0 text-emerald-400/80" />
          <span>
            A ponte roda localmente no seu notebook (sem janela preta pelo atalho invisível) e suporta múltiplas contas de WhatsApp.
          </span>
        </p>

        {editandoBridgeUrl && (
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 p-2.5 bg-cosmic-void/70 border border-cosmic-light/15 rounded-xl text-xs">
            <span className="text-[11px] text-cosmic-light shrink-0 font-bold">URL da Ponte:</span>
            <input
              type="text"
              value={bridgeUrlInput}
              onChange={e => setBridgeUrlInput(e.target.value)}
              placeholder="http://127.0.0.1:3333"
              className="flex-1 bg-surface-dark border border-cosmic-light/20 rounded-lg px-2.5 py-1 text-xs text-surface-light font-mono outline-none focus:border-emerald-500"
            />
            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                onSaveWppBridgeUrl(bridgeUrlInput);
                setEditandoBridgeUrl(false);
              }}
              className="text-xs"
            >
              Salvar URL
            </Button>
          </div>
        )}

        {/* SELETOR DE MÚLTIPLAS CONTAS / SESSÕES WHATSAPP */}
        {wppStatus.online && (
          <div className="p-2.5 bg-cosmic-void/55 border border-cosmic-light/10 rounded-xl space-y-2 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-[11px] font-bold text-cosmic-light flex items-center gap-1 mr-1">
                  <Smartphone className="w-3.5 h-3.5 text-emerald-400" />
                  Conta WhatsApp:
                </span>

                {perfisDisponiveis.map(p => {
                  const ativo = p.id === wppProfile;
                  const conectado = p.status === 'connected';
                  return (
                    <button
                      key={p.id}
                      type="button"
                      disabled={wppScanState.isScanning}
                      onClick={() => onChangeWppProfile(p.id)}
                      className={clsx(
                        "px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-50",
                        ativo
                          ? "bg-emerald-500 text-surface-dark shadow-sm"
                          : "bg-surface-dark text-cosmic-light hover:text-surface-light border border-cosmic-light/15"
                      )}
                      title={
                        conectado
                          ? `Conectado${p.userName ? `: ${p.userName}` : ''}`
                          : p.hasSavedAuth
                            ? 'Sessão já pareada e salva no disco'
                            : 'Nova sessão (ainda não pareada)'
                      }
                    >
                      <span
                        className={clsx(
                          "w-1.5 h-1.5 rounded-full",
                          conectado
                            ? ativo
                              ? "bg-surface-dark"
                              : "bg-emerald-400"
                            : p.hasSavedAuth
                              ? ativo
                                ? "bg-surface-dark/70"
                                : "bg-amber-400"
                              : "bg-cosmic-light/40"
                        )}
                      />
                      <span>{p.id}</span>
                      {p.userName && (
                        <span className={clsx("text-[10px] font-normal truncate max-w-24", ativo ? "text-surface-dark/80" : "text-cosmic-light/70")}>
                          ({p.userName})
                        </span>
                      )}
                    </button>
                  );
                })}

                <button
                  type="button"
                  disabled={wppScanState.isScanning}
                  onClick={() => setCriandoNovaConta(prev => !prev)}
                  className="px-2 py-1 rounded-lg text-[11px] font-bold text-emerald-300 bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/25 flex items-center gap-1 cursor-pointer disabled:opacity-50"
                  title="Adicionar outra conta de WhatsApp (ex: pc, boletzao, comercial)"
                >
                  <Plus className="w-3 h-3" />
                  <span>Outra conta</span>
                </button>
              </div>
            </div>

            {criandoNovaConta && (
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 pt-1">
                <input
                  type="text"
                  value={novaContaInput}
                  onChange={e => setNovaContaInput(e.target.value)}
                  onKeyDown={e => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleConfirmarNovaConta();
                    }
                  }}
                  placeholder="Identificador da conta (ex: pc, boletzao, chip2)..."
                  className="flex-1 bg-surface-dark border border-cosmic-light/20 rounded-lg px-2.5 py-1 text-xs text-surface-light outline-none focus:border-emerald-500"
                />
                <div className="flex items-center gap-1.5">
                  <Button variant="secondary" size="sm" onClick={handleConfirmarNovaConta} className="text-xs">
                    Selecionar Conta
                  </Button>
                  <Button variant="ghost" size="sm" onClick={() => setCriandoNovaConta(false)} className="text-xs">
                    Cancelar
                  </Button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ESTADO: OFFLINE */}
        {(!wppStatus.online || wppStatus.status === 'offline') && (
          <div className="p-3 bg-cosmic-void/60 border border-cosmic-light/10 rounded-xl flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs">
            <div className="space-y-1.5">
              <p className="font-bold text-surface-light flex items-center gap-1.5">
                <Terminal className="w-3.5 h-3.5 text-emerald-400" />
                Ponte local do WhatsApp desligada (<code className="text-emerald-300 font-mono">{wppBridgeUrl}</code>)
              </p>
              <p className="text-[11px] text-cosmic-light/80 leading-relaxed">
                Dê dois cliques no atalho <strong>Iniciar Ponte WhatsApp</strong> (ou no arquivo{' '}
                <code className="px-1 py-0.5 rounded bg-black/50 border border-cosmic-light/15 text-emerald-300 font-mono">
                  tools/whatsapp-bridge/iniciar-ponte-invisivel.vbs
                </code>
                ) para ligar sem janela preta e clique em <strong>Verificar Conexão</strong>.
              </p>
            </div>
            <Button
              variant="secondary"
              size="sm"
              disabled={isCheckingWppStatus}
              onClick={() => onRefreshWppStatus(true)}
              className="text-xs shrink-0 border-emerald-500/30 text-emerald-300 hover:bg-emerald-500/15"
            >
              {isCheckingWppStatus ? <Loader2 className="w-3.5 h-3.5 animate-spin mr-1.5" /> : <RefreshCw className="w-3.5 h-3.5 mr-1.5" />}
              Verificar Conexão
            </Button>
          </div>
        )}

        {/* ESTADO: ONLINE E DESCONECTADO / CONECTANDO */}
        {wppStatus.online && (wppStatus.status === 'disconnected' || wppStatus.status === 'connecting') && (
          <div className="p-3 bg-cosmic-void/60 border border-cosmic-light/10 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
            <div className="space-y-0.5">
              <p className="font-bold text-surface-light">
                {wppStatus.status === 'connecting'
                  ? `Iniciando conexão da conta "${wppProfile}" com o WhatsApp Web...`
                  : `Conta "${wppProfile}" pronta para conectar ao WhatsApp`}
              </p>
              <p className="text-[11px] text-cosmic-light/75">
                {wppStatus.lastError
                  ? `Último aviso: ${wppStatus.lastError}`
                  : 'Se esta conta já foi pareada antes, conectará direto sem pedir QR Code; caso contrário, gerará o QR Code abaixo.'}
              </p>
            </div>
            <Button
              variant="primary"
              size="sm"
              disabled={isConnectingWpp || wppStatus.status === 'connecting'}
              onClick={onConnectWpp}
              className="text-xs shrink-0 bg-emerald-600 hover:bg-emerald-500 border-emerald-500/40"
            >
              {isConnectingWpp || wppStatus.status === 'connecting' ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin mr-1.5" />
              ) : (
                <QrCode className="w-3.5 h-3.5 mr-1.5" />
              )}
              Conectar Conta &ldquo;{wppProfile}&rdquo;
            </Button>
          </div>
        )}

        {/* ESTADO: QR CODE */}
        {wppStatus.online && wppStatus.status === 'qr' && (
          <div className="p-4 bg-cosmic-void/70 border border-amber-500/30 rounded-xl flex flex-col sm:flex-row items-center gap-4 text-xs">
            {wppStatus.qrDataUrl ? (
              <div className="p-2 bg-white rounded-xl shrink-0 shadow-md">
                <img src={wppStatus.qrDataUrl} alt="QR Code WhatsApp" className="w-44 h-44 object-contain" />
              </div>
            ) : (
              <div className="w-44 h-44 flex items-center justify-center bg-cosmic-void rounded-xl border border-cosmic-light/15 shrink-0">
                <Loader2 className="w-6 h-6 text-amber-400 animate-spin" />
              </div>
            )}
            <div className="space-y-2 text-center sm:text-left">
              <p className="font-bold text-surface-light text-sm">
                Escaneie o QR Code para a conta <span className="text-emerald-300">&ldquo;{wppProfile}&rdquo;</span>
              </p>
              <ol className="text-[11px] text-cosmic-light/85 space-y-1 list-decimal list-inside">
                <li>Abra o WhatsApp correspondente no celular → <strong>Dispositivos conectados</strong>.</li>
                <li>Toque em <strong>Conectar dispositivo</strong> e aponte para o QR Code ao lado.</li>
                <li>A sessão ficará salva exclusivamente na pasta da conta <strong>{wppProfile}</strong>.</li>
              </ol>
              <p className="text-[11px] text-amber-300/90">
                Dica: use a conta de WhatsApp cujo número seus contatos têm salvo na agenda — assim até fotos restritas a &ldquo;Meus contatos&rdquo; aparecem.
              </p>
            </div>
          </div>
        )}

        {/* ESTADO: CONECTADO */}
        {wppStatus.online && wppStatus.status === 'connected' && (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 p-2.5 bg-cosmic-void/60 border border-emerald-500/20 rounded-xl text-xs">
              <div className="flex items-center gap-2 text-emerald-300 font-medium">
                <ShieldCheck className="w-4 h-4 shrink-0" />
                <span>
                  Consultas 1 por vez com intervalo aleatório usando a conta <strong>{wppProfile}</strong>.
                </span>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  disabled={wppScanState.isScanning}
                  onClick={onDisconnectWpp}
                  className="flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold text-cosmic-light hover:text-surface-light bg-surface-dark border border-cosmic-light/15 cursor-pointer disabled:opacity-50"
                  title="Desconectar mantendo a sessão desta conta salva para a próxima vez"
                >
                  <Power className="w-3 h-3" />
                  <span>Pausar Conta</span>
                </button>
                <button
                  type="button"
                  disabled={wppScanState.isScanning}
                  onClick={onLogoutWpp}
                  className="flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold text-red-300 hover:bg-red-500/15 bg-surface-dark border border-red-500/25 cursor-pointer disabled:opacity-50"
                  title="Apagar o pareamento desta conta para ler outro QR Code nela"
                >
                  <LogOut className="w-3 h-3" />
                  <span>Desvincular Número</span>
                </button>
              </div>
            </div>

            {/* BUSCA DIRECIONADA POR PILLS (SELECIONAR TRIPULANTES ESPECÍFICOS) */}
            <div className="p-3 bg-cosmic-void/60 border border-cosmic-light/15 rounded-xl space-y-2.5 text-xs">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <span className="font-bold text-surface-light flex items-center gap-1.5 text-[11px]">
                  <UserCheck className="w-3.5 h-3.5 text-et-green" />
                  Busca Direcionada por Tripulantes (opcional)
                </span>
                <label className="flex items-center gap-1.5 text-[11px] text-cosmic-light cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={pillsApenasSemFoto}
                    onChange={e => setPillsApenasSemFoto(e.target.checked)}
                    className="w-3.5 h-3.5 rounded bg-surface-dark border-cosmic-light/30 text-et-green focus:ring-et-green cursor-pointer"
                  />
                  <span>Sugerir apenas sem foto</span>
                </label>
              </div>

              <div className="relative">
                <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-cosmic-light/50" />
                <input
                  type="text"
                  value={termoPillsWpp}
                  disabled={wppScanState.isScanning}
                  onChange={e => setTermoPillsWpp(e.target.value)}
                  placeholder="Digite nome, apelido ou telefone para selecionar tripulantes específicos..."
                  className="w-full bg-surface-dark/90 border border-cosmic-light/20 focus:border-et-green text-surface-light pl-8 pr-3 py-1.5 rounded-xl outline-none text-xs placeholder:text-cosmic-light/40"
                />
              </div>

              {/* PILLS SELECIONADAS */}
              {selecionadosBuscaWpp.size > 0 && (
                <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-et-green mr-1">
                    Selecionados ({selecionadosBuscaWpp.size}):
                  </span>
                  {Array.from(selecionadosBuscaWpp).map(id => {
                    const p = opcoesMapPorId.get(id);
                    if (!p) return null;
                    return (
                      <button
                        key={id}
                        type="button"
                        disabled={wppScanState.isScanning}
                        onClick={() => togglePillBuscaWpp(id)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-et-green/20 text-et-green border border-et-green/40 hover:bg-red-500/20 hover:text-red-300 hover:border-red-500/40 transition-colors cursor-pointer"
                        title="Clique para remover da seleção"
                      >
                        <span className="truncate max-w-44">{p.nome}</span>
                        <X className="w-3 h-3 shrink-0" />
                      </button>
                    );
                  })}
                  <button
                    type="button"
                    disabled={wppScanState.isScanning}
                    onClick={() => setSelecionadosBuscaWpp(new Set())}
                    className="text-[10px] text-cosmic-light/70 hover:text-red-300 underline ml-1 cursor-pointer"
                  >
                    Limpar seleção
                  </button>
                </div>
              )}

              {/* SUGESTÕES DE PILLS PARA CLICAR */}
              {sugestoesPillsWpp.length > 0 ? (
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[10px] text-cosmic-light/60 mr-0.5">
                    {termoPillsWpp.trim() ? 'Resultados:' : 'Sem foto (clique p/ selecionar):'}
                  </span>
                  {sugestoesPillsWpp.map(op => (
                    <button
                      key={op.pessoaId}
                      type="button"
                      disabled={wppScanState.isScanning}
                      onClick={() => togglePillBuscaWpp(op.pessoaId)}
                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] bg-surface-dark hover:bg-emerald-500/15 text-cosmic-light hover:text-emerald-300 border border-cosmic-light/15 hover:border-emerald-500/35 transition-colors cursor-pointer disabled:opacity-50"
                      title={`${op.nome} — ${formatarCelular(op.phones[0] || '')}`}
                    >
                      <Plus className="w-2.5 h-2.5 text-emerald-400 shrink-0" />
                      <span className="truncate max-w-40">{op.nome}</span>
                      {op.hasCurrentAvatar && (
                        <span className="text-[9px] text-amber-300/80">(já tem foto)</span>
                      )}
                    </button>
                  ))}
                </div>
              ) : (
                termoPillsWpp.trim() !== '' && (
                  <p className="text-[11px] text-cosmic-light/55">
                    Nenhum tripulante com telefone válido encontrado para &ldquo;{termoPillsWpp}&rdquo;.
                  </p>
                )
              )}
            </div>

            {/* CONTROLES ANTI-BANIMENTO (FILA EM LOTE) */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
              <div className="space-y-1">
                <label className="text-[10px] font-bold uppercase tracking-wider text-cosmic-light/70 block">
                  Lote por rodada
                </label>
                <select
                  value={wppBatchSize}
                  disabled={wppScanState.isScanning || selecionadosBuscaWpp.size > 0}
                  onChange={e => onChangeWppBatchSize(Number(e.target.value))}
                  className="w-full bg-cosmic-void/80 border border-cosmic-light/20 rounded-xl px-3 py-1.5 text-xs text-surface-light outline-none focus:border-emerald-500 disabled:opacity-50"
                >
                  <option value={10}>10 tripulantes por rodada</option>
                  <option value={15}>15 tripulantes (Recomendado)</option>
                  <option value={25}>25 tripulantes por rodada</option>
                  <option value={40}>40 tripulantes por rodada</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold uppercase tracking-wider text-cosmic-light/70 block">
                  Ritmo / Intervalo
                </label>
                <select
                  value={wppRitmo}
                  disabled={wppScanState.isScanning}
                  onChange={e => onChangeWppRitmo(e.target.value as WhatsAppRitmo)}
                  className="w-full bg-cosmic-void/80 border border-cosmic-light/20 rounded-xl px-3 py-1.5 text-xs text-surface-light outline-none focus:border-emerald-500"
                >
                  <option value="seguro">Ultra-seguro (6–12s)</option>
                  <option value="moderado">Moderado (4–8s)</option>
                  <option value="rapido">Rápido (2–5s)</option>
                </select>
              </div>

              <div className="flex flex-col justify-center gap-1.5 lg:col-span-2">
                <label className="flex items-center gap-2 text-xs text-cosmic-light cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={apenasSemFotoNoWpp}
                    disabled={wppScanState.isScanning || selecionadosBuscaWpp.size > 0}
                    onChange={e => onToggleApenasSemFotoNoWpp(e.target.checked)}
                    className="w-4 h-4 rounded bg-surface-dark border-cosmic-light/30 text-emerald-500 focus:ring-emerald-500 cursor-pointer disabled:opacity-50"
                  />
                  <span>
                    Fila: apenas sem foto no V&V ({totalSemFotoComTelefone} de {totalComTelefone} com telefone)
                  </span>
                </label>

                <div className="flex flex-wrap items-center gap-2">
                  <label className="flex items-center gap-2 text-xs text-cosmic-light cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={pularJaPesquisados}
                      disabled={wppScanState.isScanning || selecionadosBuscaWpp.size > 0}
                      onChange={e => onTogglePularJaPesquisados(e.target.checked)}
                      className="w-4 h-4 rounded bg-surface-dark border-cosmic-light/30 text-emerald-500 focus:ring-emerald-500 cursor-pointer disabled:opacity-50"
                    />
                    <span>Pular contatos já pesquisados ({wppPesquisadosCount} já pesquisados)</span>
                  </label>
                  {wppPesquisadosCount > 0 && (
                    <button
                      type="button"
                      disabled={wppScanState.isScanning || isSyncing || isAutorizandoNovaRodada}
                      onClick={onAutorizarNovaRodadaWpp}
                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-[11px] font-bold text-amber-300 bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 cursor-pointer disabled:opacity-50"
                    >
                      {isAutorizandoNovaRodada && <Loader2 className="w-3 h-3 animate-spin" />}
                      <span>Autorizar nova rodada ({wppPesquisadosCount})</span>
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* AÇÃO DE BUSCA E PROGRESSO */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
              <div className="text-[11px] text-cosmic-light/80">
                {selecionadosBuscaWpp.size > 0 ? (
                  <span>
                    Modo direcionado ativo: serão consultados apenas os{' '}
                    <strong className="text-et-green">{selecionadosBuscaWpp.size} tripulante(s)</strong> selecionados acima.
                  </span>
                ) : (
                  <>
                    Elegíveis na fila: <strong className="text-emerald-300">{totalElegiveisWpp}</strong> tripulante(s)
                    {wppPesquisadosCount > 0 && (
                      <span className="text-cosmic-light/65"> • {wppPesquisadosCount} já pesquisado(s)</span>
                    )}
                    .{' '}
                    {totalElegiveisWpp > qtdProximaRodada && (
                      <span>Serão verificados os próximos {qtdProximaRodada} nesta rodada.</span>
                    )}
                  </>
                )}
              </div>

              {wppScanState.isScanning ? (
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={onCancelarBuscaWhatsApp}
                  className="text-xs flex items-center gap-1.5 border-red-500/30 text-red-300 hover:bg-red-500/10 shrink-0"
                >
                  <X className="w-3.5 h-3.5" />
                  <span>Parar Busca</span>
                </Button>
              ) : selecionadosBuscaWpp.size > 0 ? (
                <Button
                  variant="primary"
                  size="sm"
                  disabled={isSyncing}
                  onClick={() => {
                    const ids = Array.from(selecionadosBuscaWpp);
                    setSelecionadosBuscaWpp(new Set());
                    onBuscarWhatsApp(ids);
                  }}
                  className="text-xs flex items-center gap-1.5 shadow-neon-green shrink-0"
                >
                  <UserCheck className="w-3.5 h-3.5" />
                  <span>Buscar Selecionados ({selecionadosBuscaWpp.size})</span>
                </Button>
              ) : (
                <Button
                  variant="primary"
                  size="sm"
                  disabled={isSyncing || qtdProximaRodada === 0}
                  onClick={() => onBuscarWhatsApp()}
                  className="text-xs flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-500 border-emerald-500/40 shrink-0"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span>Buscar Fotos da Fila (próximos {qtdProximaRodada})</span>
                </Button>
              )}
            </div>

            {wppScanState.isScanning && (
              <div className="space-y-1.5 pt-1 p-3 bg-cosmic-void/60 border border-emerald-500/20 rounded-xl">
                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-emerald-300 font-medium">
                  <span className="flex items-center gap-1.5">
                    <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" />
                    <span>
                      Verificando {wppScanState.checked} de {wppScanState.total} • {wppScanState.found} encontrada(s)
                      {wppScanState.currentName ? ` — ${wppScanState.currentName}` : ''}
                    </span>
                  </span>
                  <span>{progressPercent}%</span>
                </div>
                <div className="w-full h-1.5 bg-cosmic-void/80 rounded-full overflow-hidden border border-emerald-500/20">
                  <div
                    className="h-full bg-emerald-400 transition-all duration-300"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>
                {typeof wppScanState.waitingSeconds === 'number' && wppScanState.waitingSeconds > 0 && (
                  <p className="text-[11px] text-cosmic-light/75">
                    Aguardando {wppScanState.waitingSeconds}s para proteger o número...
                  </p>
                )}
              </div>
            )}

            {!wppScanState.isScanning && wppScanState.lastScannedAt && (
              <div className="text-[11px] space-y-1">
                <p className="text-cosmic-light/75">
                  Última rodada: <strong className="text-emerald-300">{wppScanState.lastFoundCount} foto(s)</strong> encontrada(s) em{' '}
                  {wppScanState.lastScannedTotal} tripulante(s) verificados.
                </p>
                {wppScanState.stoppedByErrors && (
                  <p className="text-amber-300 font-medium">
                    A rodada foi interrompida automaticamente após 3 erros consecutivos de consulta para proteger a conta.
                  </p>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {/* FILTROS E BUSCA */}
      <div className="flex flex-col gap-3 p-3 bg-cosmic-void/30 border border-cosmic-light/10 rounded-2xl text-xs">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2 overflow-x-auto w-full sm:w-auto">
            <button
              type="button"
              onClick={() => setFiltroStatusFoto('todas')}
              className={clsx(
                "px-3 py-1.5 rounded-xl font-bold transition-all shrink-0 cursor-pointer text-xs",
                filtroStatusFoto === 'todas'
                  ? "bg-et-green text-surface-dark font-extrabold shadow-sm"
                  : "bg-surface-dark text-cosmic-light hover:text-surface-light border border-cosmic-light/10"
              )}
            >
              Todas ({toImportPhotos.length})
            </button>

            <button
              type="button"
              onClick={() => setFiltroStatusFoto('sem_foto')}
              className={clsx(
                "px-3 py-1.5 rounded-xl font-bold transition-all shrink-0 cursor-pointer text-xs",
                filtroStatusFoto === 'sem_foto'
                  ? "bg-et-green text-surface-dark font-extrabold shadow-sm"
                  : "bg-surface-dark text-cosmic-light hover:text-surface-light border border-cosmic-light/10"
              )}
            >
              Sem Foto no {groupName || 'V&V'} ({qtdSemFoto})
            </button>

            {qtdNaoComparadas > 0 && (
              <button
                type="button"
                onClick={() => setFiltroStatusFoto('nao_comparadas')}
                className={clsx(
                  "px-3 py-1.5 rounded-xl font-bold transition-all shrink-0 cursor-pointer text-xs",
                  filtroStatusFoto === 'nao_comparadas'
                    ? "bg-zinc-200 text-surface-dark font-extrabold shadow-sm"
                    : "bg-zinc-500/10 text-zinc-300 hover:text-zinc-200 border border-zinc-500/30"
                )}
              >
                Não Comparadas ({qtdNaoComparadas})
              </button>
            )}

            {qtdDiferentes > 0 && (
              <button
                type="button"
                onClick={() => setFiltroStatusFoto('diferentes')}
                className={clsx(
                  "px-3 py-1.5 rounded-xl font-bold transition-all shrink-0 cursor-pointer text-xs",
                  filtroStatusFoto === 'diferentes'
                    ? "bg-stellar-yellow text-surface-dark font-extrabold shadow-sm"
                    : "bg-amber-500/10 text-amber-300 hover:bg-amber-500/20 border border-amber-500/30"
                )}
              >
                Fotos Diferentes ({qtdDiferentes})
              </button>
            )}

            {qtdIdenticas > 0 && (
              <button
                type="button"
                onClick={() => setFiltroStatusFoto('identicas')}
                className={clsx(
                  "px-3 py-1.5 rounded-xl font-bold transition-all shrink-0 cursor-pointer text-xs",
                  filtroStatusFoto === 'identicas'
                    ? "bg-sky-400 text-surface-dark font-extrabold shadow-sm"
                    : "bg-surface-dark text-sky-300/80 hover:text-sky-200 border border-sky-500/25"
                )}
              >
                Idênticas ({qtdIdenticas})
              </button>
            )}

            {qtdComFoto > 0 && qtdDiferentes === 0 && qtdIdenticas === 0 && qtdNaoComparadas === 0 && (
              <button
                type="button"
                onClick={() => setFiltroStatusFoto('com_foto')}
                className={clsx(
                  "px-3 py-1.5 rounded-xl font-bold transition-all shrink-0 cursor-pointer text-xs",
                  filtroStatusFoto === 'com_foto'
                    ? "bg-stellar-yellow text-surface-dark font-extrabold shadow-sm"
                    : "bg-surface-dark text-cosmic-light hover:text-surface-light border border-cosmic-light/10"
                )}
              >
                Já Possuem Foto ({qtdComFoto})
              </button>
            )}
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-cosmic-light/50" />
            <input
              type="text"
              value={searchFoto}
              onChange={e => setSearchFoto(e.target.value)}
              placeholder="Filtrar por nome, telefone ou CPF..."
              className="w-full bg-cosmic-void/80 border border-cosmic-light/20 focus:border-et-green text-surface-light pl-8 pr-3 py-1.5 rounded-xl outline-none text-xs placeholder:text-cosmic-light/40 transition-colors"
            />
          </div>
        </div>

        {(qtdGoogle > 0 || qtdWhatsApp > 0) && (
          <div className="flex items-center gap-2 pt-2 border-t border-cosmic-light/10 overflow-x-auto">
            <span className="text-[11px] text-cosmic-light/60 font-bold uppercase tracking-wider shrink-0">
              Fonte:
            </span>
            <button
              type="button"
              onClick={() => setFiltroFonte('todas')}
              className={clsx(
                "px-2.5 py-1 rounded-lg font-bold transition-all shrink-0 cursor-pointer text-[11px]",
                filtroFonte === 'todas'
                  ? "bg-cosmic-light/20 text-surface-light border border-cosmic-light/30"
                  : "bg-surface-dark text-cosmic-light hover:text-surface-light border border-cosmic-light/10"
              )}
            >
              Todas Fontes ({toImportPhotos.length})
            </button>
            {qtdGoogle > 0 && (
              <button
                type="button"
                onClick={() => setFiltroFonte('google')}
                className={clsx(
                  "px-2.5 py-1 rounded-lg font-bold transition-all shrink-0 cursor-pointer text-[11px]",
                  filtroFonte === 'google'
                    ? "bg-et-green text-surface-dark font-extrabold"
                    : "bg-surface-dark text-cosmic-light hover:text-surface-light border border-cosmic-light/10"
                )}
              >
                Google ({qtdGoogle})
              </button>
            )}
            {qtdWhatsApp > 0 && (
              <button
                type="button"
                onClick={() => setFiltroFonte('whatsapp')}
                className={clsx(
                  "px-2.5 py-1 rounded-lg font-bold transition-all shrink-0 cursor-pointer text-[11px]",
                  filtroFonte === 'whatsapp'
                    ? "bg-emerald-500 text-surface-dark font-extrabold"
                    : "bg-surface-dark text-cosmic-light hover:text-surface-light border border-cosmic-light/10"
                )}
              >
                WhatsApp ({qtdWhatsApp})
              </button>
            )}
          </div>
        )}
      </div>

      {/* LISTAGEM COMPARATIVA */}
      {toImportPhotos.length === 0 ? (
        <div className="p-12 text-center bg-cosmic-void/25 border border-cosmic-light/10 rounded-2xl text-cosmic-light space-y-2">
          <ImageIcon className="w-10 h-10 text-cosmic-light mx-auto opacity-50" />
          <p className="font-bold text-surface-light text-sm">
            Nenhuma foto disponível para importação no momento.
          </p>
          <span className="text-xs text-cosmic-light/60 block">
            {isGoogleConnected
              ? 'Nenhum contato sincronizado possui foto no Google e você pode iniciar uma busca no WhatsApp acima.'
              : 'Ligue e conecte a ponte local do WhatsApp acima para buscar fotos por seleção ou em lote.'}
          </span>
        </div>
      ) : fotosFiltradas.length === 0 ? (
        <div className="p-12 text-center bg-cosmic-void/25 border border-cosmic-light/10 rounded-2xl text-cosmic-light space-y-2">
          <CheckCircle2 className="w-10 h-10 text-emerald-400 mx-auto opacity-80" />
          <p className="font-bold text-surface-light text-sm">Nenhum contato corresponde ao filtro aplicado.</p>
        </div>
      ) : (
        <div className="space-y-3.5">
          {/* BARRA DE PAGINAÇÃO SUPERIOR */}
          {renderPaginacao()}

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-3.5">
            {fotosPaginadas.map(item => {
              const isSelected = selecionadosFotos.has(item.id);
              const isImportingThis = importingPhotoId === item.id;
              const isWhatsApp = item.source === 'whatsapp';
              const isIdentical = item.hasCurrentAvatar && item.diffStatus === 'identical';
              const isDifferent = item.hasCurrentAvatar && item.diffStatus === 'different';

              return (
                <div
                  key={item.id}
                  className={clsx(
                    "p-3.5 bg-cosmic-void/40 border rounded-2xl space-y-3 shadow-md transition-all",
                    isSelected
                      ? "border-et-green bg-cosmic-void/70 ring-1 ring-et-green/40"
                      : isDifferent
                        ? "border-amber-500/35 hover:border-amber-400/60"
                        : isIdentical
                          ? "border-cosmic-light/10 opacity-75 hover:opacity-100"
                          : "border-cosmic-light/10 hover:border-cosmic-light/25"
                  )}
                >
                  {/* CABEÇALHO DO CARD */}
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <button
                        type="button"
                        onClick={() => toggleSelecionarFoto(item.id)}
                        className="text-cosmic-light hover:text-et-green transition-colors cursor-pointer"
                      >
                        {isSelected ? (
                          <CheckSquare className="w-4 h-4 text-et-green" />
                        ) : (
                          <Square className="w-4 h-4 text-cosmic-light/50" />
                        )}
                      </button>

                      <div className="min-w-0">
                        <span className="font-bold text-surface-light text-xs block truncate" title={item.pessoa.nome || item.pessoa.full_name}>
                          {item.pessoa.nome || item.pessoa.full_name || 'Sem nome'}
                          {(item.pessoa.apelido || item.pessoa.nickname) && (
                            <span className="text-cosmic-light/70 font-normal ml-1">
                              ({item.pessoa.apelido || item.pessoa.nickname})
                            </span>
                          )}
                        </span>
                        <span className="text-[10px] text-cosmic-light/70 block truncate font-mono">
                          {item.pessoa.cpf || item.pessoa.cpf_cnpj ? mascaraCPFouCNPJ(item.pessoa.cpf || item.pessoa.cpf_cnpj) : 'Sem documento'}
                        </span>
                        {isWhatsApp && item.sourcePhone && (
                          <span className="text-[10px] text-emerald-300/90 block truncate font-mono">
                            {formatarCelular(item.sourcePhone)}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* STATUS / DIFF BADGE */}
                    {renderDiffBadge(item)}
                  </div>

                  {/* COMPARAÇÃO VISUAL: SISTEMA vs GOOGLE / WHATSAPP */}
                  <div className="flex items-center justify-between bg-cosmic-void/60 p-2.5 rounded-xl border border-cosmic-light/10 gap-3">
                    {/* Avatar Atual no Sistema */}
                    <div className="flex items-center gap-2.5 min-w-0">
                      <Avatar
                        url={item.currentAvatarUrl || null}
                        fallback={item.pessoa.nome || item.pessoa.full_name || 'Contato'}
                        size="md"
                      />
                      <div className="min-w-0">
                        <span className="text-[9px] font-bold text-cosmic-light/60 uppercase tracking-wider block">
                          No {groupName || 'V&V'}
                        </span>
                        <span className="text-[11px] font-medium text-surface-light truncate block">
                          {item.hasCurrentAvatar ? 'Foto atual' : 'Avatar padrão'}
                        </span>
                      </div>
                    </div>

                    {/* Seta Divisória */}
                    <ArrowRight className="w-4 h-4 text-cosmic-light/40 shrink-0" />

                    {/* Foto Disponível no Google ou WhatsApp */}
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div
                        className={clsx(
                          "w-10 h-10 rounded-full overflow-hidden border-2 bg-cosmic-void shrink-0 shadow-sm relative",
                          isWhatsApp ? "border-emerald-400/60" : "border-et-green/60"
                        )}
                      >
                        <img
                          src={item.photoUrl}
                          alt={item.pessoa.nome || item.pessoa.full_name || 'Contato'}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                          onError={e => {
                            (e.currentTarget as HTMLElement).style.display = 'none';
                          }}
                        />
                        <span
                          className={clsx(
                            "absolute -bottom-0.5 -right-0.5 text-[7px] font-bold px-1 rounded-full",
                            isWhatsApp ? "bg-emerald-500 text-surface-dark" : "bg-et-green text-surface-dark"
                          )}
                        >
                          {isWhatsApp ? 'W' : 'G'}
                        </span>
                      </div>
                      <div className="min-w-0">
                        <span
                          className={clsx(
                            "text-[9px] font-bold uppercase tracking-wider block",
                            isWhatsApp ? "text-emerald-400" : "text-et-green"
                          )}
                        >
                          {isWhatsApp ? 'No WhatsApp' : 'No Google'}
                        </span>
                        <span className="text-[11px] font-medium text-surface-light truncate block">
                          {isIdentical ? 'Mesma imagem' : isDifferent ? 'Imagem nova' : 'Foto Real'}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* AÇÕES DO CARD */}
                  <div className="flex items-center justify-end gap-2 pt-1">
                    {onCompararHashes && item.hasCurrentAvatar && item.diffStatus === 'not_checked' && (
                      <Button
                        variant="ghost"
                        size="sm"
                        disabled={isSyncing || wppScanState.isScanning || Boolean(isComparingHashes)}
                        onClick={() => onCompararHashes([item])}
                        className="text-xs py-1 px-2.5 text-sky-400 hover:text-sky-300 hover:bg-sky-500/10 border border-sky-500/25"
                        title="Comparar hash visual desta foto com o avatar atual"
                      >
                        <Search className="w-3.5 h-3.5 mr-1" />
                        Comparar
                      </Button>
                    )}

                    {isWhatsApp && (
                      <Button
                        variant="ghost"
                        size="sm"
                        disabled={isSyncing || wppScanState.isScanning || Boolean(isImportingThis)}
                        onClick={() => onDescartarFoto(item)}
                        className="text-xs py-1 px-2.5 text-cosmic-light hover:text-red-300 hover:bg-red-500/10"
                        title="Descartar esta foto encontrada no WhatsApp"
                      >
                        <X className="w-3.5 h-3.5 mr-1" />
                        Descartar
                      </Button>
                    )}

                    <Button
                      variant="outline"
                      size="sm"
                      disabled={isSyncing || wppScanState.isScanning || Boolean(isImportingThis)}
                      onClick={() => onImportarFotoUnitaria(item)}
                      className={clsx(
                        "text-xs py-1 px-3",
                        isIdentical
                          ? "opacity-75 hover:opacity-100"
                          : item.hasCurrentAvatar
                            ? "hover:border-amber-400 hover:text-amber-400"
                            : "hover:border-et-green hover:text-et-green"
                      )}
                    >
                      {isImportingThis ? (
                        <>
                          <Loader2 className="w-3.5 h-3.5 animate-spin mr-1" />
                          Salvando foto...
                        </>
                      ) : (
                        <>
                          <Download className="w-3.5 h-3.5 mr-1" />
                          {isIdentical
                            ? 'Reenviar Mesmo Assim'
                            : item.hasCurrentAvatar
                              ? 'Substituir Foto Atual'
                              : 'Importar Foto'}
                        </>
                      )}
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* BARRA DE PAGINAÇÃO INFERIOR */}
          {renderPaginacao()}
        </div>
      )}
    </div>
  );
};
