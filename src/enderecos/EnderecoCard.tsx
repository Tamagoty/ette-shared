// src/enderecos/EnderecoCard.tsx
import React from 'react';
import { motion } from 'framer-motion';
import { MapPin, Edit2, Users, Map, Trash2 } from 'lucide-react';
import { clsx } from 'clsx';
import { mascaraCEPPonto, type EnderecoBase } from '../adapters/enderecoAdapter.js';

export interface EnderecoCardProps {
  endereco: EnderecoBase;
  onVerMoradores: () => void;
  onEditar: () => void;
  onExcluir?: () => void;
  /** Quando true, exibe o botão de excluir somente quando totalMoradores === 0 */
  onlyDeleteWhenEmpty?: boolean;
  className?: string;
}

export const EnderecoCard: React.FC<EnderecoCardProps> = ({
  endereco,
  onVerMoradores,
  onEditar,
  onExcluir,
  onlyDeleteWhenEmpty = false,
  className,
}) => {
  const totalMoradores = endereco.totalMoradores ?? 0;
  const isVazio = totalMoradores === 0;
  const podeExcluir = Boolean(onExcluir) && (!onlyDeleteWhenEmpty || isVazio);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.94 }}
      whileHover={{ y: -4 }}
      transition={{ type: 'spring', stiffness: 300, damping: 22 }}
      className={clsx(
        'relative flex flex-col p-5 rounded-3xl backdrop-blur-xl border border-[var(--color-cosmic-light,#3BBDD9)]/15 bg-[var(--color-surface-dark,#094559)]/70 hover:border-[var(--color-brand-primary,#3BAA51)]/40 transition-all duration-300 group shadow-lg overflow-hidden h-full',
        className
      )}
    >
      {/* Brilho sutil no canto */}
      <div className="absolute top-0 right-0 w-24 h-24 rounded-full blur-[40px] pointer-events-none transition-colors bg-[var(--color-brand-primary,#3BAA51)]/5 group-hover:bg-[var(--color-brand-primary,#3BAA51)]/15" />

      {/* Cabeçalho: Ícone + Logradouro + CEP/Bairro */}
      <div className="z-10 flex gap-3.5 items-start mb-4">
        <div className="flex items-center justify-center w-11 h-11 rounded-xl bg-[var(--color-cosmic-void,#040F1A)]/70 border border-[var(--color-cosmic-light,#3BBDD9)]/15 text-[var(--color-brand-primary,#3BAA51)] shadow-inner shrink-0">
          <MapPin size={20} />
        </div>
        <div className="flex flex-col min-w-0 flex-1">
          <h3
            className="text-base sm:text-lg font-bold text-[var(--color-surface-light,#F0F9FF)] line-clamp-2 leading-tight"
            title={endereco.logradouro}
          >
            {endereco.logradouro || 'Logradouro não informado'}
          </h3>
          <div className="flex items-center gap-2 mt-1.5 flex-wrap">
            <span className="px-2 py-0.5 rounded text-[10px] font-mono border bg-[var(--color-cosmic-light,#3BBDD9)]/10 text-[var(--color-cosmic-light,#8EAEBD)] border-[var(--color-cosmic-light,#3BBDD9)]/20">
              {endereco.cep ? mascaraCEPPonto(endereco.cep) : 'Sem CEP'}
            </span>
            {endereco.bairro && (
              <span className="text-[11px] font-bold text-[var(--color-cosmic-light,#8EAEBD)] uppercase tracking-wider truncate">
                {endereco.bairro}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Cidade / UF */}
      <div className="z-10 flex items-center gap-1.5 text-xs text-[var(--color-cosmic-light,#8EAEBD)] border-t border-[var(--color-cosmic-light,#3BBDD9)]/10 pt-3.5 mb-4">
        <Map size={14} className="shrink-0 text-amber-400" />
        <span className="truncate">
          {endereco.cidade || 'Cidade N/D'}
          {endereco.uf ? ` - ${endereco.uf}` : ''}
        </span>
      </div>

      {/* Ações no Rodapé */}
      <div className="z-10 flex items-center gap-2 mt-auto">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onVerMoradores();
          }}
          className={clsx(
            'flex-1 py-2.5 px-3 rounded-xl font-bold text-xs flex justify-center items-center gap-2 transition-all border shadow-sm cursor-pointer',
            isVazio
              ? 'bg-[var(--color-cosmic-void,#040F1A)]/60 text-[var(--color-cosmic-light,#8EAEBD)] border-[var(--color-cosmic-light,#3BBDD9)]/20 hover:text-[var(--color-surface-light,#F0F9FF)]'
              : 'bg-[var(--color-brand-primary,#3BAA51)]/15 text-[var(--color-brand-primary,#3BAA51)] border-[var(--color-brand-primary,#3BAA51)]/35 hover:bg-[var(--color-brand-primary,#3BAA51)] hover:text-[var(--color-brand-contrast,#ffffff)]'
          )}
        >
          <Users size={15} />
          {isVazio ? 'Rua Vazia' : `Ver Moradores (${totalMoradores})`}
        </button>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onEditar();
          }}
          className="p-2.5 rounded-xl bg-[var(--color-cosmic-void,#040F1A)]/60 border border-[var(--color-cosmic-light,#3BBDD9)]/20 text-[var(--color-cosmic-light,#8EAEBD)] hover:text-[var(--color-surface-light,#F0F9FF)] hover:border-[var(--color-brand-primary,#3BAA51)]/50 transition-colors cursor-pointer"
          title="Editar Rua / CEP"
        >
          <Edit2 size={16} />
        </button>

        {podeExcluir && onExcluir && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onExcluir();
            }}
            className="p-2.5 rounded-xl bg-[var(--color-cosmic-void,#040F1A)]/60 border border-[var(--color-cosmic-light,#3BBDD9)]/20 text-[var(--color-cosmic-light,#8EAEBD)] hover:text-red-400 hover:border-red-500/40 hover:bg-red-500/10 transition-colors cursor-pointer"
            title="Excluir Localidade"
          >
            <Trash2 size={16} />
          </button>
        )}
      </div>
    </motion.div>
  );
};

export default EnderecoCard;
