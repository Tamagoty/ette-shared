// src/ui/PessoaSelector.tsx
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, X, Loader2, Link as LinkIcon, Building2 } from 'lucide-react';
import { clsx } from 'clsx';
import Avatar from './Avatar.js';
import { mascaraCPFouCNPJ } from '../utils/formatters.js';
import type { PessoaBase } from '../adapters/pessoaAdapter.js';

export interface PessoaSearchResult {
  items: PessoaBase[];
  hasMore?: boolean;
  totalCount?: number;
}

export interface PessoaSelectorProps {
  label?: string;
  value?: string | null;
  /** Callback principal ao selecionar ou limpar */
  onChange?: (id: string | null, pessoa: PessoaBase | null) => void;
  /** Busca sob demanda (suporta paginação opcional) */
  onSearch: (termo: string, page: number) => Promise<PessoaSearchResult | PessoaBase[]>;
  /** Carrega os dados da pessoa quando `value` já vem preenchido (ex: edição) */
  onLoadById?: (id: string) => Promise<PessoaBase | null>;
  /** Quando true, limpa o campo após selecionar (ideal para adicionar múltiplos itens) */
  clearOnSelect?: boolean;
  /** IDs a ocultar dos resultados */
  excludeIds?: string[];
  placeholder?: string;
  required?: boolean;
  /** Mínimo de caracteres para disparar a busca (0 permite buscar ao focar) */
  minChars?: number;
  /** Texto do cabeçalho do dropdown */
  headerLabel?: string;
  /** Ícone de filtro PJ no input */
  isPjFilter?: boolean;
  /** Exibe badges de PF/PJ/Base/Remoção/Desativado */
  showBadges?: boolean;
  /** Ação opcional à direita do input quando não há selecionado (ex: botão '+' cadastrar) */
  inputRightAction?: React.ReactNode;
  /** Rodapé customizado dentro do dropdown (ex: Criar Contato Base ou Cadastrar Pessoa) */
  renderDropdownFooter?: (context: {
    termo: string;
    loading: boolean;
    hasResults: boolean;
    selectPessoa: (pessoa: PessoaBase) => void;
    closeDropdown: () => void;
  }) => React.ReactNode;
  className?: string;
}

export const PessoaSelector: React.FC<PessoaSelectorProps> = ({
  label,
  value = null,
  onChange,
  onSearch,
  onLoadById,
  clearOnSelect = false,
  excludeIds,
  placeholder = 'Buscar pessoa...',
  required = false,
  minChars = 2,
  headerLabel,
  isPjFilter = false,
  showBadges = false,
  inputRightAction,
  renderDropdownFooter,
  className,
}) => {
  const [busca, setBusca] = useState('');
  const [opcoes, setOpcoes] = useState<PessoaBase[]>([]);
  const [loading, setLoading] = useState(false);
  const [carregandoMais, setCarregandoMais] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [totalCount, setTotalCount] = useState(0);
  const [selecionado, setSelecionado] = useState<PessoaBase | null>(null);
  const [isOpen, setIsOpen] = useState(false);

  const dropdownRef = useRef<HTMLDivElement>(null);
  const onSearchRef = useRef(onSearch);
  onSearchRef.current = onSearch;
  const onLoadByIdRef = useRef(onLoadById);
  onLoadByIdRef.current = onLoadById;

  const excludeKey = (excludeIds || []).join(',');

  // Fecha dropdown ao clicar fora
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Hidrata seleção inicial a partir do `value`
  useEffect(() => {
    if (clearOnSelect) return;
    if (!value) {
      setSelecionado(null);
      return;
    }
    if (selecionado?.id === value) return;
    if (!onLoadByIdRef.current) return;

    let ativo = true;
    setLoading(true);
    onLoadByIdRef.current(value)
      .then((pessoa) => {
        if (ativo && pessoa) {
          setSelecionado(pessoa);
        }
      })
      .catch(console.error)
      .finally(() => {
        if (ativo) setLoading(false);
      });

    return () => {
      ativo = false;
    };
  }, [value, clearOnSelect, selecionado?.id]);

  const executarBusca = useCallback(
    async (termo: string, numeroPagina: number) => {
      if (numeroPagina === 1) setLoading(true);
      else setCarregandoMais(true);

      try {
        const res = await onSearchRef.current(termo, numeroPagina);
        const normalized: PessoaSearchResult = Array.isArray(res)
          ? { items: res, hasMore: false, totalCount: res.length }
          : res;

        const excluidosSet = new Set(excludeKey ? excludeKey.split(',') : []);
        const filtrados = (normalized.items || []).filter((p) => !excluidosSet.has(p.id));

        setOpcoes((prev) => (numeroPagina === 1 ? filtrados : [...prev, ...filtrados]));
        setHasMore(Boolean(normalized.hasMore));
        setTotalCount(normalized.totalCount ?? filtrados.length);
        setPage(numeroPagina);
      } catch (err) {
        console.error('Erro ao buscar pessoas no PessoaSelector:', err);
      } finally {
        setLoading(false);
        setCarregandoMais(false);
      }
    },
    [excludeKey]
  );

  // Debounce da busca
  useEffect(() => {
    if (!isOpen || selecionado) return;

    const termoLimpo = busca.trim();
    if (termoLimpo.length < minChars) {
      setOpcoes([]);
      setPage(1);
      setHasMore(false);
      setTotalCount(0);
      return;
    }

    const timer = setTimeout(() => {
      void executarBusca(termoLimpo, 1);
    }, 350);

    return () => clearTimeout(timer);
  }, [busca, isOpen, selecionado, minChars, executarBusca]);

  const handleSelect = useCallback(
    (pessoa: PessoaBase) => {
      if (clearOnSelect) {
        setSelecionado(null);
        setBusca('');
        setOpcoes([]);
        setIsOpen(false);
        onChange?.(pessoa.id, pessoa);
        return;
      }

      setSelecionado(pessoa);
      setBusca('');
      setOpcoes([]);
      setIsOpen(false);
      onChange?.(pessoa.id, pessoa);
    },
    [clearOnSelect, onChange]
  );

  const handleClear = () => {
    setSelecionado(null);
    setBusca('');
    setOpcoes([]);
    onChange?.(null, null);
  };

  // Visualização de pessoa selecionada (Chip / Card compacto)
  if (selecionado) {
    const isPj = selecionado.tipoPessoa === 'pj';
    const isRemocao = Boolean(selecionado.solicitouRemocao);
    const isDesativado = !isRemocao && selecionado.ativo === false;
    const isBase = !isRemocao && !isDesativado && Boolean(selecionado.isBase);

    return (
      <div className={clsx('space-y-1', className)}>
        {label && (
          <label className="text-sm font-medium text-[var(--color-cosmic-light,#8EAEBD)] ml-1 block">
            {label} {required && '*'}
          </label>
        )}
        <div
          className={clsx(
            'flex items-center justify-between border rounded-xl p-2.5 sm:p-3 shadow-md transition-all',
            isRemocao
              ? 'bg-red-500/10 border-red-500/40 text-red-200'
              : isDesativado
                ? 'bg-[var(--color-surface-dark,#094559)]/90 border-[var(--color-cosmic-light,#3BBDD9)]/20 text-[var(--color-cosmic-light,#8EAEBD)]/70'
                : isBase
                  ? 'bg-cyan-500/10 border-cyan-500/40 text-cyan-100'
                  : isPj
                    ? 'bg-amber-500/10 border-amber-500/30 text-amber-200'
                    : 'bg-[var(--color-brand-primary,#3BAA51)]/10 border-[var(--color-brand-primary,#3BAA51)]/35 text-[var(--color-surface-light,#F0F9FF)]'
          )}
        >
          <div className="flex items-center gap-3 overflow-hidden">
            {isPj ? (
              <div
                className={clsx(
                  'w-9 h-9 rounded-full border flex items-center justify-center shrink-0',
                  isRemocao
                    ? 'bg-red-500/20 border-red-500/40 text-red-400 opacity-60'
                    : isDesativado
                      ? 'bg-[var(--color-cosmic-light,#3BBDD9)]/10 border-[var(--color-cosmic-light,#3BBDD9)]/20 text-[var(--color-cosmic-light,#8EAEBD)]/50 opacity-60'
                      : 'bg-amber-500/20 border-amber-500/40 text-amber-400'
                )}
              >
                <Building2 size={16} />
              </div>
            ) : (
              <Avatar
                src={selecionado.avatarUrl}
                fallback={selecionado.nome}
                size="sm"
                glow={false}
                className={clsx((isRemocao || isDesativado) && 'opacity-40 grayscale')}
              />
            )}

            <div className="flex flex-col truncate">
              <div className="flex items-center gap-1.5 flex-wrap">
                <span
                  className={clsx(
                    'text-sm font-bold truncate',
                    isRemocao
                      ? 'text-red-300'
                      : isDesativado
                        ? 'text-[var(--color-cosmic-light,#8EAEBD)]/70'
                        : isBase
                          ? 'text-cyan-200'
                          : 'text-[var(--color-surface-light,#F0F9FF)]'
                  )}
                >
                  {selecionado.nome}
                </span>

                {showBadges && (
                  <>
                    {isPj ? (
                      <span className="text-[10px] font-extrabold px-1.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/40">
                        PJ
                      </span>
                    ) : (
                      <span className="text-[10px] font-medium px-1.5 rounded bg-[var(--color-cosmic-void,#040F1A)] text-[var(--color-cosmic-light,#8EAEBD)]/70 border border-[var(--color-cosmic-light,#3BBDD9)]/15">
                        PF
                      </span>
                    )}
                    {isBase && (
                      <span className="text-[10px] font-extrabold px-1.5 rounded bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 uppercase tracking-wider">
                        Base
                      </span>
                    )}
                    {isRemocao && (
                      <span className="text-[10px] font-bold px-1.5 rounded bg-red-500/20 text-red-400 border border-red-500/40">
                        Remoção
                      </span>
                    )}
                    {isDesativado && (
                      <span className="text-[10px] font-medium px-1.5 rounded bg-[var(--color-cosmic-light,#3BBDD9)]/10 text-[var(--color-cosmic-light,#8EAEBD)]/60 border border-[var(--color-cosmic-light,#3BBDD9)]/20">
                        Desativado
                      </span>
                    )}
                  </>
                )}
              </div>

              {selecionado.apelido && (
                <span className="text-xs text-[var(--color-brand-primary,#3BAA51)] truncate">
                  {selecionado.apelido}
                </span>
              )}
              {selecionado.documento && (
                <span className="text-[10px] font-mono text-[var(--color-cosmic-light,#8EAEBD)]/70 truncate">
                  {mascaraCPFouCNPJ(selecionado.documento)}
                </span>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={handleClear}
            className="p-1.5 rounded-lg text-[var(--color-cosmic-light,#8EAEBD)] hover:text-red-400 hover:bg-red-500/10 transition-colors shrink-0 cursor-pointer"
            title="Remover seleção"
          >
            <X size={16} />
          </button>
        </div>
      </div>
    );
  }

  const footerNode = renderDropdownFooter?.({
    termo: busca.trim(),
    loading,
    hasResults: opcoes.length > 0,
    selectPessoa: handleSelect,
    closeDropdown: () => setIsOpen(false),
  });

  const shouldShowDropdown =
    isOpen &&
    (busca.trim().length >= minChars || opcoes.length > 0 || Boolean(footerNode));

  return (
    <div className={clsx('space-y-1 relative', className)} ref={dropdownRef}>
      {label && (
        <label className="text-sm font-medium text-[var(--color-cosmic-light,#8EAEBD)] ml-1 block">
          {label} {required && '*'}
        </label>
      )}

      <div className="relative flex items-center">
        <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
          {loading ? (
            <Loader2
              className="text-[var(--color-brand-primary,#3BAA51)] animate-spin"
              size={18}
            />
          ) : isPjFilter ? (
            <Building2 className="text-amber-400" size={18} />
          ) : (
            <Search className="text-[var(--color-cosmic-light,#8EAEBD)]/60" size={18} />
          )}
        </div>

        <input
          type="text"
          value={busca}
          required={required}
          onChange={(e) => {
            setBusca(e.target.value);
            setIsOpen(true);
          }}
          onFocus={() => setIsOpen(true)}
          placeholder={placeholder}
          className={clsx(
            'w-full bg-[var(--color-cosmic-void,#040F1A)]/75 border border-[var(--color-cosmic-light,#3BBDD9)]/25 rounded-xl py-3 pl-10 text-sm text-[var(--color-surface-light,#F0F9FF)] placeholder-[var(--color-cosmic-light,#8EAEBD)]/50 focus:border-[var(--color-brand-primary,#3BAA51)] focus:ring-1 focus:ring-[var(--color-brand-primary,#3BAA51)] transition-all outline-none',
            inputRightAction ? 'pr-12' : 'pr-4'
          )}
        />

        {inputRightAction && (
          <div className="absolute right-2.5 top-1/2 -translate-y-1/2 flex items-center">
            {inputRightAction}
          </div>
        )}
      </div>

      <AnimatePresence>
        {shouldShowDropdown && (
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 6 }}
            transition={{ duration: 0.15 }}
            className="absolute z-[9999] top-full mt-1.5 w-full bg-[var(--color-surface-dark,#094559)]/95 backdrop-blur-2xl border border-[var(--color-cosmic-light,#3BBDD9)]/25 rounded-xl shadow-2xl overflow-hidden max-h-80 flex flex-col"
          >
            {headerLabel && (
              <div className="px-3 py-1.5 border-b border-[var(--color-cosmic-light,#3BBDD9)]/10 bg-[var(--color-cosmic-void,#040F1A)]/60 text-[10px] uppercase font-bold text-[var(--color-cosmic-light,#8EAEBD)] flex justify-between items-center shrink-0">
                <span className="flex items-center gap-1.5">
                  {isPjFilter && <Building2 size={12} className="text-amber-400" />}
                  {headerLabel}
                </span>
                {totalCount > 0 && (
                  <span className="font-mono text-[var(--color-brand-primary,#3BAA51)]">
                    {opcoes.length} de {totalCount}
                  </span>
                )}
              </div>
            )}

            <div className="overflow-y-auto custom-scrollbar flex-1">
              {loading && opcoes.length === 0 ? (
                <div className="p-4 text-center text-xs text-[var(--color-cosmic-light,#8EAEBD)] flex justify-center items-center gap-2">
                  <Loader2
                    size={14}
                    className="animate-spin text-[var(--color-brand-primary,#3BAA51)]"
                  />
                  Pesquisando...
                </div>
              ) : opcoes.length === 0 ? (
                <div className="p-4 text-center text-xs text-[var(--color-cosmic-light,#8EAEBD)]/80 italic">
                  {busca.trim()
                    ? `Nenhum resultado encontrado para "${busca.trim()}".`
                    : 'Digite para pesquisar...'}
                </div>
              ) : (
                <ul className="flex flex-col">
                  {opcoes.map((opcao) => {
                    const isPj = opcao.tipoPessoa === 'pj';
                    const isRemocao = Boolean(opcao.solicitouRemocao);
                    const isDesativado = !isRemocao && opcao.ativo === false;
                    const isBase = !isRemocao && !isDesativado && Boolean(opcao.isBase);

                    return (
                      <li key={opcao.id}>
                        <button
                          type="button"
                          onClick={() => handleSelect(opcao)}
                          className={clsx(
                            'w-full flex items-center gap-3 p-3 border-b border-[var(--color-cosmic-light,#3BBDD9)]/10 last:border-0 transition-colors text-left cursor-pointer',
                            isRemocao
                              ? 'hover:bg-red-500/10 bg-red-500/[0.04]'
                              : isDesativado
                                ? 'hover:bg-white/5 bg-white/[0.02]'
                                : isBase
                                  ? 'hover:bg-cyan-500/15 bg-cyan-500/[0.05]'
                                  : 'hover:bg-[var(--color-brand-primary,#3BAA51)]/10'
                          )}
                        >
                          {isPj ? (
                            <div
                              className={clsx(
                                'w-9 h-9 rounded-full border flex items-center justify-center shrink-0',
                                isRemocao
                                  ? 'bg-red-500/20 border-red-500/40 text-red-400 opacity-40 grayscale'
                                  : isDesativado
                                    ? 'bg-[var(--color-cosmic-light,#3BBDD9)]/10 border-[var(--color-cosmic-light,#3BBDD9)]/20 text-[var(--color-cosmic-light,#8EAEBD)]/50 opacity-40 grayscale'
                                    : 'bg-amber-500/20 border-amber-500/40 text-amber-400'
                              )}
                            >
                              <Building2 size={15} />
                            </div>
                          ) : (
                            <Avatar
                              src={opcao.avatarUrl}
                              fallback={opcao.nome}
                              size="sm"
                              glow={false}
                              className={clsx((isRemocao || isDesativado) && 'opacity-40 grayscale')}
                            />
                          )}

                          <div className="flex flex-col flex-1 min-w-0">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span
                                className={clsx(
                                  'text-sm font-bold truncate',
                                  isRemocao
                                    ? 'text-red-400'
                                    : isDesativado
                                      ? 'text-[var(--color-cosmic-light,#8EAEBD)]/70'
                                      : isBase
                                        ? 'text-cyan-200'
                                        : 'text-[var(--color-surface-light,#F0F9FF)]'
                                )}
                              >
                                {opcao.nome}
                              </span>

                              {showBadges && (
                                <>
                                  {isPj ? (
                                    <span className="text-[10px] font-extrabold px-1.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/40">
                                      PJ
                                    </span>
                                  ) : (
                                    <span className="text-[10px] font-medium px-1.5 rounded bg-[var(--color-cosmic-void,#040F1A)] text-[var(--color-cosmic-light,#8EAEBD)]/60 border border-[var(--color-cosmic-light,#3BBDD9)]/10">
                                      PF
                                    </span>
                                  )}
                                  {isBase && (
                                    <span className="text-[10px] font-extrabold px-1.5 rounded bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 uppercase tracking-wider">
                                      Base
                                    </span>
                                  )}
                                  {isRemocao && (
                                    <span className="text-[10px] font-bold px-1.5 rounded bg-red-500/20 text-red-400 border border-red-500/40">
                                      Remoção
                                    </span>
                                  )}
                                  {isDesativado && (
                                    <span className="text-[10px] font-medium px-1.5 rounded bg-[var(--color-cosmic-light,#3BBDD9)]/10 text-[var(--color-cosmic-light,#8EAEBD)]/60 border border-[var(--color-cosmic-light,#3BBDD9)]/20">
                                      Desativado
                                    </span>
                                  )}
                                </>
                              )}
                            </div>

                            {opcao.apelido && (
                              <span className="text-xs text-[var(--color-brand-primary,#3BAA51)]/90 truncate">
                                {opcao.apelido}
                              </span>
                            )}
                            {opcao.documento && (
                              <span className="text-[10px] font-mono text-[var(--color-cosmic-light,#8EAEBD)]/60 truncate">
                                {mascaraCPFouCNPJ(opcao.documento)}
                              </span>
                            )}
                          </div>

                          <LinkIcon
                            size={14}
                            className="shrink-0 text-[var(--color-cosmic-light,#8EAEBD)]/35"
                          />
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            {footerNode}

            {hasMore && (
              <div className="p-2 border-t border-[var(--color-cosmic-light,#3BBDD9)]/10 bg-[var(--color-cosmic-void,#040F1A)]/70 text-center shrink-0">
                <button
                  type="button"
                  onClick={() => void executarBusca(busca.trim(), page + 1)}
                  disabled={carregandoMais}
                  className="w-full py-1.5 px-3 rounded-lg text-xs font-bold text-[var(--color-brand-primary,#3BAA51)] hover:brightness-125 bg-[var(--color-brand-primary,#3BAA51)]/10 hover:bg-[var(--color-brand-primary,#3BAA51)]/20 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  {carregandoMais ? (
                    <>
                      <Loader2 size={13} className="animate-spin" /> Carregando mais...
                    </>
                  ) : (
                    <span>
                      Carregar mais ({Math.max(0, totalCount - opcoes.length)} restantes)
                    </span>
                  )}
                </button>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export const PessoaAutocomplete = PessoaSelector;
export default PessoaSelector;
