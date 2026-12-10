import type { EtteAuthContextValue, EtteAuthProviderProps } from '../types.js';
export declare function EtteAuthProvider<TProfile = unknown>({ supabase, children, fetchProfile, profileCacheKey, profileTimeoutMs, onPasswordRecovery, }: EtteAuthProviderProps<TProfile>): import("react").JSX.Element;
export declare function useEtteAuth<TProfile = unknown>(): EtteAuthContextValue<TProfile>;
//# sourceMappingURL=AuthContext.d.ts.map