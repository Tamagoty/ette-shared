// src/pessoas/sections/TagsSection.tsx
import React, { useState } from 'react';
import { Tag as TagIcon, Check, Plus, Loader2 } from 'lucide-react';
import { clsx } from 'clsx';
import type { TagCanonica } from '../types.js';

export interface TagsSectionProps {
  tagsDisponiveis: TagCanonica[];
  tagsSelecionadas: TagCanonica[];
  onChange: (tags: TagCanonica[]) => void;
  onCreateTag?: (nome: string) => Promise<TagCanonica>;
  titulo?: string;
  disabled?: boolean;
}

/** Calcula luminância de cor hex para evitar tags pretas invisíveis em fundos escuros */
function getTagStyle(cor?: string | null): React.CSSProperties | undefined {
  if (!cor) return undefined;
  const hex = cor.trim().replace('#', '');
  if (/^[0-9a-fA-F]{3}$|^[0-9a-fA-F]{6}$/.test(hex)) {
    const fullHex =
      hex.length === 3
        ? hex
            .split('')
            .map((c) => c + c)
            .join('')
        : hex;
    const r = parseInt(fullHex.slice(0, 2), 16) / 255;
    const g = parseInt(fullHex.slice(2, 4), 16) / 255;
    const b = parseInt(fullHex.slice(4, 6), 16) / 255;
    const luminance = 0.2126 * r + 0.7152 * g + 0.0722 * b;

    if (luminance < 0.18) {
      return {
        borderColor: 'rgba(156, 163, 175, 0.7)',
        backgroundColor: 'rgba(255, 255, 255, 0.14)',
        color: '#F3F4F6',
      };
    }
  }
  return {
    borderColor: cor,
    backgroundColor: `${cor}22`,
    color: cor,
  };
}

export const TagsSection: React.FC<TagsSectionProps> = ({
  tagsDisponiveis,
  tagsSelecionadas,
  onChange,
  onCreateTag,
  titulo = 'Tags / Etiquetas',
  disabled = false,
}) => {
  const [novaTag, setNovaTag] = useState('');
  const [criando, setCriando] = useState(false);
  const selecionadasIds = new Set(tagsSelecionadas.map((t) => t.id));

  const toggleTag = (tag: TagCanonica) => {
    if (selecionadasIds.has(tag.id)) {
      onChange(tagsSelecionadas.filter((t) => t.id !== tag.id));
    } else {
      onChange([...tagsSelecionadas, tag]);
    }
  };

  const handleCriar = async () => {
    if (!onCreateTag || !novaTag.trim() || criando) return;
    setCriando(true);
    try {
      const criada = await onCreateTag(novaTag.trim());
      setNovaTag('');
      if (criada && !selecionadasIds.has(criada.id)) {
        onChange([...tagsSelecionadas, criada]);
      }
    } finally {
      setCriando(false);
    }
  };

  if (tagsDisponiveis.length === 0 && !onCreateTag) return null;

  return (
    <div className="space-y-2.5">
      <h3 className="text-xs font-bold uppercase tracking-wider text-cosmic-light flex items-center gap-2">
        <TagIcon className="w-4 h-4 text-brand-primary" /> {titulo}
      </h3>

      <div className="flex flex-wrap gap-2">
        {tagsDisponiveis.map((tag) => {
          const ativa = selecionadasIds.has(tag.id);
          return (
            <button
              key={tag.id}
              type="button"
              disabled={disabled}
              onClick={() => toggleTag(tag)}
              style={ativa ? getTagStyle(tag.cor) : undefined}
              className={clsx(
                'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border transition-all disabled:opacity-50',
                ativa
                  ? 'bg-brand-primary/15 border-brand-primary text-brand-primary shadow-sm'
                  : 'bg-cosmic-void/40 border-cosmic-light/20 text-cosmic-light hover:border-cosmic-light/40 hover:text-surface-light'
              )}
            >
              {ativa && <Check className="w-3.5 h-3.5" />}
              {(tag.emoji || tag.icone) && <span>{tag.emoji || tag.icone}</span>}
              <span>{tag.nome}</span>
            </button>
          );
        })}
      </div>

      {onCreateTag && (
        <div className="flex items-center gap-2 pt-1">
          <input
            type="text"
            disabled={disabled || criando}
            value={novaTag}
            onChange={(e) => setNovaTag(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                handleCriar();
              }
            }}
            placeholder="Nova etiqueta rápida..."
            className="bg-surface-dark/70 border border-cosmic-light/20 rounded-xl px-3 py-1.5 text-xs text-surface-light focus:outline-none focus:border-brand-primary w-52"
          />
          <button
            type="button"
            disabled={disabled || criando || !novaTag.trim()}
            onClick={handleCriar}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold bg-brand-primary/15 text-brand-primary border border-brand-primary/30 hover:bg-brand-primary hover:text-white transition-all disabled:opacity-40"
          >
            {criando ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Plus className="w-3.5 h-3.5" />}
            Criar
          </button>
        </div>
      )}
    </div>
  );
};

export default TagsSection;
