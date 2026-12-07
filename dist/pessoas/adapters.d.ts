import type { ChavePixCanonica, ContatoCanonico, PessoaCanonica, RelacionamentoCanonico, TagCanonica } from './types.js';
export declare const adaptarContatoGenerico: (c: Record<string, any>) => ContatoCanonico;
export declare const adaptarChavePixGenerica: (p: Record<string, any>) => ChavePixCanonica;
export declare const adaptarTagGenerica: (t: Record<string, any>) => TagCanonica;
/** 1. Vai e Volta (VV) */
export declare const adaptarPessoaCanonicaVV: (r: Record<string, any>, resolverAvatarUrl?: (path: string | null | undefined) => string | null) => PessoaCanonica;
/** 2. PostaCanga (PC) */
export declare const adaptarPessoaCanonicaPC: (r: Record<string, any>, resolverAvatarUrl?: (path: string | null | undefined) => string | null) => PessoaCanonica;
export declare const adaptarRelacionamentoGenerico: (rel: Record<string, any>) => RelacionamentoCanonico;
/** 0. Adapter Oficial do Schema Padrão (@ette/shared/pessoas) */
export declare const adaptarPessoaPadrao: (r: Record<string, any>, resolverAvatarUrl?: (path: string | null | undefined) => string | null) => PessoaCanonica;
/** 3. Gestor CM&M (usa nativamente o Schema Padrão Oficial, com fallback retrocompatível) */
export declare const adaptarPessoaCanonicaCMEM: (r: Record<string, any>, resolverAvatarUrl?: (path: string | null | undefined) => string | null) => PessoaCanonica;
/** 4. AgroGestor (AG) */
export declare const adaptarPessoaCanonicaAG: (r: Record<string, any>, resolverAvatarUrl?: (path: string | null | undefined) => string | null) => PessoaCanonica;
/** 5. bolETzao */
export declare const adaptarPessoaCanonicaBolETzao: (r: Record<string, any>, resolverAvatarUrl?: (path: string | null | undefined) => string | null) => PessoaCanonica;
/** 6. TupperLive (TW) */
export declare const adaptarPessoaCanonicaTW: (r: Record<string, any>) => PessoaCanonica;
//# sourceMappingURL=adapters.d.ts.map