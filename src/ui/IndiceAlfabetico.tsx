// src/ui/IndiceAlfabetico.tsx
import React, { useState, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';
import { clsx } from 'clsx';

const LETRAS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

export interface IndiceAlfabeticoProps {
  letraAtiva: string | null;
  letrasDisponiveis?: string[];
  onSelecionarLetra: (letra: string | null) => void;
}

/**
 * Régua alfabética vertical A–Z estilo agenda de smartphone.
 * Permite clique ou arraste contínuo (touch/mouse) com preview flutuante.
 */
export const IndiceAlfabetico: React.FC<IndiceAlfabeticoProps> = ({
  letraAtiva,
  letrasDisponiveis,
  onSelecionarLetra,
}) => {
  const [arrastando, setArrastando] = useState(false);
  const [letraPreview, setLetraPreview] = useState<string | null>(null);
  const railRef = useRef<HTMLDivElement | null>(null);
  const temMapaDisponiveis = Array.isArray(letrasDisponiveis) && letrasDisponiveis.length > 0;
  const disponiveisSet = new Set(letrasDisponiveis || []);

  const detectarLetra = useCallback((clientX: number, clientY: number): string | null => {
    const el = document.elementFromPoint(clientX, clientY) as HTMLElement | null;
    if (!el) return null;
    const target = el.closest('[data-letra]') as HTMLElement | null;
    return target?.dataset?.letra || null;
  }, []);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const letra = detectarLetra(e.clientX, e.clientY);
    if (!letra) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    setArrastando(true);
    setLetraPreview(letra);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!arrastando) return;
    const letra = detectarLetra(e.clientX, e.clientY);
    if (letra && letra !== letraPreview) {
      setLetraPreview(letra);
    }
  };

  const finalizarArraste = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!arrastando) return;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    const escolhida = detectarLetra(e.clientX, e.clientY) || letraPreview;
    setArrastando(false);
    setLetraPreview(null);
    if (escolhida) {
      onSelecionarLetra(escolhida === letraAtiva ? null : escolhida);
    }
  };

  const cancelarArraste = () => {
    setArrastando(false);
    setLetraPreview(null);
  };

  const letraDestacada = arrastando ? letraPreview : letraAtiva;

  return (
    <>
      {/* Bubble flutuante com a letra sob o dedo/cursor durante o arraste */}
      <AnimatePresence>
        {arrastando && letraPreview && (
          <motion.div
            initial={{ opacity: 0, scale: 0.7, x: 10 }}
            animate={{ opacity: 1, scale: 1, x: 0 }}
            exit={{ opacity: 0, scale: 0.7, x: 10 }}
            transition={{ duration: 0.12 }}
            className="fixed right-14 sm:right-16 top-1/2 -translate-y-1/2 z-50 w-16 h-16 rounded-2xl bg-surface-dark/95 border border-brand-primary/50 shadow-[0_0_20px_rgba(0,0,0,0.4)] backdrop-blur-md flex items-center justify-center pointer-events-none"
          >
            <span className="text-3xl font-extrabold text-brand-primary">{letraPreview}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Régua vertical A–Z fixa na lateral direita */}
      <nav
        aria-label="Índice alfabético"
        className="fixed right-2 sm:right-4 top-1/2 -translate-y-1/2 z-30 flex flex-col items-center gap-0.5 select-none"
      >
        {letraAtiva && (
          <button
            type="button"
            onClick={() => onSelecionarLetra(null)}
            title="Limpar filtro de letra"
            aria-label="Limpar filtro de letra"
            className="mb-1 w-5 h-5 rounded-full bg-brand-primary/20 hover:bg-brand-primary/35 text-brand-primary border border-brand-primary/40 flex items-center justify-center transition-colors cursor-pointer"
          >
            <X size={11} />
          </button>
        )}

        <div
          ref={railRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={finalizarArraste}
          onPointerCancel={cancelarArraste}
          style={{ touchAction: 'none' }}
          className="flex flex-col items-center py-1 px-0.5 rounded-full bg-surface-dark/80 border border-cosmic-light/20 backdrop-blur-md shadow-lg"
        >
          {LETRAS.map((letra) => {
            const isActive = letraDestacada === letra;
            const temRegistros = !temMapaDisponiveis || disponiveisSet.has(letra);
            return (
              <span
                key={letra}
                data-letra={letra}
                className={clsx(
                  'w-5 h-[16px] sm:h-[17px] flex items-center justify-center rounded-full text-[9px] font-bold transition-all cursor-pointer leading-none',
                  isActive
                    ? 'bg-brand-primary text-white scale-125 shadow-sm'
                    : temRegistros
                    ? 'text-cosmic-light/85 hover:text-brand-primary hover:bg-brand-primary/15'
                    : 'text-cosmic-light/25'
                )}
              >
                {letra}
              </span>
            );
          })}
        </div>
      </nav>
    </>
  );
};

export default IndiceAlfabetico;
