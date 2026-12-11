// src/enderecos/ModalEditarLogradouro.tsx
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Save, MapPin, Loader2, Lock } from 'lucide-react';
import toast from 'react-hot-toast';
import {
  buscarCepViaCep,
  mascaraCEPPonto,
  type EnderecoBase,
} from '../adapters/enderecoAdapter.js';
import { Button } from '../ui/Button.js';
import type { AtualizarLogradouroPayload } from './types.js';

export interface ModalEditarLogradouroProps {
  endereco: EnderecoBase;
  onClose: () => void;
  onSave: (id: string, payload: AtualizarLogradouroPayload) => Promise<void>;
  onSuccess?: (payload: AtualizarLogradouroPayload) => void;
}

export const ModalEditarLogradouro: React.FC<ModalEditarLogradouroProps> = ({
  endereco,
  onClose,
  onSave,
  onSuccess,
}) => {
  const [cep, setCep] = useState(endereco.cep ? mascaraCEPPonto(endereco.cep) : '');
  const [logradouro, setLogradouro] = useState(endereco.logradouro || '');
  const [bairro, setBairro] = useState(endereco.bairro || '');
  const [cidade, setCidade] = useState(
    endereco.cidade && endereco.cidade !== 'Desconhecida' ? endereco.cidade : ''
  );
  const [uf, setUf] = useState(endereco.uf || '');

  const [isLoadingCep, setIsLoadingCep] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  // Busca inteligente no ViaCEP quando o usuário digita um CEP novo válido
  useEffect(() => {
    const cepLimpo = cep.replace(/\D/g, '');
    const cepOriginalLimpo = (endereco.cep || '').replace(/\D/g, '');
    if (cepLimpo.length === 8 && cepLimpo !== cepOriginalLimpo) {
      let cancelado = false;
      setIsLoadingCep(true);
      buscarCepViaCep(cepLimpo)
        .then((res) => {
          if (cancelado) return;
          if (res.encontrado && res.endereco) {
            if (res.endereco.logradouro) setLogradouro(res.endereco.logradouro);
            if (res.endereco.bairro) setBairro(res.endereco.bairro);
            if (res.endereco.cidade) setCidade(res.endereco.cidade);
            if (res.endereco.uf) setUf(res.endereco.uf);
            toast.success('Dados preenchidos via CEP!', { id: 'viacep-edit' });
          }
        })
        .finally(() => {
          if (!cancelado) setIsLoadingCep(false);
        });
      return () => {
        cancelado = true;
      };
    }
  }, [cep, endereco.cep]);

  const handleSalvar = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!endereco.id) return;
    if (!logradouro.trim()) {
      toast.error('O nome do logradouro é obrigatório.');
      return;
    }

    setIsSaving(true);
    const toastId = toast.loading('Atualizando logradouro...');

    const payload: AtualizarLogradouroPayload = {
      cep: cep ? cep.replace(/\D/g, '') : null,
      logradouro: logradouro.trim(),
      bairro: bairro.trim() || null,
    };

    try {
      await onSave(endereco.id, payload);
      toast.success('Logradouro atualizado com sucesso!', { id: toastId });
      onSuccess?.(payload);
      onClose();
    } catch (err: any) {
      toast.error(err?.message || 'Falha ao atualizar o logradouro.', { id: toastId });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-cosmic-void/80 backdrop-blur-sm"
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="relative w-full max-w-lg bg-surface-dark border border-cosmic-light/20 rounded-3xl shadow-2xl overflow-hidden"
        >
          <div className="flex items-center justify-between p-6 border-b border-cosmic-light/10 bg-surface-dark/95 backdrop-blur-md">
            <div className="flex flex-col">
              <h2 className="text-xl font-heading font-bold text-surface-light flex items-center gap-2">
                <MapPin className="text-brand-primary w-6 h-6" /> Editar Logradouro
              </h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="p-2 text-cosmic-light hover:text-red-400 bg-cosmic-void/50 hover:bg-red-400/10 rounded-xl transition-colors shrink-0"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <form onSubmit={handleSalvar} className="p-6 space-y-5 bg-cosmic-void/30">
            <div className="space-y-1 relative">
              <label className="text-sm font-medium text-cosmic-light ml-1">CEP</label>
              <div className="relative">
                <input
                  type="text"
                  value={cep}
                  onChange={(e) => setCep(mascaraCEPPonto(e.target.value))}
                  placeholder="00.000-000"
                  className="w-full px-4 py-3 bg-surface-dark/50 border border-cosmic-light/30 rounded-xl text-surface-light font-mono focus:outline-none focus:ring-2 focus:ring-brand-primary transition-all"
                />
                {isLoadingCep && (
                  <Loader2 className="w-5 h-5 absolute right-4 top-3.5 text-brand-primary animate-spin" />
                )}
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-sm font-medium text-cosmic-light ml-1">
                Logradouro (Rua, Avenida...) *
              </label>
              <input
                type="text"
                value={logradouro}
                onChange={(e) => setLogradouro(e.target.value)}
                required
                className="w-full px-4 py-3 bg-surface-dark/50 border border-cosmic-light/30 rounded-xl text-surface-light focus:outline-none focus:ring-2 focus:ring-brand-primary transition-all"
              />
            </div>

            <div className="space-y-1">
              <label className="text-sm font-medium text-cosmic-light ml-1">Bairro</label>
              <input
                type="text"
                value={bairro}
                onChange={(e) => setBairro(e.target.value)}
                className="w-full px-4 py-3 bg-surface-dark/50 border border-cosmic-light/30 rounded-xl text-surface-light focus:outline-none focus:ring-2 focus:ring-brand-primary transition-all"
              />
            </div>

            {(cidade || uf) && (
              <div className="flex items-center gap-2 pt-1">
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-surface-dark/80 border border-cosmic-light/20 text-cosmic-light select-none">
                  <Lock className="w-3.5 h-3.5 text-brand-primary shrink-0" />
                  {cidade}{uf ? ` - ${uf}` : ''}
                </span>
              </div>
            )}

            <div className="pt-4 flex justify-end gap-3">
              <button
                type="button"
                onClick={onClose}
                disabled={isSaving}
                className="px-5 py-2.5 rounded-xl font-medium text-cosmic-light hover:bg-cosmic-light/10 transition-colors disabled:opacity-50"
              >
                Cancelar
              </button>
              <Button
                type="submit"
                variant="brand"
                isLoading={isSaving}
                icon={<Save className="w-5 h-5" />}
              >
                Atualizar Rua
              </Button>
            </div>
          </form>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

export default ModalEditarLogradouro;
