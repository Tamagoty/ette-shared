// src/sync/services/whatsappPhotoService.ts

export type WhatsAppBridgeConnectionState =
  | 'offline'
  | 'disconnected'
  | 'connecting'
  | 'qr'
  | 'connected';

export interface WhatsAppProfileInfo {
  id: string;
  hasSavedAuth: boolean;
  status: WhatsAppBridgeConnectionState;
  user: { id: string; name?: string } | null;
}

export interface WhatsAppBridgeStatus {
  online: boolean;
  profile: string;
  status: WhatsAppBridgeConnectionState;
  qrDataUrl: string | null;
  user: { id: string; name?: string } | null;
  lastError: string | null;
  profiles: WhatsAppProfileInfo[];
}

export type WhatsAppPhotoSearchStatus = 'found' | 'no_photo' | 'not_whatsapp' | 'error';

export type WhatsAppRitmo = 'seguro' | 'moderado' | 'rapido';

export interface WhatsAppPrefs {
  batchSize: number;
  ritmo: WhatsAppRitmo;
  profile: string;
}

export interface WhatsAppCandidate {
  pessoaId: string;
  nome: string;
  phones: string[];
}

export interface WhatsAppMatch {
  pessoaId: string;
  phone: string;
  jid: string;
  photoUrl: string;
  proxyPhotoUrl: string;
}

export interface WhatsAppScanProgress {
  checked: number;
  total: number;
  found: number;
  currentName?: string;
  waitingSeconds?: number;
}

export interface WhatsAppCandidateCheckInfo {
  pessoaId: string;
  status: WhatsAppPhotoSearchStatus;
  checkedAt: string;
}

export interface WhatsAppModerateScanResult {
  matches: WhatsAppMatch[];
  checkedCount: number;
  stoppedByErrors: boolean;
}

const BRIDGE_URL_STORAGE_KEY = 'vv_wpp_bridge_url';
const WPP_PREFS_STORAGE_KEY = 'vv_wpp_prefs';
const DEFAULT_BRIDGE_URL = 'http://127.0.0.1:3333';
const DEFAULT_WPP_PROFILE = 'vv';
const DEFAULT_WPP_PREFS: WhatsAppPrefs = {
  batchSize: 15,
  ritmo: 'seguro',
  profile: DEFAULT_WPP_PROFILE,
};

function normalizarBaseUrl(url: string): string {
  return (url || DEFAULT_BRIDGE_URL).trim().replace(/\/+$/, '') || DEFAULT_BRIDGE_URL;
}

export function normalizarPerfilWpp(raw?: string | null): string {
  const cleaned = String(raw || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, '')
    .slice(0, 32);
  return cleaned || DEFAULT_WPP_PROFILE;
}

export function obterUrlBridgeWhatsApp(): string {
  try {
    const saved = localStorage.getItem(BRIDGE_URL_STORAGE_KEY);
    return normalizarBaseUrl(saved || DEFAULT_BRIDGE_URL);
  } catch {
    return DEFAULT_BRIDGE_URL;
  }
}

export function salvarUrlBridgeWhatsApp(url: string): string {
  const normalized = normalizarBaseUrl(url);
  try {
    localStorage.setItem(BRIDGE_URL_STORAGE_KEY, normalized);
  } catch (err) {
    console.warn('Não foi possível salvar URL da ponte WhatsApp:', err);
  }
  return normalized;
}

export function obterPreferenciasWpp(): WhatsAppPrefs {
  try {
    const raw = localStorage.getItem(WPP_PREFS_STORAGE_KEY);
    if (!raw) return DEFAULT_WPP_PREFS;
    const parsed = JSON.parse(raw);
    const batchSize =
      typeof parsed?.batchSize === 'number' && parsed.batchSize > 0
        ? parsed.batchSize
        : DEFAULT_WPP_PREFS.batchSize;
    const ritmo: WhatsAppRitmo =
      parsed?.ritmo === 'seguro' || parsed?.ritmo === 'moderado' || parsed?.ritmo === 'rapido'
        ? parsed.ritmo
        : DEFAULT_WPP_PREFS.ritmo;
    const profile = normalizarPerfilWpp(parsed?.profile);
    return { batchSize, ritmo, profile };
  } catch {
    return DEFAULT_WPP_PREFS;
  }
}

export function salvarPreferenciasWpp(prefs: WhatsAppPrefs): void {
  try {
    localStorage.setItem(
      WPP_PREFS_STORAGE_KEY,
      JSON.stringify({
        batchSize: prefs.batchSize,
        ritmo: prefs.ritmo,
        profile: normalizarPerfilWpp(prefs.profile),
      })
    );
  } catch (err) {
    console.warn('Não foi possível salvar preferências WhatsApp:', err);
  }
}

export async function carregarStatusPesquisaWhatsApp(
  supabaseClient?: any,
  tableName = 'pessoas'
): Promise<Map<string, { em: string | null; status: string | null }>> {
  const map = new Map<string, { em: string | null; status: string | null }>();
  if (!supabaseClient) return map;
  try {
    let page = 0;
    const pageSize = 1000;
    while (true) {
      const { data: chunk, error } = await supabaseClient
        .from(tableName)
        .select('id, wpp_foto_pesquisada_em, wpp_foto_pesquisada_status')
        .range(page * pageSize, (page + 1) * pageSize - 1);

      if (error) {
        console.warn('Aviso: falha ao carregar status de pesquisa WhatsApp:', error.message);
        return map;
      }

      if (!chunk || chunk.length === 0) break;

      for (const row of chunk) {
        map.set(String(row.id), {
          em: row.wpp_foto_pesquisada_em ?? null,
          status: row.wpp_foto_pesquisada_status ?? null,
        });
      }

      if (chunk.length < pageSize) break;
      page++;
    }
  } catch (err) {
    console.warn('Aviso: erro inesperado ao carregar status de pesquisa WhatsApp:', err);
  }
  return map;
}

export async function marcarContatoPesquisadoWhatsApp(
  pessoaId: string,
  status: Exclude<WhatsAppPhotoSearchStatus, 'error'>,
  checkedAtIso?: string,
  supabaseClient?: any,
  tableName = 'pessoas'
): Promise<string> {
  const iso = checkedAtIso || new Date().toISOString();
  if (!supabaseClient) return iso;
  const { error } = await supabaseClient
    .from(tableName)
    .update({
      wpp_foto_pesquisada_em: iso,
      wpp_foto_pesquisada_status: status,
    })
    .eq('id', pessoaId);

  if (error) {
    throw new Error(`Falha ao salvar status de pesquisa no contato: ${error.message}`);
  }
  return iso;
}

export async function autorizarNovaRodadaWhatsApp(
  supabaseClient?: any,
  tableName = 'pessoas'
): Promise<void> {
  if (!supabaseClient) return;
  const { error } = await supabaseClient
    .from(tableName)
    .update({
      wpp_foto_pesquisada_em: null,
      wpp_foto_pesquisada_status: null,
    })
    .not('wpp_foto_pesquisada_em', 'is', null);

  if (error) {
    throw new Error(`Falha ao autorizar nova rodada: ${error.message}`);
  }
}

export function montarUrlProxyWhatsApp(baseUrl: string, photoUrl: string): string {
  return `${normalizarBaseUrl(baseUrl)}/proxy-image?url=${encodeURIComponent(photoUrl)}`;
}

function isAbortError(err: unknown): boolean {
  return err instanceof DOMException
    ? err.name === 'AbortError'
    : Boolean(err && typeof err === 'object' && (err as { name?: string }).name === 'AbortError');
}

function esperarComAbort(ms: number, signal?: AbortSignal): Promise<void> {
  if (signal?.aborted) {
    return Promise.reject(new DOMException('Operação cancelada', 'AbortError'));
  }
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      signal?.removeEventListener('abort', onAbort);
      resolve();
    }, ms);
    const onAbort = () => {
      clearTimeout(timer);
      reject(new DOMException('Operação cancelada', 'AbortError'));
    };
    signal?.addEventListener('abort', onAbort, { once: true });
  });
}

export async function obterStatusBridgeWhatsApp(
  baseUrl?: string,
  profile?: string
): Promise<WhatsAppBridgeStatus> {
  const prof = normalizarPerfilWpp(profile);
  const url = `${normalizarBaseUrl(baseUrl || obterUrlBridgeWhatsApp())}/status?profile=${encodeURIComponent(prof)}`;
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 3000);

  try {
    const res = await fetch(url, { signal: controller.signal });
    if (!res.ok) {
      return {
        online: false,
        profile: prof,
        status: 'offline',
        qrDataUrl: null,
        user: null,
        lastError: `HTTP ${res.status}`,
        profiles: [],
      };
    }
    const data = await res.json();
    return {
      online: true,
      profile: normalizarPerfilWpp(data.profile || prof),
      status: data.status || 'disconnected',
      qrDataUrl: data.qrDataUrl || null,
      user: data.user || null,
      lastError: data.lastError || null,
      profiles: Array.isArray(data.profiles) ? data.profiles : [],
    };
  } catch {
    return {
      online: false,
      profile: prof,
      status: 'offline',
      qrDataUrl: null,
      user: null,
      lastError: null,
      profiles: [],
    };
  } finally {
    clearTimeout(timeoutId);
  }
}

export async function conectarBridgeWhatsApp(
  baseUrl?: string,
  profile?: string
): Promise<WhatsAppBridgeStatus> {
  const base = normalizarBaseUrl(baseUrl || obterUrlBridgeWhatsApp());
  const prof = normalizarPerfilWpp(profile);
  const res = await fetch(`${base}/connect?profile=${encodeURIComponent(prof)}`, { method: 'POST' });
  if (!res.ok) {
    throw new Error(`Falha ao iniciar conexão na ponte (${res.status}).`);
  }
  const data = await res.json();
  return {
    online: true,
    profile: normalizarPerfilWpp(data.profile || prof),
    status: data.status || 'connecting',
    qrDataUrl: data.qrDataUrl || null,
    user: data.user || null,
    lastError: data.lastError || null,
    profiles: Array.isArray(data.profiles) ? data.profiles : [],
  };
}

export async function desconectarBridgeWhatsApp(baseUrl?: string, profile?: string): Promise<void> {
  const base = normalizarBaseUrl(baseUrl || obterUrlBridgeWhatsApp());
  const prof = normalizarPerfilWpp(profile);
  const res = await fetch(`${base}/disconnect?profile=${encodeURIComponent(prof)}`, { method: 'POST' });
  if (!res.ok) {
    throw new Error(`Falha ao desconectar ponte (${res.status}).`);
  }
}

export async function logoutBridgeWhatsApp(baseUrl?: string, profile?: string): Promise<void> {
  const base = normalizarBaseUrl(baseUrl || obterUrlBridgeWhatsApp());
  const prof = normalizarPerfilWpp(profile);
  const res = await fetch(`${base}/logout?profile=${encodeURIComponent(prof)}`, { method: 'POST' });
  if (!res.ok) {
    throw new Error(`Falha ao encerrar sessão na ponte (${res.status}).`);
  }
}

export async function desligarBridgeWhatsApp(baseUrl?: string): Promise<void> {
  const base = normalizarBaseUrl(baseUrl || obterUrlBridgeWhatsApp());
  const res = await fetch(`${base}/shutdown`, { method: 'POST' });
  if (!res.ok) {
    throw new Error(`Falha ao desligar a ponte (${res.status}).`);
  }
}

export interface WhatsAppProfilePictureResponse {
  found: boolean;
  reason?: string;
  jid: string | null;
  photoUrl: string | null;
}

export async function consultarFotoWhatsApp(
  baseUrl: string,
  phone: string,
  profile?: string,
  signal?: AbortSignal
): Promise<WhatsAppProfilePictureResponse> {
  const base = normalizarBaseUrl(baseUrl);
  const prof = normalizarPerfilWpp(profile);
  const url = `${base}/profile-picture?phone=${encodeURIComponent(phone)}&profile=${encodeURIComponent(prof)}`;
  const res = await fetch(url, { signal });
  if (!res.ok) {
    let errMsg = `HTTP ${res.status}`;
    try {
      const errBody = await res.json();
      if (errBody?.error) errMsg = errBody.error;
    } catch {
      // ignora parse de erro não JSON
    }
    throw new Error(errMsg);
  }
  return res.json();
}

export async function baixarFotoWhatsAppBlob(photoUrl: string, baseUrl?: string): Promise<Blob | null> {
  const base = normalizarBaseUrl(baseUrl || obterUrlBridgeWhatsApp());
  const targetProxyUrl = photoUrl.startsWith(`${base}/proxy-image`)
    ? photoUrl
    : montarUrlProxyWhatsApp(base, photoUrl);

  try {
    const res = await fetch(targetProxyUrl);
    if (res.ok) {
      const blob = await res.blob();
      if (blob && blob.size > 0) {
        return blob;
      }
    }
  } catch (err) {
    console.warn('Falha ao baixar foto via proxy local do WhatsApp:', err);
  }

  try {
    const directUrl = photoUrl.includes('proxy-image?url=')
      ? decodeURIComponent(photoUrl.split('proxy-image?url=')[1] || '')
      : photoUrl;
    if (directUrl) {
      const resDirect = await fetch(directUrl, { referrerPolicy: 'no-referrer' });
      if (resDirect.ok) {
        const blobDirect = await resDirect.blob();
        if (blobDirect && blobDirect.size > 0) {
          return blobDirect;
        }
      }
    }
  } catch (errDirect) {
    console.warn('Fallback direto para foto do WhatsApp também falhou:', errDirect);
  }

  return null;
}

export async function buscarFotosWhatsAppModerado(
  candidates: WhatsAppCandidate[],
  options: {
    baseUrl?: string;
    profile?: string;
    maxPorRodada?: number;
    delayMinMs?: number;
    delayMaxMs?: number;
    signal?: AbortSignal;
    onProgress?: (progress: WhatsAppScanProgress) => void;
    onCandidateChecked?: (info: WhatsAppCandidateCheckInfo) => void | Promise<void>;
  }
): Promise<WhatsAppModerateScanResult> {
  const baseUrl = normalizarBaseUrl(options.baseUrl || obterUrlBridgeWhatsApp());
  const profile = normalizarPerfilWpp(options.profile);
  const maxPorRodada = Math.max(1, options.maxPorRodada ?? 15);
  const delayMinMs = Math.max(500, options.delayMinMs ?? 6000);
  const delayMaxMs = Math.max(delayMinMs, options.delayMaxMs ?? 12000);
  const signal = options.signal;
  const onProgress = options.onProgress;
  const onCandidateChecked = options.onCandidateChecked;

  const lote = candidates.slice(0, maxPorRodada);
  const total = lote.length;
  const matches: WhatsAppMatch[] = [];

  if (total === 0) {
    return { matches, checkedCount: 0, stoppedByErrors: false };
  }

  let checkedCount = 0;
  let consecutiveErrors = 0;
  let stoppedByErrors = false;

  for (let i = 0; i < total; i++) {
    if (signal?.aborted) {
      throw new DOMException('Operação cancelada', 'AbortError');
    }

    const candidate = lote[i];
    onProgress?.({
      checked: checkedCount,
      total,
      found: matches.length,
      currentName: candidate.nome,
    });

    let matched = false;
    let lastReason: 'no_photo' | 'not_whatsapp' | 'error' = 'no_photo';
    let hadErrorInCandidate = false;

    for (const phone of candidate.phones) {
      if (signal?.aborted) {
        throw new DOMException('Operação cancelada', 'AbortError');
      }

      try {
        const res = await consultarFotoWhatsApp(baseUrl, phone, profile, signal);
        consecutiveErrors = 0;

        if (res.found && res.photoUrl && res.jid) {
          matches.push({
            pessoaId: candidate.pessoaId,
            phone,
            jid: res.jid,
            photoUrl: res.photoUrl,
            proxyPhotoUrl: montarUrlProxyWhatsApp(baseUrl, res.photoUrl),
          });
          matched = true;
          break;
        }

        if (res.reason === 'not_on_whatsapp') {
          lastReason = 'not_whatsapp';
        } else {
          lastReason = 'no_photo';
        }
      } catch (err) {
        if (isAbortError(err)) throw err;
        hadErrorInCandidate = true;
        lastReason = 'error';
        consecutiveErrors++;
        if (consecutiveErrors >= 3) {
          break;
        }
      }
    }

    const finalStatus: WhatsAppPhotoSearchStatus = matched
      ? 'found'
      : hadErrorInCandidate
        ? 'error'
        : lastReason;

    if (finalStatus !== 'error') {
      const checkedAt = new Date().toISOString();
      try {
        await marcarContatoPesquisadoWhatsApp(candidate.pessoaId, finalStatus, checkedAt);
      } catch (persistErr) {
        console.warn(`Aviso ao persistir status de pesquisa do contato ${candidate.pessoaId}:`, persistErr);
      }
      await onCandidateChecked?.({
        pessoaId: candidate.pessoaId,
        status: finalStatus,
        checkedAt,
      });
    } else {
      await onCandidateChecked?.({
        pessoaId: candidate.pessoaId,
        status: 'error',
        checkedAt: new Date().toISOString(),
      });
    }

    checkedCount++;
    onProgress?.({
      checked: checkedCount,
      total,
      found: matches.length,
      currentName: candidate.nome,
    });

    if (consecutiveErrors >= 3) {
      stoppedByErrors = true;
      break;
    }

    // Pausa aleatória anti-banimento entre consultas
    if (i < total - 1) {
      const waitMs = Math.round(delayMinMs + Math.random() * (delayMaxMs - delayMinMs));
      const totalSeconds = Math.max(1, Math.ceil(waitMs / 1000));
      for (let sec = totalSeconds; sec >= 1; sec--) {
        onProgress?.({
          checked: checkedCount,
          total,
          found: matches.length,
          currentName: candidate.nome,
          waitingSeconds: sec,
        });
        await esperarComAbort(1000, signal);
      }
    }
  }

  return { matches, checkedCount, stoppedByErrors };
}
