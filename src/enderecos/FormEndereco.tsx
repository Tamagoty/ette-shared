// src/enderecos/FormEndereco.tsx
import React, { useState, useEffect, useRef } from 'react';
import { MapPin, Loader2, Info, Search, Map } from 'lucide-react';
import { clsx } from 'clsx';
import {
  buscarCepViaCep,
  mascaraCEPPonto,
  type EnderecoBase,
} from '../adapters/enderecoAdapter.js';

export interface EnderecoFormValue {
  logradouroId?: string;
  cep: string;
  logradouro: string;
  bairro: string;
  numero: string;
  complemento: string;
  cidade: string;
  uf: string;
}

export interface FormEnderecoProps {
  value: EnderecoFormValue;
  onChange: (next: EnderecoFormValue) => void;
  /** Busca sugestões de logradouros já cadastrados no banco do app */
  onBuscarSugestoes?: (termo: string) => Promise<EnderecoBase[]>;
  /** Valores originais opcionais para exibir diff e botão de restaurar (ex: PC) */
  originalValues?: Partial<EnderecoFormValue>;
  /** Exibe dica orientando preenchimento de referência quando residência for S/N */
  showSemNumeroHint?: boolean;
  /** Callback opcional de notificação (para plugar react-hot-toast, etc.) */
  onNotify?: (message: string, type?: 'info' | 'error') => void;
  /** Trava edição de rua/bairro quando selecionado logradouro do banco ou CEP específico */
  lockOnSelect?: boolean;
  /** Ações extras renderizadas na linha do título "Endereço" (ex: tipo, principal, remover) */
  headerActions?: React.ReactNode;
  className?: string;
}

export const FormEndereco: React.FC<FormEnderecoProps> = ({
  value,
  onChange,
  onBuscarSugestoes,
  originalValues,
  showSemNumeroHint = true,
  onNotify,
  lockOnSelect = false,
  headerActions,
  className,
}) => {
  const [buscandoCep, setBuscandoCep] = useState(false);
  const [cepGenerico, setCepGenerico] = useState(false);
  const [isRuaLocked, setIsRuaLocked] = useState(false);
  const [isBairroLocked, setIsBairroLocked] = useState(false);

  // Trava anti-sobrescrita: impede que ViaCEP sobrescreva uma sugestão selecionada do banco
  const cepDigitadoManualmente = useRef(false);
  const latestValueRef = useRef(value);
  latestValueRef.current = value;

  const numeroInputRef = useRef<HTMLInputElement>(null);
  const ruaInputRef = useRef<HTMLInputElement>(null);

  const [sugestoes, setSugestoes] = useState<EnderecoBase[]>([]);
  const [buscandoSugestoes, setBuscandoSugestoes] = useState(false);
  const [mostrarDropdown, setMostrarDropdown] = useState(false);

  const atualizarCampos = (patch: Partial<EnderecoFormValue>) => {
    onChange({ ...latestValueRef.current, ...patch });
  };

  // Normaliza máscara caso o CEP chegue sem formatação (ex: "40000000")
  useEffect(() => {
    if (value.cep && value.cep.length > 0 && value.cep.length <= 8 && !value.cep.includes('-')) {
      const mascarado = mascaraCEPPonto(value.cep);
      if (mascarado !== value.cep) {
        atualizarCampos({ cep: mascarado });
      }
    }
  }, [value.cep]);

  // Consulta ViaCEP com debounce quando CEP é digitado manualmente
  useEffect(() => {
    const cepLimpo = (value.cep || '').replace(/\D/g, '');
    if (cepLimpo.length !== 8 || !cepDigitadoManualmente.current) return;

    const timer = setTimeout(async () => {
      if (!cepDigitadoManualmente.current) return;
      setBuscandoCep(true);
      setCepGenerico(false);

      const resultado = await buscarCepViaCep(cepLimpo);

      // Se durante o fetch o usuário clicou numa sugestão do banco, aborta sobrescrita
      if (!cepDigitadoManualmente.current) {
        setBuscandoCep(false);
        return;
      }

      if (!resultado.encontrado || !resultado.endereco) {
        onNotify?.(resultado.erro || 'CEP não encontrado.', 'error');
        setBuscandoCep(false);
        cepDigitadoManualmente.current = false;
        return;
      }

      const end = resultado.endereco;
      setCepGenerico(resultado.isGenerico);

      if (resultado.isGenerico) {
        atualizarCampos({
          logradouroId: undefined,
          cidade: end.cidade || '',
          uf: end.uf || '',
        });
        setIsRuaLocked(false);
        setIsBairroLocked(false);
        onNotify?.('CEP genérico identificado. Informe a rua e o bairro.', 'info');
        ruaInputRef.current?.focus();
      } else {
        atualizarCampos({
          logradouroId: undefined,
          logradouro: end.logradouro || '',
          bairro: end.bairro || '',
          cidade: end.cidade || '',
          uf: end.uf || '',
        });
        setIsRuaLocked(lockOnSelect && Boolean(end.logradouro));
        setIsBairroLocked(lockOnSelect && Boolean(end.bairro));
        numeroInputRef.current?.focus();
      }

      setBuscandoCep(false);
      cepDigitadoManualmente.current = false;
    }, 400);

    return () => clearTimeout(timer);
  }, [value.cep, lockOnSelect]);

  // Busca sugestões de logradouro no banco quando CEP não está completo
  useEffect(() => {
    if (!onBuscarSugestoes) return;
    const cepLimpo = (value.cep || '').replace(/\D/g, '');
    if (cepLimpo.length === 8 || (value.logradouro || '').trim().length < 3 || !mostrarDropdown) {
      setSugestoes([]);
      return;
    }

    const timer = setTimeout(async () => {
      setBuscandoSugestoes(true);
      try {
        const res = await onBuscarSugestoes(value.logradouro.trim());
        setSugestoes(res || []);
      } catch (err) {
        console.error('Erro ao buscar sugestões de endereço:', err);
        setSugestoes([]);
      } finally {
        setBuscandoSugestoes(false);
      }
    }, 450);

    return () => clearTimeout(timer);
  }, [value.logradouro, value.cep, mostrarDropdown, onBuscarSugestoes]);

  const selecionarSugestao = (sug: EnderecoBase) => {
    // Trava mestra: impede disparo do ViaCEP ao preencher CEP vindo do banco
    cepDigitadoManualmente.current = false;
    setCepGenerico(false);

    atualizarCampos({
      logradouroId: sug.id,
      logradouro: sug.logradouro || '',
      bairro: sug.bairro || '',
      cidade: sug.cidade || '',
      uf: sug.uf || '',
      cep: sug.cep ? mascaraCEPPonto(sug.cep) : latestValueRef.current.cep,
    });

    if (lockOnSelect) {
      setIsRuaLocked(true);
      setIsBairroLocked(true);
    }

    setMostrarDropdown(false);
    setSugestoes([]);
    numeroInputRef.current?.focus();
  };

  const renderDiff = (field: keyof EnderecoFormValue, current: string) => {
    if (!originalValues) return null;
    const orig = originalValues[field];
    if (orig === undefined || orig === current) return null;

    return (
      <button
        type="button"
        onClick={() => atualizarCampos({ [field]: orig || '' })}
        className="text-[10px] text-amber-400 mt-1 flex items-center gap-1 hover:text-[var(--color-surface-light,#F0F9FF)] transition-colors w-full text-left cursor-pointer"
        title="Clique para restaurar o valor original"
      >
        <Info size={12} /> Original: {orig || 'Vazio'} (clique para restaurar)
      </button>
    );
  };

  const isSemNumero =
    !value.numero ||
    ['sn', 's/n', 'sem numero', 'sem número'].includes(value.numero.trim().toLowerCase());

  const inputClass =
    'w-full bg-[var(--color-cosmic-void,#040F1A)]/70 border border-[var(--color-cosmic-light,#3BBDD9)]/25 rounded-xl py-2.5 px-3.5 text-sm text-[var(--color-surface-light,#F0F9FF)] placeholder-[var(--color-cosmic-light,#8EAEBD)]/50 focus:border-[var(--color-brand-primary,#3BAA51)] focus:ring-1 focus:ring-[var(--color-brand-primary,#3BAA51)] transition-all outline-none';
  const labelClass =
    'absolute -top-2 left-3 px-1.5 bg-[var(--color-surface-dark,#071A2B)] text-[10px] font-bold text-[var(--color-cosmic-light,#8EAEBD)] uppercase tracking-wider z-10 pointer-events-none';

  return (
    <div
      className={clsx(
        'relative bg-[var(--color-cosmic-void,#040F1A)]/40 border border-[var(--color-cosmic-light,#3BBDD9)]/15 p-4 sm:p-5 pt-6 rounded-2xl space-y-4',
        className
      )}
    >
      {/* Título flutuante na borda superior */}
      <h3 className="absolute -top-3 left-5 px-2.5 py-0.5 rounded-full bg-[var(--color-surface-dark,#071A2B)] border border-[var(--color-cosmic-light,#3BBDD9)]/20 text-[11px] font-bold text-[var(--color-brand-primary,#3BAA51)] uppercase tracking-wider flex items-center gap-1.5 shadow-sm">
        <MapPin size={12} />
        Endereço
      </h3>

      {/* Badges de Cidade / UF e ações opcionais */}
      {(value.cidade || value.uf || headerActions) && (
        <div className="flex flex-wrap items-center justify-between gap-2 -mt-1">
          <div className="flex items-center gap-1.5 flex-wrap">
            {(value.cidade || value.uf) && (
              <>
                <Map className="w-3.5 h-3.5 text-[var(--color-cosmic-light,#8EAEBD)]/60 hidden sm:block" />
                {value.cidade && (
                  <span className="px-2 py-0.5 rounded-full text-[11px] font-bold border bg-[var(--color-brand-primary,#3BAA51)]/10 text-[var(--color-surface-light,#F0F9FF)] border-[var(--color-brand-primary,#3BAA51)]/30">
                    {value.cidade}
                  </span>
                )}
                {value.uf && (
                  <span className="px-2 py-0.5 rounded-full text-[11px] font-bold border bg-amber-400/10 text-amber-400 border-amber-400/30">
                    {value.uf}
                  </span>
                )}
              </>
            )}
          </div>

          {headerActions && <div className="flex items-center gap-1.5">{headerActions}</div>}
        </div>
      )}

      {/* Linha 1: CEP, Número, Complemento */}
      <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
        <div className="sm:col-span-4 relative mt-1">
          <label className={labelClass}>CEP</label>
          <div className="relative">
            <input
              type="text"
              autoComplete="off"
              maxLength={10}
              value={value.cep}
              onChange={(e) => {
                cepDigitadoManualmente.current = true;
                const novoCep = mascaraCEPPonto(e.target.value);
                atualizarCampos({ cep: novoCep, logradouroId: undefined });
                if (novoCep.replace(/\D/g, '').length < 8) {
                  setIsRuaLocked(false);
                  setIsBairroLocked(false);
                  setCepGenerico(false);
                }
              }}
              placeholder="00.000-000"
              className={clsx(inputClass, 'font-mono pr-9')}
            />
            {buscandoCep && (
              <Loader2
                size={16}
                className="absolute right-3 top-3 text-[var(--color-brand-primary,#3BAA51)] animate-spin"
              />
            )}
          </div>
          {renderDiff('cep', value.cep)}
        </div>

        <div className="sm:col-span-3 relative mt-1">
          <label className={labelClass}>Número</label>
          <input
            ref={numeroInputRef}
            type="text"
            autoComplete="off"
            value={value.numero}
            onChange={(e) => atualizarCampos({ numero: e.target.value })}
            placeholder="123, S/N"
            className={inputClass}
          />
          {renderDiff('numero', value.numero)}
        </div>

        <div className="sm:col-span-5 relative mt-1">
          <label className={clsx(labelClass, 'flex items-center gap-1.5 pointer-events-auto')}>
            <span>Complemento</span>
            {showSemNumeroHint && isSemNumero && (
              <span
                title="Residência sem número (S/N): o complemento ou ponto de referência ajuda a diferenciar moradias distintas na mesma rua."
                className="inline-flex items-center text-amber-400 hover:text-amber-300 cursor-help"
              >
                <Info size={11} />
              </span>
            )}
          </label>
          <input
            type="text"
            autoComplete="off"
            value={value.complemento}
            onChange={(e) => atualizarCampos({ complemento: e.target.value })}
            placeholder={
              showSemNumeroHint && isSemNumero
                ? 'Ex: Casa azul ao lado do bar...'
                : 'Apto 101, Bloco B...'
            }
            className={clsx(
              inputClass,
              showSemNumeroHint &&
                isSemNumero &&
                !value.complemento &&
                'border-amber-400/40 focus:border-amber-400'
            )}
          />
          {renderDiff('complemento', value.complemento)}
        </div>
      </div>

      {/* Alerta de CEP Genérico */}
      {cepGenerico && (
        <div className="flex items-start gap-2.5 p-3 bg-amber-400/10 border border-amber-400/30 rounded-xl">
          <Info size={16} className="text-amber-400 shrink-0 mt-0.5" />
          <p className="text-xs text-amber-300/90">
            <strong>CEP genérico:</strong> este CEP abrange toda a localidade ou área rural. Informe
            o logradouro e o bairro manualmente.
          </p>
        </div>
      )}

      {/* Linha 2: Logradouro (com autocomplete) + Bairro */}
      <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
        <div className="sm:col-span-7 relative mt-1">
          <label className={labelClass}>Rua / Logradouro</label>
          <div className="relative">
            {onBuscarSugestoes && !(value.cep || '').replace(/\D/g, '') && (
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                {buscandoSugestoes ? (
                  <Loader2
                    size={15}
                    className="text-[var(--color-brand-primary,#3BAA51)] animate-spin"
                  />
                ) : (
                  <Search size={15} className="text-[var(--color-cosmic-light,#8EAEBD)]/60" />
                )}
              </div>
            )}
            <input
              ref={ruaInputRef}
              type="text"
              autoComplete="off"
              value={value.logradouro}
              readOnly={isRuaLocked && Boolean(value.logradouroId)}
              onChange={(e) => {
                atualizarCampos({ logradouro: e.target.value, logradouroId: undefined });
                setMostrarDropdown(true);
              }}
              onFocus={() => setMostrarDropdown(true)}
              onBlur={() => setTimeout(() => setMostrarDropdown(false), 200)}
              placeholder={
                onBuscarSugestoes && !(value.cep || '').replace(/\D/g, '')
                  ? 'Buscar ou digitar nova rua...'
                  : 'Digite o nome da rua...'
              }
              className={clsx(
                inputClass,
                onBuscarSugestoes && !(value.cep || '').replace(/\D/g, '') && 'pl-9',
                isRuaLocked && Boolean(value.logradouroId) && 'opacity-60 cursor-not-allowed'
              )}
            />
          </div>

          {mostrarDropdown && sugestoes.length > 0 && (
            <div className="absolute z-50 bottom-full mb-1 w-full bg-[var(--color-surface-dark,#094559)] border border-[var(--color-brand-primary,#3BAA51)]/30 rounded-xl shadow-2xl overflow-hidden max-h-60 overflow-y-auto">
              <div className="px-3 py-1.5 text-[10px] font-bold text-[var(--color-brand-primary,#3BAA51)] uppercase tracking-widest border-b border-[var(--color-cosmic-light,#3BBDD9)]/10 bg-[var(--color-brand-primary,#3BAA51)]/5">
                Endereços Encontrados
              </div>
              {sugestoes.map((sug, idx) => (
                <div
                  key={sug.id || idx}
                  onMouseDown={(e) => {
                    e.preventDefault();
                    selecionarSugestao(sug);
                  }}
                  className="p-3 hover:bg-[var(--color-brand-primary,#3BAA51)]/10 cursor-pointer flex flex-col transition-colors border-b border-[var(--color-cosmic-light,#3BBDD9)]/10 last:border-0"
                >
                  <span className="text-sm font-bold text-[var(--color-surface-light,#F0F9FF)]">
                    {sug.logradouro}
                  </span>
                  <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                    {sug.bairro && (
                      <span className="text-[11px] text-[var(--color-cosmic-light,#8EAEBD)]">
                        {sug.bairro}
                      </span>
                    )}
                    {sug.cidade && (
                      <span className="text-[10px] text-amber-400 bg-amber-400/10 px-1.5 rounded">
                        {sug.cidade}
                        {sug.uf ? ` - ${sug.uf}` : ''}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
          {renderDiff('logradouro', value.logradouro)}
        </div>

        <div className="sm:col-span-5 relative mt-1">
          <label className={labelClass}>Bairro</label>
          <input
            type="text"
            autoComplete="off"
            value={value.bairro}
            readOnly={isBairroLocked && Boolean(value.logradouroId)}
            onChange={(e) => atualizarCampos({ bairro: e.target.value })}
            placeholder="Ex: Centro, Povoado..."
            className={clsx(
              inputClass,
              isBairroLocked && Boolean(value.logradouroId) && 'opacity-60 cursor-not-allowed'
            )}
          />
          {renderDiff('bairro', value.bairro)}
        </div>
      </div>
    </div>
  );
};

export default FormEndereco;
