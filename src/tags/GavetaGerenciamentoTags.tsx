// src/tags/GavetaGerenciamentoTags.tsx
import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { motion } from 'framer-motion';
import { X, Plus, Edit2, Trash2, Tag as TagIcon, Check, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { Button } from '../ui/Button.js';
import type { TagItem, TagsDataProvider } from './types.js';

export interface GavetaGerenciamentoTagsProps {
  isOpen: boolean;
  onClose: () => void;
  provider: TagsDataProvider;
  onSuccess?: () => void;
  titulo?: string;
  subtitulo?: string;
}

const CORES_PREDEFINIDAS = [
  '#4CAF50', // Verde Agro
  '#3B82F6', // Azul
  '#10B981', // Esmeralda
  '#F59E0B', // Âmbar
  '#EF4444', // Vermelho
  '#A855F7', // Roxo
  '#EC4899', // Rosa
  '#06B6D4', // Ciano
  '#84CC16', // Lima
];

const ICONES_SUGERIDOS = [
  '⭐', '👑', '💎', '🔥', '❤️', '💜', '💛', '💚', '💙', '🖤',
  '⚠️', '🚨', '✅', '❌', '⏳', '🔔', '✨', '🎯', '🏷️', '📌',
  '👤', '👥', '🤝', '💼', '🏢', '🏭', '🛍️', '🛒', '📦', '🚚',
  '💳', '💰', '💸', '🎁', '🎟️', '📺', '📸', '💬', '📞', '📍',
  '🏠', '🌾', '🚜', '👗', '🥤', '🍲', '🧴', '🌸', '🎉', '🚀',
];

/** Calcula luminância de cor hex para garantir contraste legível em tags escuras/pretas */
function getTagContrastStyle(cor?: string | null): React.CSSProperties {
  if (!cor) {
    return {
      backgroundColor: 'rgba(255, 255, 255, 0.08)',
      borderColor: 'rgba(156, 163, 175, 0.45)',
      color: '#F3F4F6',
    };
  }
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
        backgroundColor: 'rgba(255, 255, 255, 0.10)',
        borderColor: 'rgba(156, 163, 175, 0.6)',
        color: '#F3F4F6',
      };
    }
  }

  return {
    backgroundColor: `${cor}24`,
    borderColor: `${cor}70`,
    color: cor,
  };
}

export const GavetaGerenciamentoTags: React.FC<GavetaGerenciamentoTagsProps> = ({
  isOpen,
  onClose,
  provider,
  onSuccess,
  titulo = 'Gerenciar Etiquetas',
  subtitulo = 'Crie e edite tags de classificação',
}) => {
  const [tags, setTags] = useState<TagItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [salvando, setSalvando] = useState(false);

  const [tagId, setTagId] = useState<string | null>(null);
  const [nome, setNome] = useState('');
  const [icone, setIcone] = useState('');
  const [cor, setCor] = useState('#4CAF50');

  const carregarTags = async () => {
    setLoading(true);
    try {
      const data = await provider.listarTags();
      setTags(data || []);
    } catch (err: any) {
      console.error(err);
      toast.error(`Erro ao carregar tags: ${err?.message || 'Falha inesperada'}`);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      carregarTags();
      const originalOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      return () => {
        document.body.style.overflow = originalOverflow;
      };
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  const limparForm = () => {
    setTagId(null);
    setNome('');
    setIcone('');
    setCor('#4CAF50');
  };

  const handleSalvar = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nome.trim()) {
      toast.error('O nome da tag é obrigatório.');
      return;
    }

    setSalvando(true);
    try {
      const payload = {
        nome: nome.trim(),
        icone: icone.trim() || null,
        cor,
      };

      if (tagId) {
        await provider.atualizarTag(tagId, payload);
        toast.success('Tag atualizada com sucesso!');
      } else {
        await provider.criarTag(payload);
        toast.success('Tag criada com sucesso!');
      }

      limparForm();
      await carregarTags();
      onSuccess?.();
    } catch (err: any) {
      console.error(err);
      toast.error(`Erro ao salvar tag: ${err?.message || 'Falha inesperada'}`);
    } finally {
      setSalvando(false);
    }
  };

  const handleEditar = (tag: TagItem) => {
    setTagId(tag.id);
    setNome(tag.nome);
    setIcone(tag.icone || '');
    setCor(tag.cor || '#4CAF50');
  };

  const handleExcluir = async (id: string, tagNome: string) => {
    const confirmado = window.confirm(
      `Tem certeza de que deseja excluir a tag "${tagNome}"? Ela será removida de todos os cadastros.`
    );
    if (!confirmado) return;

    setLoading(true);
    try {
      await provider.excluirTag(id);
      toast.success('Tag excluída com sucesso!');

      if (tagId === id) {
        limparForm();
      }

      await carregarTags();
      onSuccess?.();
    } catch (err: any) {
      console.error(err);
      toast.error(`Erro ao excluir tag: ${err?.message || 'Falha inesperada'}`);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return createPortal(
    <>
      <div
        onClick={onClose}
        className="fixed inset-0 z-[9990] bg-cosmic-void/80 backdrop-blur-md"
      />

      <motion.div
        initial={{ x: '100%' }}
        animate={{ x: 0 }}
        exit={{ x: '100%' }}
        transition={{ type: 'spring', damping: 25, stiffness: 200 }}
        className="fixed inset-y-0 right-0 z-[9995] w-full max-w-4xl bg-surface-dark border-l border-cosmic-light/20 shadow-[-15px_0_35px_rgba(0,0,0,0.6)] flex flex-col font-sans"
      >
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-cosmic-light/10 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-brand-primary/10 rounded-xl border border-brand-primary/30 flex items-center justify-center">
              <TagIcon className="w-5 h-5 text-brand-primary" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-surface-light">{titulo}</h2>
              <p className="text-xs text-cosmic-light">{subtitulo}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl text-cosmic-light hover:text-red-400 hover:bg-red-400/10 transition-all"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Conteúdo */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Formulário */}
          <form
            onSubmit={handleSalvar}
            className="bg-cosmic-void/40 border border-cosmic-light/10 p-5 rounded-2xl space-y-4"
          >
            <h3 className="text-xs font-bold text-surface-light uppercase tracking-wider">
              {tagId ? 'Editar Etiqueta' : 'Nova Etiqueta'}
            </h3>

            <div className="grid grid-cols-4 gap-3">
              <div className="col-span-1 space-y-1">
                <label className="text-[10px] font-bold text-cosmic-light uppercase tracking-wider">
                  Emoji
                </label>
                <input
                  type="text"
                  value={icone}
                  onChange={(e) => setIcone(e.target.value)}
                  placeholder="🏷️"
                  maxLength={4}
                  className="w-full bg-cosmic-void border border-cosmic-light/20 rounded-xl p-3 text-sm text-center text-surface-light focus:outline-none focus:border-brand-primary font-bold"
                />
              </div>

              <div className="col-span-3 space-y-1">
                <label className="text-[10px] font-bold text-cosmic-light uppercase tracking-wider">
                  Nome da Tag
                </label>
                <input
                  type="text"
                  value={nome}
                  onChange={(e) => setNome(e.target.value)}
                  placeholder="Ex: Cliente, Fornecedor, Sócio..."
                  className="w-full bg-cosmic-void border border-cosmic-light/20 rounded-xl p-3 text-sm text-surface-light focus:outline-none focus:border-brand-primary"
                  required
                />
              </div>
            </div>

            {/* Sugestões de Ícones / Emojis */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-[10px] font-bold text-cosmic-light uppercase tracking-wider">
                  Sugestões de Ícones
                </label>
                {icone && (
                  <button
                    type="button"
                    onClick={() => setIcone('')}
                    className="text-[10px] font-bold text-cosmic-light/70 hover:text-red-400 transition-colors"
                  >
                    Limpar ícone
                  </button>
                )}
              </div>
              <div className="flex items-center gap-1.5 flex-wrap">
                {ICONES_SUGERIDOS.map((emoji) => (
                  <button
                    key={emoji}
                    type="button"
                    onClick={() => setIcone(emoji)}
                    className={`w-8 h-8 rounded-lg flex items-center justify-center text-base transition-all border ${
                      icone === emoji
                        ? 'bg-brand-primary/20 border-brand-primary scale-110'
                        : 'bg-cosmic-void/60 border-cosmic-light/10 hover:border-brand-primary/40 hover:bg-cosmic-void'
                    }`}
                    title={`Usar ${emoji}`}
                  >
                    {emoji}
                  </button>
                ))}
              </div>
            </div>

            {/* Seletor de Cor */}
            <div className="space-y-2">
              <label className="text-[10px] font-bold text-cosmic-light uppercase tracking-wider block">
                Cor da Etiqueta
              </label>
              <div className="flex items-center gap-2 flex-wrap">
                {CORES_PREDEFINIDAS.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setCor(c)}
                    style={{ backgroundColor: c }}
                    className={`w-6 h-6 rounded-full transition-transform ${
                      cor.toLowerCase() === c.toLowerCase()
                        ? 'scale-110 ring-2 ring-white ring-offset-2 ring-offset-surface-dark'
                        : 'opacity-70 hover:opacity-100'
                    }`}
                    title={c}
                  />
                ))}
                <input
                  type="color"
                  value={cor}
                  onChange={(e) => setCor(e.target.value)}
                  className="w-7 h-7 rounded-lg bg-transparent border border-cosmic-light/30 cursor-pointer"
                  title="Escolher cor personalizada"
                />
              </div>
            </div>

            <div className="flex gap-2 pt-2">
              {tagId && (
                <Button
                  type="button"
                  variant="ghost"
                  onClick={limparForm}
                  className="flex-1"
                >
                  Cancelar
                </Button>
              )}
              <Button
                type="submit"
                variant="brand"
                isLoading={salvando}
                icon={tagId ? <Check className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                className="flex-1"
              >
                {tagId ? 'Salvar Alterações' : 'Criar Etiqueta'}
              </Button>
            </div>
          </form>

          {/* Listagem de Tags */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold text-cosmic-light uppercase tracking-wider">
                Etiquetas Cadastradas ({tags.length})
              </h3>
            </div>

            {loading ? (
              <div className="flex justify-center py-8 text-brand-primary">
                <Loader2 className="w-6 h-6 animate-spin" />
              </div>
            ) : tags.length === 0 ? (
              <div className="text-center py-8 bg-cosmic-void/30 border border-dashed border-cosmic-light/20 rounded-2xl">
                <p className="text-xs text-cosmic-light">Nenhuma etiqueta cadastrada ainda.</p>
              </div>
            ) : (
              <div className="flex flex-wrap gap-2.5">
                {tags.map((tag) => {
                  const tagStyle = getTagContrastStyle(tag.cor);
                  const isEditing = tagId === tag.id;
                  return (
                    <div
                      key={tag.id}
                      style={tagStyle}
                      className={`group inline-flex items-center gap-1.5 pl-3 pr-1.5 py-1.5 rounded-full text-xs font-bold border transition-all shadow-sm ${
                        isEditing ? 'ring-2 ring-brand-primary ring-offset-2 ring-offset-surface-dark' : 'hover:brightness-110'
                      }`}
                    >
                      {tag.icone && <span className="text-sm leading-none">{tag.icone}</span>}
                      <span className="whitespace-nowrap">{tag.nome}</span>
                      <div className="flex items-center gap-0.5 ml-1 pl-1.5 border-l border-current/25">
                        <button
                          type="button"
                          onClick={() => handleEditar(tag)}
                          className="p-1 rounded-full opacity-70 hover:opacity-100 hover:bg-black/20 transition-all cursor-pointer"
                          title={`Editar "${tag.nome}"`}
                        >
                          <Edit2 className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleExcluir(tag.id, tag.nome)}
                          className="p-1 rounded-full opacity-70 hover:opacity-100 hover:text-red-400 hover:bg-red-500/15 transition-all cursor-pointer"
                          title={`Excluir "${tag.nome}"`}
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </motion.div>
    </>,
    document.body
  );
};

export default GavetaGerenciamentoTags;
