import type { GoogleContactInfo } from './services/googleContactsService.js';
import type { PhotoDiffStatus } from '../utils/imageUtils.js';
export interface SyncDifference {
    field: string;
    googleVal: string;
    vvVal: string;
}
export interface DivergentContact {
    existing: GoogleContactInfo;
    pessoa: any;
    desiredName: string;
    newFields: any;
    differences: SyncDifference[];
}
export type PhotoSyncSource = 'google' | 'whatsapp';
export interface ContactPhotoSyncItem {
    id: string;
    source: PhotoSyncSource;
    pessoa: any;
    googleContact?: GoogleContactInfo;
    sourcePhone?: string;
    photoUrl: string;
    hasCurrentAvatar: boolean;
    currentAvatarUrl: string | null;
    diffStatus?: PhotoDiffStatus;
    diffSimilarity?: number;
}
export interface WhatsAppSelectablePerson {
    pessoaId: string;
    nome: string;
    apelido?: string | null;
    cpf?: string | null;
    phones: string[];
    hasCurrentAvatar: boolean;
    jaPesquisado: boolean;
}
export interface WhatsAppScanState {
    isScanning: boolean;
    checked: number;
    total: number;
    found: number;
    currentName?: string;
    waitingSeconds?: number;
    lastScannedAt: number | null;
    lastScannedTotal: number;
    lastFoundCount: number;
    stoppedByErrors?: boolean;
}
export interface FamilyRelationSyncItem {
    pessoa: any;
    googleContact?: GoogleContactInfo;
    relationType: string;
    relatedPessoaNome: string;
    relatedPessoaId?: string;
    status: 'sincronizado' | 'pendente_no_google' | 'pendente_no_vv';
}
export interface GoogleSyncDiff {
    toCreateGoogle: any[];
    toUpdateGoogle: DivergentContact[];
    toImportVV: GoogleContactInfo[];
    toDeleteGoogle: GoogleContactInfo[];
    toUploadPhoto: Array<{
        resourceName: string;
        avatarUrl: string;
    }>;
    toImportPhotos: ContactPhotoSyncItem[];
    familyRelations: FamilyRelationSyncItem[];
}
export type GoogleSyncTab = 'resumo' | 'update' | 'create' | 'import' | 'photos' | 'family' | 'config' | 'logs';
//# sourceMappingURL=types.d.ts.map