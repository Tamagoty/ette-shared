// src/mensagens/GavetaMensagemForm.tsx
import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Save, Loader2, MessageSquare, PlusCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import type {
  ModeloMensagemBase,
  VariavelMensagem,
  BlocoEspecialMensagem,
} from './types.js';

export interface GavetaMensagemFormProps<T extends ModeloMensagemBase = ModeloMensagemBase> {
  isOpen: boolean;
  onClose: () => void;
  modeloInicial?: Partial<T> | null;
  onSalvar: (modelo: Partial<T>) => Promise<T | void>;
  onSucesso: () => void;
  /** Lista de variáveis clicáveis para inserção na posição do cursor */
  variaveis?: VariavelMensagem[];
  /** Blocos especiais / condicionais clicáveis (opcional) */
  blocosEspeciais?: BlocoEspecialMensagem[];
  placeholderNome?: string;
  placeholderConteudo?: string;
}

export function GavetaMensagemForm<T extends ModeloMensagemBase = ModeloMensagemBase>({
  isOpen,
  onClose,
  modeloInicial,
  onSalvar,
  onSucesso,
  variaveis = [],
  blocosEspeciais = [],
  placeholderNome = 'Ex: Aviso 1 - Confirmação de Atendimento',
  placeholderConteudo = 'Olá {{PRIMEIRO_NOME}}, ...',
}: GavetaMensagemFormProps<T>) {
  const [salvando, setSalvando] = useState(false);
  const [modelo, setModelo] = useState<Partial<T>>({ name: '', content: '' } as Partial<T>);

  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (isOpen) {
      if (modeloInicial) {
        setModelo(modeloInicial);
      } else {
        setModelo({ name: '', content: '' } as Partial<T>);
      }
    }
  }, [isOpen, modeloInicial]);

  const handleInserirVariavel = (variavel: string) => {
    if (!textareaRef.current) return;

    const textarea = textareaRef.current;
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const textoAtual = modelo.content || '';

    const novoTexto = textoAtual.substring(0, start) + variavel + textoAtual.substring(end);
    setModelo((prev) => ({ ...prev, content: novoTexto }));

    setTimeout(() => {
      textarea.focus();
      textarea.setSelectionRange(start + variavel.length, start + variavel.length);
    }, 0);
  };

  const handleSalvar = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!modelo.name?.trim() || !modelo.content?.trim()) {
      toast.error('Nome e Conteúdo são obrigatórios!');
      return;
    }

    setSalvando(true);
    try {
      await onSalvar(modelo);
      toast.success('Modelo salvo com sucesso!');
      onSucesso();
    } catch {
      toast.error('Erro ao salvar modelo.');
    } finally {
      setSalvando(false);
    }
  };

  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[99999] flex justify-end">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/60 backdrop-blur-sm cursor-pointer"
          />

          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="relative w-full max-w-4xl lg:max-w-5xl bg-surface-dark border-l border-cosmic-light/20 h-full flex flex-col shadow-2xl"
          >
            <div className="p-6 border-b border-cosmic-light/10 bg-cosmic-void flex justify-between items-center shrink-0">
              <h2 className="text-xl font-bold text-surface-light flex items-center gap-2">
                <MessageSquare className="text-stellar-yellow" />
                {modelo.id ? 'Editar Modelo de Mensagem' : 'Novo Modelo de Mensagem'}
              </h2>
              <button
                type="button"
                onClick={onClose}
                className="text-cosmic-light hover:text-red-400 p-2 bg-white/5 rounded-full transition-colors cursor-pointer"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSalvar} className="flex-1 flex flex-col overflow-hidden">
              <div className="flex-1 overflow-y-auto custom-scrollbar p-6 flex flex-col gap-6">
                <div>
                  <label className="block text-xs font-bold text-cosmic-light uppercase tracking-wider mb-2">
                    Nome do Modelo
                  </label>
                  <input
                    type="text"
                    required
                    value={modelo.name || ''}
                    onChange={(e) => setModelo((prev) => ({ ...prev, name: e.target.value }))}
                    placeholder={placeholderNome}
                    className="w-full bg-cosmic-void/80 border border-cosmic-light/20 rounded-xl py-3.5 px-4 text-white focus:border-stellar-yellow outline-none transition-all font-bold text-sm"
                  />
                </div>

                <div className="flex-1 flex flex-col min-h-[220px]">
                  <label className="block text-xs font-bold text-cosmic-light uppercase tracking-wider mb-2 flex justify-between items-center">
                    <span>Conteúdo da Mensagem</span>
                    {variaveis.length > 0 && (
                      <span className="text-[10px] text-cosmic-light normal-case font-normal">
                        Use o cursor para clicar nas variáveis e inseri-las
                      </span>
                    )}
                  </label>
                  <textarea
                    ref={textareaRef}
                    required
                    value={modelo.content || ''}
                    onChange={(e) => setModelo((prev) => ({ ...prev, content: e.target.value }))}
                    placeholder={placeholderConteudo}
                    className="flex-1 min-h-[200px] w-full bg-cosmic-void/80 border border-cosmic-light/20 rounded-xl py-3.5 px-4 text-sm text-surface-light font-mono focus:border-stellar-yellow outline-none transition-all resize-none custom-scrollbar"
                  />
                </div>

                {(variaveis.length > 0 || blocosEspeciais.length > 0) && (
                  <div className="bg-surface-dark/60 border border-cosmic-light/15 rounded-2xl p-5 shadow-inner">
                    {variaveis.length > 0 && (
                      <>
                        <div className="flex items-center justify-between mb-3">
                          <p className="text-xs font-bold text-stellar-yellow uppercase tracking-wider flex items-center gap-1.5">
                            <PlusCircle size={14} /> Variáveis Inteligentes (Clique para Inserir no Cursor)
                          </p>
                          <span className="text-[10px] text-cosmic-light">
                            {variaveis.length} variáveis disponíveis
                          </span>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2.5">
                          {variaveis.map((v) => (
                            <button
                              key={v.cod}
                              type="button"
                              onClick={() => handleInserirVariavel(v.cod)}
                              className="p-2.5 bg-cosmic-void/90 hover:bg-stellar-yellow/10 border border-cosmic-light/20 hover:border-stellar-yellow/50 rounded-xl text-left transition-all group flex items-start gap-2.5 shadow-sm cursor-pointer"
                              title={`Inserir ${v.cod}`}
                            >
                              <PlusCircle
                                size={14}
                                className="text-stellar-yellow opacity-50 group-hover:opacity-100 shrink-0 mt-0.5"
                              />
                              <div className="min-w-0 flex-1">
                                <p className="text-xs font-bold font-mono text-surface-light group-hover:text-stellar-yellow truncate transition-colors">
                                  {v.cod}
                                </p>
                                <p className="text-[10px] text-cosmic-light leading-snug mt-0.5 line-clamp-2">
                                  {v.desc}
                                </p>
                              </div>
                            </button>
                          ))}
                        </div>
                      </>
                    )}

                    {blocosEspeciais.length > 0 && (
                      <div className="mt-4 pt-3 border-t border-cosmic-light/10 flex flex-wrap gap-2.5">
                        {blocosEspeciais.map((bloco) => (
                          <button
                            key={bloco.label}
                            type="button"
                            onClick={() => handleInserirVariavel(bloco.snippet)}
                            className={
                              bloco.colorClass ||
                              'px-3.5 py-2 bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer shadow-sm'
                            }
                          >
                            <PlusCircle size={13} />
                            {bloco.label}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>

              <div className="p-5 border-t border-cosmic-light/10 bg-cosmic-void shrink-0 flex justify-between items-center gap-3">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-6 py-3 rounded-xl text-cosmic-light font-bold hover:text-white hover:bg-white/5 transition-colors cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={salvando}
                  className="px-8 bg-stellar-yellow text-surface-dark hover:bg-opacity-90 py-3 rounded-xl flex items-center justify-center gap-2 font-extrabold transition-all shadow-[0_0_15px_rgba(251,191,36,0.3)] disabled:opacity-50 cursor-pointer"
                >
                  {salvando ? <Loader2 size={18} className="animate-spin" /> : <Save size={18} />} Salvar Modelo
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body
  );
}
