// src/patrimonio/components/PatrimonioInventarioModal.tsx
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  X, 
  ClipboardCheck, 
  Search, 
  CheckCircle2, 
  AlertTriangle, 
  MapPin, 
  Check, 
  Box,
  Building2 
} from 'lucide-react';
import type { 
  PatrimonioBem, 
  PatrimonioLocal, 
  CondicaoFisica 
} from '../types/index.js';

export interface PatrimonioInventarioModalProps {
  isOpen: boolean;
  onClose: () => void;
  bens: PatrimonioBem[];
  locais: PatrimonioLocal[];
  onRegistrarConferencia: (dados: {
    bemId: string;
    localEncontradoId?: string;
    houveDivergenciaLocal: boolean;
    condicaoEncontrada: CondicaoFisica;
    observacoes?: string;
  }) => Promise<void>;
}

export const PatrimonioInventarioModal: React.FC<PatrimonioInventarioModalProps> = ({
  isOpen,
  onClose,
  bens,
  locais,
  onRegistrarConferencia,
}) => {
  const [codigoInput, setCodigoInput] = useState('');
  const [bemSelecionado, setBemSelecionado] = useState<PatrimonioBem | null>(null);
  const [localEncontradoId, setLocalEncontradoId] = useState<string>('');
  const [condicaoEncontrada, setCondicaoEncontrada] = useState<CondicaoFisica>('bom');
  const [observacoes, setObservacoes] = useState('');
  const [conferidosIds, setConferidosIds] = useState<Set<string>>(new Set());
  const [salvando, setSalvando] = useState(false);
  const [mensagemSucesso, setMensagemSucesso] = useState('');

  const buscarPorCodigo = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const termo = codigoInput.trim().toLowerCase();
    if (!termo) return;

    const encontrado = bens.find(
      (b) =>
        b.codigo_patrimonio.toLowerCase() === termo ||
        b.codigo_patrimonio.toLowerCase().includes(termo)
    );

    if (encontrado) {
      setBemSelecionado(encontrado);
      setLocalEncontradoId(encontrado.local_id || '');
      setCondicaoEncontrada(encontrado.condicao_fisica || 'bom');
      setObservacoes('');
    } else {
      alert(`Nenhum bem patrimonial localizado com o código: ${codigoInput}`);
    }
  };

  const handleConfirmarConferencia = async () => {
    if (!bemSelecionado) return;
    setSalvando(true);
    try {
      const houveDivergencia = localEncontradoId !== (bemSelecionado.local_id || '');
      await onRegistrarConferencia({
        bemId: bemSelecionado.id,
        localEncontradoId: localEncontradoId || undefined,
        houveDivergenciaLocal: houveDivergencia,
        condicaoEncontrada,
        observacoes: observacoes.trim() || undefined,
      });

      setConferidosIds((prev) => new Set(prev).add(bemSelecionado.id));
      setMensagemSucesso(`Bem ${bemSelecionado.codigo_patrimonio} conferido com sucesso!`);
      setBemSelecionado(null);
      setCodigoInput('');

      setTimeout(() => setMensagemSucesso(''), 3000);
    } catch (err) {
      console.error('Erro ao registrar conferência:', err);
    } finally {
      setSalvando(false);
    }
  };

  const totalConferidos = conferidosIds.size;
  const percentualProgresso = bens.length > 0 ? (totalConferidos / bens.length) * 100 : 0;

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/80 backdrop-blur-sm"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="relative w-full max-w-xl bg-[#0d1527] border border-slate-700 rounded-3xl p-6 shadow-2xl z-10 text-slate-100 space-y-5"
          >
            {/* Header */}
            <div className="flex items-center justify-between pb-4 border-b border-slate-800">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
                  <ClipboardCheck className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white">
                    Auditoria & Inventário Físico
                  </h3>
                  <p className="text-xs text-slate-400">
                    Conferência rápida em campo por código ou leitor
                  </p>
                </div>
              </div>
              <button
                onClick={onClose}
                className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* BARRA DE PROGRESSO */}
            <div className="p-3.5 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-400">Progresso do Inventário:</span>
                <span className="font-bold text-cyan-400">
                  {totalConferidos} de {bens.length} ativos ({percentualProgresso.toFixed(0)}%)
                </span>
              </div>
              <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                <div
                  className="bg-gradient-to-r from-cyan-500 to-emerald-500 h-full rounded-full transition-all"
                  style={{ width: `${percentualProgresso}%` }}
                />
              </div>
            </div>

            {/* CAMPO DE LEITURA / BIPAGEM */}
            <form onSubmit={buscarPorCodigo} className="flex gap-2">
              <div className="relative flex-1">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type="text"
                  value={codigoInput}
                  onChange={(e) => setCodigoInput(e.target.value)}
                  placeholder="Bipe ou digite o código (ex: PAT-2026-0001)..."
                  autoFocus
                  className="w-full pl-10 pr-4 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-sm text-white placeholder-slate-400 focus:outline-none focus:border-cyan-500 font-mono"
                />
              </div>
              <button
                type="submit"
                className="px-5 py-2.5 bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold rounded-xl transition-all cursor-pointer"
              >
                Localizar
              </button>
            </form>

            {mensagemSucesso && (
              <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-semibold flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4" /> {mensagemSucesso}
              </div>
            )}

            {/* FICHA DO BEM LOCALIZADO PARA CONFERÊNCIA */}
            {bemSelecionado ? (
              <div className="p-4 rounded-2xl bg-slate-900/90 border border-cyan-500/40 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="px-2 py-0.5 rounded bg-cyan-500/20 text-cyan-300 font-mono text-xs font-bold">
                      {bemSelecionado.codigo_patrimonio}
                    </span>
                    <h4 className="text-sm font-bold text-white mt-1">{bemSelecionado.nome}</h4>
                  </div>
                  <span className="text-xs text-slate-400 capitalize">
                    {bemSelecionado.categoria_id}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div>
                    <label className="block text-slate-400 mb-1">Local Encontrado:</label>
                    <select
                      value={localEncontradoId}
                      onChange={(e) => setLocalEncontradoId(e.target.value)}
                      className="w-full px-3 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-slate-100 text-xs focus:outline-none focus:border-cyan-500 cursor-pointer"
                      style={{ backgroundColor: '#0f172a', color: '#f8fafc' }}
                    >
                      <option value="" style={{ backgroundColor: '#0f172a', color: '#f8fafc' }}>Sem local definido</option>
                      {locais.map((l) => (
                        <option key={l.id} value={l.id} style={{ backgroundColor: '#0f172a', color: '#f8fafc' }}>
                          {l.nome}
                        </option>
                      ))}
                    </select>
                    {localEncontradoId !== (bemSelecionado.local_id || '') && (
                      <span className="text-[10px] text-amber-400 mt-1 block flex items-center gap-1">
                        <AlertTriangle className="w-3 h-3" /> Divergência do local cadastrado
                      </span>
                    )}
                  </div>

                  <div>
                    <label className="block text-slate-400 mb-1">Condição Física:</label>
                    <select
                      value={condicaoEncontrada}
                      onChange={(e) => setCondicaoEncontrada(e.target.value as CondicaoFisica)}
                      className="w-full px-3 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-slate-100 text-xs focus:outline-none focus:border-cyan-500 cursor-pointer"
                      style={{ backgroundColor: '#0f172a', color: '#f8fafc' }}
                    >
                      <option value="novo" style={{ backgroundColor: '#0f172a', color: '#f8fafc' }}>Novo</option>
                      <option value="excelente" style={{ backgroundColor: '#0f172a', color: '#f8fafc' }}>Excelente</option>
                      <option value="bom" style={{ backgroundColor: '#0f172a', color: '#f8fafc' }}>Bom</option>
                      <option value="regular" style={{ backgroundColor: '#0f172a', color: '#f8fafc' }}>Regular</option>
                      <option value="danificado" style={{ backgroundColor: '#0f172a', color: '#f8fafc' }}>Danificado</option>
                      <option value="sucata" style={{ backgroundColor: '#0f172a', color: '#f8fafc' }}>Inutilizável</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs text-slate-400 mb-1">Observações da Auditoria:</label>
                  <input
                    type="text"
                    value={observacoes}
                    onChange={(e) => setObservacoes(e.target.value)}
                    placeholder="Ex: Etiqueta um pouco gasta, arranhão na lateral..."
                    className="w-full px-3 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-xs text-white"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setBemSelecionado(null)}
                    className="px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-400 hover:text-white"
                  >
                    Cancelar
                  </button>
                  <button
                    type="button"
                    disabled={salvando}
                    onClick={handleConfirmarConferencia}
                    className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-all cursor-pointer"
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>{salvando ? 'Gravando...' : 'Confirmar Presença'}</span>
                  </button>
                </div>
              </div>
            ) : (
              <div className="p-8 text-center rounded-2xl bg-slate-900/40 border border-slate-800 text-slate-500 text-xs">
                <Box className="w-8 h-8 mx-auto text-slate-600 mb-2" />
                Aguardando leitura de código patrimonial para conferência...
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
