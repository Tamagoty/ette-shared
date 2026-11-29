export type WhatsAppBridgeConnectionState = 'offline' | 'disconnected' | 'connecting' | 'qr' | 'connected';
export interface WhatsAppProfileInfo {
    id: string;
    hasSavedAuth: boolean;
    status: WhatsAppBridgeConnectionState;
    user: {
        id: string;
        name?: string;
    } | null;
}
export interface WhatsAppBridgeStatus {
    online: boolean;
    profile: string;
    status: WhatsAppBridgeConnectionState;
    qrDataUrl: string | null;
    user: {
        id: string;
        name?: string;
    } | null;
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
export declare function normalizarPerfilWpp(raw?: string | null): string;
export declare function obterUrlBridgeWhatsApp(): string;
export declare function salvarUrlBridgeWhatsApp(url: string): string;
export declare function obterPreferenciasWpp(): WhatsAppPrefs;
export declare function salvarPreferenciasWpp(prefs: WhatsAppPrefs): void;
export declare function carregarStatusPesquisaWhatsApp(supabaseClient?: any, tableName?: string): Promise<Map<string, {
    em: string | null;
    status: string | null;
}>>;
export declare function marcarContatoPesquisadoWhatsApp(pessoaId: string, status: Exclude<WhatsAppPhotoSearchStatus, 'error'>, checkedAtIso?: string, supabaseClient?: any, tableName?: string): Promise<string>;
export declare function autorizarNovaRodadaWhatsApp(supabaseClient?: any, tableName?: string): Promise<void>;
export declare function montarUrlProxyWhatsApp(baseUrl: string, photoUrl: string): string;
export declare function obterStatusBridgeWhatsApp(baseUrl?: string, profile?: string): Promise<WhatsAppBridgeStatus>;
export declare function conectarBridgeWhatsApp(baseUrl?: string, profile?: string): Promise<WhatsAppBridgeStatus>;
export declare function desconectarBridgeWhatsApp(baseUrl?: string, profile?: string): Promise<void>;
export declare function logoutBridgeWhatsApp(baseUrl?: string, profile?: string): Promise<void>;
export declare function desligarBridgeWhatsApp(baseUrl?: string): Promise<void>;
export interface WhatsAppProfilePictureResponse {
    found: boolean;
    reason?: string;
    jid: string | null;
    photoUrl: string | null;
}
export declare function consultarFotoWhatsApp(baseUrl: string, phone: string, profile?: string, signal?: AbortSignal): Promise<WhatsAppProfilePictureResponse>;
export declare function baixarFotoWhatsAppBlob(photoUrl: string, baseUrl?: string): Promise<Blob | null>;
export declare function buscarFotosWhatsAppModerado(candidates: WhatsAppCandidate[], options: {
    baseUrl?: string;
    profile?: string;
    maxPorRodada?: number;
    delayMinMs?: number;
    delayMaxMs?: number;
    signal?: AbortSignal;
    onProgress?: (progress: WhatsAppScanProgress) => void;
    onCandidateChecked?: (info: WhatsAppCandidateCheckInfo) => void | Promise<void>;
}): Promise<WhatsAppModerateScanResult>;
//# sourceMappingURL=whatsappPhotoService.d.ts.map