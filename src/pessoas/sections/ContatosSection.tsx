// src/pessoas/sections/ContatosSection.tsx
import React from 'react';
import {
  Plus,
  Trash2,
  Star,
  Phone,
  Mail,
  Globe,
  MessageCircle,
  AtSign,
  Send,
  Share2,
} from 'lucide-react';
import { clsx } from 'clsx';
import { formatPhone, formatarHandleRedeSocial } from '../../utils/formatters.js';
import type { ContatoCanonico, ContatoTipo } from '../types.js';

export interface ContatosSectionProps {
  contatos: ContatoCanonico[];
  onChange: (contatos: ContatoCanonico[]) => void;
  tiposPermitidos?: ContatoTipo[];
  titulo?: string;
  disabled?: boolean;
}

const LABELS_TIPO: Record<ContatoTipo, string> = {
  whatsapp: 'WhatsApp',
  celular: 'Celular',
  telefone: 'Telefone',
  email: 'E-mail',
  instagram: 'Instagram',
  site: 'Site',
  telegram: 'Telegram',
  facebook: 'Facebook',
  tiktok: 'TikTok',
  outro: 'Outro',
};

const PLACEHOLDERS_TIPO: Record<ContatoTipo, string> = {
  whatsapp: '(00) 90000-0000',
  celular: '(00) 90000-0000',
  telefone: '(00) 0000-0000',
  email: 'nome@exemplo.com',
  instagram: '@usuario',
  site: 'https://...',
  telegram: '@usuario',
  facebook: '@usuario',
  tiktok: '@usuario',
  outro: 'Contato...',
};

const TIPOS_TELEFONE: ContatoTipo[] = ['whatsapp', 'celular', 'telefone'];
const TIPOS_SOCIAL: ContatoTipo[] = ['instagram', 'telegram', 'facebook', 'tiktok'];

export const formatarValorContato = (tipo: ContatoTipo, valor: string): string => {
  if (TIPOS_TELEFONE.includes(tipo)) {
    return formatPhone(valor);
  }
  if (TIPOS_SOCIAL.includes(tipo)) {
    return formatarHandleRedeSocial(tipo, valor);
  }
  if (tipo === 'email') {
    return valor.trim().toLowerCase();
  }
  return valor;
};

const renderIconeTipo = (tipo: ContatoTipo) => {
  switch (tipo) {
    case 'whatsapp':
      return <MessageCircle className="w-4 h-4 text-emerald-400" />;
    case 'celular':
    case 'telefone':
      return <Phone className="w-4 h-4 text-brand-primary" />;
    case 'email':
      return <Mail className="w-4 h-4 text-sky-400" />;
    case 'instagram':
      return <AtSign className="w-4 h-4 text-pink-400" />;
    case 'telegram':
      return <Send className="w-4 h-4 text-cyan-400" />;
    case 'site':
      return <Globe className="w-4 h-4 text-indigo-400" />;
    default:
      return <Share2 className="w-4 h-4 text-cosmic-light" />;
  }
};

export const ContatosSection: React.FC<ContatosSectionProps> = ({
  contatos,
  onChange,
  tiposPermitidos = ['whatsapp', 'celular', 'telefone', 'email', 'instagram', 'site'],
  titulo = 'Contatos',
  disabled = false,
}) => {
  const handleAdicionar = () => {
    const tipoPadrao = tiposPermitidos[0] || 'whatsapp';
    const novo: ContatoCanonico = {
      tipo: tipoPadrao,
      rotulo: 'Pessoal',
      valor: '',
      principal: contatos.length === 0,
    };
    onChange([...contatos, novo]);
  };

  const handleAtualizar = (index: number, patch: Partial<ContatoCanonico>) => {
    const proximos = contatos.map((item, idx) => {
      if (idx !== index) return item;
      const tipoFinal = patch.tipo ?? item.tipo;
      const valorBruto = patch.valor !== undefined ? patch.valor : item.valor;
      const valorFormatado =
        patch.valor !== undefined || patch.tipo !== undefined
          ? formatarValorContato(tipoFinal, valorBruto)
          : valorBruto;
      return {
        ...item,
        ...patch,
        tipo: tipoFinal,
        valor: valorFormatado,
        erro: undefined,
      };
    });
    onChange(proximos);
  };

  const handleDefinirPrincipal = (index: number) => {
    const tipoAlvo = contatos[index]?.tipo;
    const isGrupoTelefone = TIPOS_TELEFONE.includes(tipoAlvo);

    const proximos = contatos.map((item, idx) => {
      const mesmoGrupo = isGrupoTelefone
        ? TIPOS_TELEFONE.includes(item.tipo)
        : item.tipo === tipoAlvo;
      if (!mesmoGrupo) return item;
      return { ...item, principal: idx === index };
    });
    onChange(proximos);
  };

  const handleRemover = (index: number) => {
    const proximos = contatos.filter((_, idx) => idx !== index);
    onChange(proximos);
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-xs font-bold uppercase tracking-wider text-cosmic-light flex items-center gap-2">
          <Phone className="w-4 h-4 text-brand-primary" /> {titulo}
        </h3>
        <button
          type="button"
          onClick={handleAdicionar}
          disabled={disabled}
          className="text-xs font-bold text-brand-primary hover:text-white bg-brand-primary/10 hover:bg-brand-primary/20 border border-brand-primary/30 px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-all disabled:opacity-50"
        >
          <Plus className="w-3.5 h-3.5" /> Adicionar Contato
        </button>
      </div>

      {contatos.length === 0 ? (
        <div className="text-center py-5 px-4 rounded-2xl border border-dashed border-cosmic-light/20 bg-cosmic-void/20 text-xs text-cosmic-light/60">
          Nenhum contato cadastrado. Clique em <strong>Adicionar Contato</strong> para incluir telefone, WhatsApp ou e-mail.
        </div>
      ) : (
        <div className="space-y-2.5">
          {contatos.map((contato, index) => (
            <div
              key={contato.id || `contato-${index}`}
              className={clsx(
                'p-3 rounded-2xl border bg-cosmic-void/40 transition-all space-y-2',
                contato.erro
                  ? 'border-red-500/50'
                  : contato.principal
                  ? 'border-brand-primary/40 bg-brand-primary/5'
                  : 'border-cosmic-light/15'
              )}
            >
              <div className="flex flex-col sm:flex-row gap-2 items-stretch sm:items-center">
                <div className="flex items-center gap-2 sm:w-36 shrink-0">
                  {renderIconeTipo(contato.tipo)}
                  <select
                    value={contato.tipo}
                    disabled={disabled}
                    onChange={(e) =>
                      handleAtualizar(index, { tipo: e.target.value as ContatoTipo })
                    }
                    className="w-full bg-surface-dark border border-cosmic-light/20 rounded-xl px-2.5 py-2 text-xs text-surface-light focus:outline-none focus:border-brand-primary"
                  >
                    {tiposPermitidos.map((t) => (
                      <option key={t} value={t}>
                        {LABELS_TIPO[t]}
                      </option>
                    ))}
                  </select>
                </div>

                <input
                  type="text"
                  value={contato.valor}
                  disabled={disabled}
                  onChange={(e) => handleAtualizar(index, { valor: e.target.value })}
                  placeholder={PLACEHOLDERS_TIPO[contato.tipo]}
                  className="flex-1 bg-surface-dark border border-cosmic-light/20 rounded-xl px-3 py-2 text-sm text-surface-light focus:outline-none focus:border-brand-primary"
                />

                <input
                  type="text"
                  value={contato.rotulo || ''}
                  disabled={disabled}
                  onChange={(e) => handleAtualizar(index, { rotulo: e.target.value })}
                  placeholder="Rótulo (ex: Pessoal)"
                  className="sm:w-32 bg-surface-dark border border-cosmic-light/20 rounded-xl px-3 py-2 text-xs text-cosmic-light focus:outline-none focus:border-brand-primary"
                />

                <div className="flex items-center gap-1 justify-end shrink-0">
                  <button
                    type="button"
                    disabled={disabled}
                    onClick={() => handleDefinirPrincipal(index)}
                    title={contato.principal ? 'Contato principal' : 'Marcar como principal'}
                    className={clsx(
                      'p-2 rounded-lg transition-colors border',
                      contato.principal
                        ? 'text-stellar-yellow bg-stellar-yellow/10 border-stellar-yellow/30'
                        : 'text-cosmic-light/50 border-transparent hover:text-stellar-yellow hover:bg-white/5'
                    )}
                  >
                    <Star className={clsx('w-4 h-4', contato.principal && 'fill-stellar-yellow')} />
                  </button>

                  <button
                    type="button"
                    disabled={disabled}
                    onClick={() => handleRemover(index)}
                    title="Remover contato"
                    className="p-2 rounded-lg text-cosmic-light/60 hover:text-red-400 hover:bg-red-400/10 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {contato.erro && (
                <p className="text-[11px] text-red-400 pl-1">{contato.erro}</p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ContatosSection;
