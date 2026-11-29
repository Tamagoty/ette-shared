// src/sync/tabs/TabFamilia.tsx
import React from 'react';
import { Users, Link2, CheckCircle2, ArrowRightLeft, Sparkles } from 'lucide-react';
import { getRelationshipLabel, getRelationshipIcon } from '../../utils/relacionamentosUtils.js';
import Button from '../../ui/Button.js';
import Avatar from '../../ui/Avatar.js';
import type { FamilyRelationSyncItem } from '../types.js';

interface TabFamiliaProps {
  relations: FamilyRelationSyncItem[];
  isSyncing: boolean;
  appName?: string;
  entityLabel?: string;
  getAvatarUrl?: (path: string | null) => string | null;
  onVincularFamiliar: (item: FamilyRelationSyncItem) => Promise<void>;
  onEnviarRelacaoAoGoogle?: (item: FamilyRelationSyncItem) => Promise<void>;
  onEnviarTodasRelacoesAoGoogle?: () => Promise<void>;
}

export const TabFamilia: React.FC<TabFamiliaProps> = ({
  relations,
  isSyncing,
  appName = 'V&V',
  entityLabel = 'Tripulante',
  getAvatarUrl,
  onVincularFamiliar,
  onEnviarRelacaoAoGoogle,
  onEnviarTodasRelacoesAoGoogle,
}) => {
  const sincronizados = relations.filter(r => r.status === 'sincronizado');
  const pendentesApp = relations.filter(r => r.status === 'pendente_no_vv');
  const pendentesGoogle = relations.filter(r => r.status === 'pendente_no_google');

  const resolveAvatar = (path: string | null) => {
    if (!path) return null;
    if (getAvatarUrl) return getAvatarUrl(path);
    if (path.startsWith('http://') || path.startsWith('https://')) return path;
    return null;
  };

  return (
    <div className="space-y-4">
      {/* HEADER DE STATUS */}
      <div className="p-4 bg-cosmic-void/40 border border-cosmic-light/10 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-md">
        <div>
          <h4 className="font-bold text-surface-light text-sm flex items-center gap-2">
            <Users className="w-4 h-4 text-brand-primary" /> 
            Rede Familiar & Google Relations ({relations.length})
          </h4>
          <p className="text-xs text-cosmic-light/70 mt-0.5">
            Conciliação entre o campo nativo <code>relations</code> do Google Contacts e a rede multilateral de parentescos do {appName}.
          </p>
        </div>

        <div className="flex items-center gap-3 text-xs flex-wrap">
          <span className="px-3 py-1.5 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 font-bold">
            Sincronizados: {sincronizados.length}
          </span>
          <span className="px-3 py-1.5 rounded-xl bg-stellar-yellow/15 border border-stellar-yellow/30 text-stellar-yellow font-bold">
            Pendentes no {appName}: {pendentesApp.length}
          </span>
          <span className="px-3 py-1.5 rounded-xl bg-blue-500/15 border border-blue-500/30 text-blue-300 font-bold">
            Pendentes no Google: {pendentesGoogle.length}
          </span>
          {pendentesGoogle.length > 0 && onEnviarTodasRelacoesAoGoogle && (
            <Button
              variant="primary"
              size="sm"
              disabled={isSyncing}
              onClick={onEnviarTodasRelacoesAoGoogle}
              className="text-xs py-1.5 px-3 bg-blue-600 hover:bg-blue-500 shadow-sm border border-blue-400/40"
            >
              <ArrowRightLeft className="w-3.5 h-3.5 mr-1" />
              Sincronizar Todas no Google ({pendentesGoogle.length})
            </Button>
          )}
        </div>
      </div>

      {/* LISTAGEM DE VÍNCULOS */}
      {relations.length === 0 ? (
        <div className="p-12 text-center bg-cosmic-void/25 border border-cosmic-light/10 rounded-2xl text-cosmic-light space-y-2">
          <Users className="w-10 h-10 text-cosmic-light mx-auto opacity-50" />
          <p className="font-bold text-surface-light text-sm">Nenhum relacionamento detectado</p>
          <span className="text-xs text-cosmic-light/60 block">
            Cadastre parentescos na ficha dos {entityLabel.toLowerCase()}s ou preencha o campo "Relações" no Google Contacts para cruzar os dados.
          </span>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {relations.map((rel, idx) => {
            const icon = getRelationshipIcon(rel.relationType);
            const label = getRelationshipLabel(rel.relationType);

            return (
              <div
                key={idx}
                className="p-4 bg-cosmic-void/40 border border-cosmic-light/10 rounded-2xl space-y-3 shadow-md hover:border-cosmic-light/25 transition-all"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-base">{icon}</span>
                    <span className="text-xs font-bold text-surface-light">
                      {label}
                    </span>
                  </div>

                  {rel.status === 'sincronizado' && (
                    <span className="px-2 py-0.5 rounded-md bg-emerald-500/20 text-emerald-300 text-[10px] font-bold border border-emerald-500/30 flex items-center gap-1">
                      <CheckCircle2 size={10} /> Sincronizado
                    </span>
                  )}
                  {rel.status === 'pendente_no_vv' && (
                    <span className="px-2 py-0.5 rounded-md bg-stellar-yellow/20 text-stellar-yellow text-[10px] font-bold border border-stellar-yellow/30 flex items-center gap-1">
                      <Sparkles size={10} /> Sugestão do Google
                    </span>
                  )}
                  {rel.status === 'pendente_no_google' && (
                    <span className="px-2 py-0.5 rounded-md bg-blue-500/20 text-blue-300 text-[10px] font-bold border border-blue-500/30 flex items-center gap-1">
                      <ArrowRightLeft size={10} /> Enviar ao Google
                    </span>
                  )}
                </div>

                {/* ENTIDADE <-> PARENTE */}
                <div className="flex items-center justify-between bg-cosmic-void/60 p-3 rounded-xl border border-cosmic-light/10 gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <Avatar
                      url={resolveAvatar(rel.pessoa?.avatar_path || rel.pessoa?.caminho_avatar)}
                      fallback={rel.pessoa?.nome || rel.pessoa?.full_name || 'Contato'}
                      size="sm"
                    />
                    <div className="min-w-0">
                      <span className="text-xs font-bold text-surface-light truncate block">
                        {rel.pessoa?.nome || rel.pessoa?.full_name}
                      </span>
                      <span className="text-[10px] text-cosmic-light/60 block">
                        {entityLabel} {appName}
                      </span>
                    </div>
                  </div>

                  <div className="text-cosmic-light/40 text-xs font-bold shrink-0">
                    ↔
                  </div>

                  <div className="flex items-center gap-2.5 min-w-0 text-right">
                    <div className="min-w-0">
                      <span className="text-xs font-bold text-surface-light truncate block">
                        {rel.relatedPessoaNome}
                      </span>
                      <span className="text-[10px] text-cosmic-light/60 block">
                        {rel.relatedPessoaId ? `Parente no ${appName}` : 'Citado no Google'}
                      </span>
                    </div>
                  </div>
                </div>

                {/* AÇÃO */}
                <div className="flex justify-end gap-2 pt-1">
                  {rel.status === 'pendente_no_vv' && rel.relatedPessoaId && (
                    <Button
                      variant="primary"
                      size="sm"
                      disabled={isSyncing}
                      onClick={() => onVincularFamiliar(rel)}
                      className="text-xs py-1 px-3"
                    >
                      <Link2 className="w-3 h-3 mr-1" />
                      Vincular no {appName}
                    </Button>
                  )}
                  {rel.status === 'pendente_no_google' && onEnviarRelacaoAoGoogle && (
                    <Button
                      variant="primary"
                      size="sm"
                      disabled={isSyncing}
                      onClick={() => onEnviarRelacaoAoGoogle(rel)}
                      className="text-xs py-1 px-3 bg-blue-600 hover:bg-blue-500 shadow-sm border border-blue-400/40"
                    >
                      <ArrowRightLeft className="w-3 h-3 mr-1" />
                      Enviar ao Google
                    </Button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
export default TabFamilia;
