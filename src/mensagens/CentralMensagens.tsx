// src/mensagens/CentralMensagens.tsx
import { useState, useEffect, useCallback } from 'react';
import { MessageSquare, Plus, Edit2, Trash2, Loader2, Megaphone, Search } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import { ConfirmModal, useConfirmModal } from '../ui/ConfirmModal.js';
import { GavetaMensagemForm } from './GavetaMensagemForm.js';
import type {
  ModeloMensagemBase,
  VariavelMensagem,
  BlocoEspecialMensagem,
  MensagensAdapter,
} from './types.js';

export interface CentralMensagensProps<T extends ModeloMensagemBase = ModeloMensagemBase> {
  adapter: MensagensAdapter<T>;
  variaveis?: VariavelMensagem[];
  blocosEspeciais?: BlocoEspecialMensagem[];
  titulo?: string;
  subtitulo?: string;
  placeholderNome?: string;
  placeholderConteudo?: string;
}

export function CentralMensagens<T extends ModeloMensagemBase = ModeloMensagemBase>({
  adapter,
  variaveis = [],
  blocosEspeciais = [],
  titulo = 'Textos Pré-Definidos',
  subtitulo = 'Gerencie os textos que a sua equipe utiliza para notificar os clientes.',
  placeholderNome,
  placeholderConteudo,
}: CentralMensagensProps<T>) {
  const [modelos, setModelos] = useState<T[]>([]);
  const [loading, setLoading] = useState(true);
  const [busca, setBusca] = useState('');

  const [gavetaAberta, setGavetaAberta] = useState(false);
  const [modeloSelecionado, setModeloSelecionado] = useState<Partial<T> | null>(null);

  const { confirmModalProps, confirm } = useConfirmModal();

  const carregarModelos = useCallback(async () => {
    setLoading(true);
    try {
      const dados = await adapter.listarModelos();
      setModelos(dados);
    } catch {
      toast.error('Erro ao carregar modelos de mensagem.');
    } finally {
      setLoading(false);
    }
  }, [adapter]);

  useEffect(() => {
    carregarModelos();
  }, [carregarModelos]);

  const handleExcluir = (modelo: T) => {
    confirm({
      title: 'Excluir Modelo de Mensagem',
      message: `Tem certeza que deseja apagar o modelo "${modelo.name}" permanentemente?`,
      actionLabel: 'Excluir',
      actionVariant: 'danger',
      onConfirm: async () => {
        try {
          await adapter.excluirModelo(modelo.id);
          toast.success('Modelo apagado com sucesso.');
          carregarModelos();
        } catch {
          toast.error('Erro ao excluir o modelo.');
        }
      },
    });
  };

  const termo = busca.trim().toLowerCase();
  const modelosFiltrados = termo
    ? modelos.filter(
        (m) =>
          m.name.toLowerCase().includes(termo) ||
          m.content.toLowerCase().includes(termo)
      )
    : modelos;

  return (
    <div className="space-y-6 max-w-7xl mx-auto animate-in fade-in duration-500 pb-10">
      <div className="glass-panel rounded-3xl p-6 shadow-lg flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-surface-light flex items-center gap-2">
            <Megaphone className="text-stellar-yellow" /> {titulo}
          </h2>
          <p className="text-sm text-cosmic-light mt-1">{subtitulo}</p>
        </div>
        <button
          type="button"
          onClick={() => {
            setModeloSelecionado(null);
            setGavetaAberta(true);
          }}
          className="w-full sm:w-auto px-6 py-3 rounded-xl bg-stellar-yellow hover:bg-stellar-yellow/90 text-surface-dark font-extrabold flex items-center justify-center gap-2 transition-all shadow-[0_0_15px_rgba(251,191,36,0.3)] cursor-pointer"
        >
          <Plus size={20} /> Novo Modelo
        </button>
      </div>

      {modelos.length > 0 && (
        <div className="relative">
          <Search
            size={16}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-cosmic-light/60 pointer-events-none"
          />
          <input
            type="text"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            placeholder="Buscar modelo por nome ou conteúdo..."
            className="w-full pl-11 pr-4 py-3 rounded-2xl bg-cosmic-void/70 border border-cosmic-light/15 text-sm text-surface-light placeholder:text-cosmic-light/50 focus:outline-none focus:border-stellar-yellow/50 transition-all"
          />
        </div>
      )}

      {loading ? (
        <div className="flex flex-col items-center justify-center py-32 text-stellar-yellow gap-4">
          <Loader2 size={40} className="animate-spin" />
        </div>
      ) : modelosFiltrados.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 bg-surface-dark/40 border border-dashed border-cosmic-light/20 rounded-3xl">
          <MessageSquare size={48} className="text-cosmic-light/30 mb-4" />
          <h3 className="text-xl font-bold text-surface-light">
            {busca ? 'Nenhum modelo encontrado' : 'Nenhum modelo criado'}
          </h3>
          <p className="text-cosmic-light text-sm mt-2">
            {busca
              ? 'Tente outro termo de busca.'
              : 'Clique em "Novo Modelo" para começar a criar os seus atalhos de texto.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
          <AnimatePresence>
            {modelosFiltrados.map((m) => (
              <motion.div
                key={m.id}
                layout
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="flex flex-col p-5 rounded-3xl bg-cosmic-void/80 border border-cosmic-light/10 hover:border-stellar-yellow/30 transition-all group shadow-lg"
              >
                <div className="flex justify-between items-start mb-3 border-b border-cosmic-light/10 pb-3">
                  <h3 className="text-lg font-bold text-surface-light group-hover:text-stellar-yellow transition-colors flex items-center gap-2">
                    <MessageSquare size={16} className="text-stellar-yellow opacity-70 shrink-0" /> {m.name}
                  </h3>
                  <div className="flex items-center gap-1 opacity-100 sm:opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
                    <button
                      type="button"
                      onClick={() => {
                        setModeloSelecionado(m);
                        setGavetaAberta(true);
                      }}
                      className="p-2 bg-white/5 rounded-lg hover:bg-pc-blue/20 hover:text-pc-blue text-cosmic-light transition-colors cursor-pointer"
                      title="Editar modelo"
                    >
                      <Edit2 size={14} />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleExcluir(m)}
                      className="p-2 bg-white/5 rounded-lg hover:bg-red-500/20 hover:text-red-400 text-cosmic-light transition-colors cursor-pointer"
                      title="Excluir modelo"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
                <div className="flex-1 bg-surface-dark/50 p-3 rounded-xl border border-cosmic-light/5">
                  <p className="text-xs text-cosmic-light/80 whitespace-pre-wrap line-clamp-4 font-mono leading-relaxed">
                    {m.content}
                  </p>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}

      <GavetaMensagemForm
        isOpen={gavetaAberta}
        onClose={() => setGavetaAberta(false)}
        modeloInicial={modeloSelecionado}
        onSalvar={adapter.salvarModelo}
        onSucesso={() => {
          setGavetaAberta(false);
          carregarModelos();
        }}
        variaveis={variaveis}
        blocosEspeciais={blocosEspeciais}
        placeholderNome={placeholderNome}
        placeholderConteudo={placeholderConteudo}
      />

      <ConfirmModal {...confirmModalProps} />
    </div>
  );
}
