// src/patrimonio/components/PatrimonioEtiquetaModal.tsx
import React, { useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Printer, QrCode, Shield, Copy, Check } from 'lucide-react';
import type { PatrimonioBem } from '../types/index.js';

export interface PatrimonioEtiquetaModalProps {
  isOpen: boolean;
  onClose: () => void;
  bem: PatrimonioBem | null;
  nomeEmpresa?: string;
}

export const PatrimonioEtiquetaModal: React.FC<PatrimonioEtiquetaModalProps> = ({
  isOpen,
  onClose,
  bem,
  nomeEmpresa = 'Ettê Ecossistema',
}) => {
  const printRef = useRef<HTMLDivElement>(null);
  const [copiado, setCopiado] = React.useState(false);

  if (!bem) return null;

  // Gerar QR code via API segura padrão SVG/PNG ou link
  const qrData = bem.qrcode_conteudo || `https://ette.app/patrimonio/${bem.codigo_patrimonio}`;
  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=${encodeURIComponent(qrData)}`;

  const handleImprimir = () => {
    window.print();
  };

  const copiarCodigo = () => {
    navigator.clipboard.writeText(bem.codigo_patrimonio);
    setCopiado(true);
    setTimeout(() => setCopiado(false), 2000);
  };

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
            className="relative w-full max-w-md bg-[#0d1527] border border-slate-700 rounded-3xl p-6 shadow-2xl z-10 text-slate-100"
          >
            {/* Header */}
            <div className="flex items-center justify-between pb-4 border-b border-slate-800">
              <div className="flex items-center gap-2 text-emerald-400 font-bold text-sm">
                <QrCode className="w-5 h-5" />
                <span>Plaqueta Patrimonial / QR Code</span>
              </div>
              <button
                onClick={onClose}
                className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* PREVISÃO DA PLAQUETA (FORMATO TÉRMICO / ADESIVO) */}
            <div className="my-6 flex justify-center">
              <div
                id="plaqueta-impressao"
                ref={printRef}
                className="w-80 p-4 bg-white text-slate-900 rounded-2xl border-2 border-slate-900 shadow-xl flex flex-col items-center select-none"
              >
                {/* Nome da Empresa */}
                <div className="w-full flex items-center justify-between pb-1.5 border-b-2 border-slate-900">
                  <span className="text-[10px] font-black tracking-widest uppercase text-slate-800">
                    {nomeEmpresa}
                  </span>
                  <span className="text-[9px] font-bold text-slate-500 uppercase">
                    CONTROLE PATRIMONIAL
                  </span>
                </div>

                {/* QR Code e Código */}
                <div className="my-3 flex items-center gap-3 w-full">
                  <div className="p-1.5 border border-slate-300 rounded-xl bg-white shadow-sm shrink-0">
                    <img
                      src={qrUrl}
                      alt={`QR Code ${bem.codigo_patrimonio}`}
                      className="w-24 h-24 object-contain"
                    />
                  </div>

                  <div className="flex-1 min-w-0">
                    <span className="text-[9px] font-bold text-slate-500 uppercase block">
                      TOMBAMENTO Nº
                    </span>
                    <div className="text-base font-black font-mono tracking-tight text-slate-900 break-all leading-tight">
                      {bem.codigo_patrimonio}
                    </div>
                    <span className="text-[10px] font-semibold text-slate-600 block mt-1 line-clamp-2">
                      {bem.nome}
                    </span>
                    {bem.numero_serie && (
                      <span className="text-[8px] font-mono text-slate-400 block mt-0.5 truncate">
                        S/N: {bem.numero_serie}
                      </span>
                    )}
                  </div>
                </div>

                {/* Rodapé da Plaqueta */}
                <div className="w-full pt-1.5 border-t border-dashed border-slate-300 flex items-center justify-between text-[8px] font-bold text-slate-500 uppercase tracking-wider">
                  <span>Não remover esta identificação</span>
                  <span>CPC 27</span>
                </div>
              </div>
            </div>

            {/* Ações */}
            <div className="flex items-center justify-between gap-3 pt-2">
              <button
                type="button"
                onClick={copiarCodigo}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold transition-all cursor-pointer"
              >
                {copiado ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                <span>{copiado ? 'Copiado!' : 'Copiar Código'}</span>
              </button>

              <button
                type="button"
                onClick={handleImprimir}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-lg shadow-emerald-950/40 transition-all cursor-pointer"
              >
                <Printer className="w-4 h-4" />
                <span>Imprimir Plaqueta</span>
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
