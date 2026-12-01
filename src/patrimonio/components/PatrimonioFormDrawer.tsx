// src/patrimonio/components/PatrimonioFormDrawer.tsx
import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  X, 
  Save, 
  Building2, 
  Sun, 
  Laptop, 
  Truck, 
  Wrench, 
  Armchair, 
  Box,
  MapPin,
  Calendar,
  DollarSign,
  FileText,
  Camera,
  Upload,
  Trash2,
  Link as LinkIcon,
  ShieldCheck,
  Tag
} from 'lucide-react';
import type { 
  PatrimonioBem, 
  PatrimonioCategoria, 
  PatrimonioLocal, 
  PatrimonioStatus, 
  CondicaoFisica,
  MetodoDepreciacao
} from '../types/index.js';
import { CategoriaIcones } from './PatrimonioList.js';
import { comprimirImagem } from '../../utils/index.js';
import { patrimonioService } from '../services/patrimonioService.js';

export interface PatrimonioFormDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  bem?: PatrimonioBem | null;
  locais: PatrimonioLocal[];
  categorias: PatrimonioCategoria[];
  onSalvar: (dados: Partial<PatrimonioBem>) => Promise<void>;
  codigoSugerido?: string;
  supabaseClient?: any;
  bucketName?: string;
}

export const PatrimonioFormDrawer: React.FC<PatrimonioFormDrawerProps> = ({
  isOpen,
  onClose,
  bem,
  locais,
  categorias,
  onSalvar,
  codigoSugerido = 'PAT-2026-0001',
  supabaseClient,
  bucketName = 'avatars',
}) => {
  const [salvando, setSalvando] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [modoUrlFoto, setModoUrlFoto] = useState(false);

  // Form State
  const [codigoPatrimonio, setCodigoPatrimonio] = useState('');
  const [nome, setNome] = useState('');
  const [categoriaId, setCategoriaId] = useState<string>('outro');
  const [subtipo, setSubtipo] = useState('');
  const [status, setStatus] = useState<PatrimonioStatus>('ativo');
  const [condicaoFisica, setCondicaoFisica] = useState<CondicaoFisica>('bom');

  // Local & Responsável
  const [localId, setLocalId] = useState<string>('');
  const [localDetalhe, setLocalDetalhe] = useState('');
  const [responsavelNome, setResponsavelNome] = useState('');
  const [responsavelDocumento, setResponsavelDocumento] = useState('');

  // Financeiro & Depreciação
  const [dataAquisicao, setDataAquisicao] = useState(new Date().toISOString().split('T')[0]);
  const [dataAtivacao, setDataAtivacao] = useState(new Date().toISOString().split('T')[0]);
  const [valorAquisicao, setValorAquisicao] = useState<string>('0');
  const [valorResidual, setValorResidual] = useState<string>('0');
  const [vidaUtilMeses, setVidaUtilMeses] = useState<number>(120);
  const [taxaDepreciacaoAnual, setTaxaDepreciacaoAnual] = useState<number>(10);
  const [metodoDepreciacao, setMetodoDepreciacao] = useState<MetodoDepreciacao>('linear');
  const [fornecedor, setFornecedor] = useState('');
  const [notaFiscal, setNotaFiscal] = useState('');
  const [chaveNfe, setChaveNfe] = useState('');
  const [garantiaAte, setGarantiaAte] = useState('');

  // Identificação Física & Mídia
  const [marca, setMarca] = useState('');
  const [modelo, setModelo] = useState('');
  const [numeroSerie, setNumeroSerie] = useState('');
  const [fotoUrl, setFotoUrl] = useState('');
  const [fotoFile, setFotoFile] = useState<File | null>(null);
  const [fotoPreview, setFotoPreview] = useState<string | null>(null);
  const [fotoRemovida, setFotoRemovida] = useState(false);
  const [isCompressing, setIsCompressing] = useState(false);
  const [observacoes, setObservacoes] = useState('');

  // Atributos Específicos (JSONB)
  const [atributos, setAtributos] = useState<Record<string, any>>({});

  useEffect(() => {
    if (bem) {
      setCodigoPatrimonio(bem.codigo_patrimonio || '');
      setNome(bem.nome || '');
      setCategoriaId(bem.categoria_id || 'outro');
      setSubtipo(bem.subtipo || '');
      setStatus(bem.status || 'ativo');
      setCondicaoFisica(bem.condicao_fisica || 'bom');
      setLocalId(bem.local_id || '');
      setLocalDetalhe(bem.local_detalhe || '');
      setResponsavelNome(bem.responsavel_nome || '');
      setResponsavelDocumento(bem.responsavel_documento || '');
      setDataAquisicao(bem.data_aquisicao || new Date().toISOString().split('T')[0]);
      setDataAtivacao(bem.data_ativacao || bem.data_aquisicao || new Date().toISOString().split('T')[0]);
      setValorAquisicao(String(bem.valor_aquisicao || 0));
      setValorResidual(String(bem.valor_residual || 0));
      setVidaUtilMeses(bem.vida_util_meses || 120);
      setTaxaDepreciacaoAnual(bem.taxa_depreciacao_anual || 10);
      setMetodoDepreciacao(bem.metodo_depreciacao || 'linear');
      setFornecedor(bem.fornecedor || '');
      setNotaFiscal(bem.nota_fiscal || '');
      setChaveNfe(bem.chave_nfe || '');
      setGarantiaAte(bem.garantia_ate || '');
      setMarca(bem.marca || '');
      setModelo(bem.modelo || '');
      setNumeroSerie(bem.numero_serie || '');
      setFotoUrl(bem.foto_url || '');
      setFotoPreview(bem.foto_url || null);
      setFotoFile(null);
      setFotoRemovida(false);
      setIsCompressing(false);
      setObservacoes(bem.observacoes || '');
      setAtributos(bem.atributos_especificos || {});
      setModoUrlFoto(Boolean(bem.foto_url && !bem.foto_url.startsWith('data:')));
    } else {
      // Novo cadastro
      setCodigoPatrimonio(codigoSugerido);
      setNome('');
      setCategoriaId('solar');
      setSubtipo('');
      setStatus('ativo');
      setCondicaoFisica('novo');
      setLocalId(locais[0]?.id || '');
      setLocalDetalhe('');
      setResponsavelNome('');
      setResponsavelDocumento('');
      setDataAquisicao(new Date().toISOString().split('T')[0]);
      setDataAtivacao(new Date().toISOString().split('T')[0]);
      setValorAquisicao('0');
      setValorResidual('0');
      setVidaUtilMeses(240); // 20 anos padrão solar
      setTaxaDepreciacaoAnual(5);
      setMetodoDepreciacao('linear');
      setFornecedor('');
      setNotaFiscal('');
      setChaveNfe('');
      setGarantiaAte('');
      setMarca('');
      setModelo('');
      setNumeroSerie('');
      setFotoUrl('');
      setFotoPreview(null);
      setFotoFile(null);
      setFotoRemovida(false);
      setIsCompressing(false);
      setObservacoes('');
      setAtributos({});
      setModoUrlFoto(false);
    }
  }, [bem, codigoSugerido, locais]);

  // Atualizar vida útil padrão ao mudar categoria em novo cadastro
  const handleCategoriaChange = (novaCat: string) => {
    setCategoriaId(novaCat);
    const catEncontrada = categorias.find((c) => c.id === novaCat);
    if (catEncontrada && !bem) {
      const anos = catEncontrada.vida_util_anos_padrao || 10;
      setVidaUtilMeses(anos * 12);
      setTaxaDepreciacaoAnual(catEncontrada.taxa_depreciacao_anual_padrao || 10);
      if (!catEncontrada.permite_depreciacao) {
        setMetodoDepreciacao('nao_deprecia');
      } else {
        setMetodoDepreciacao('linear');
      }
    }
  };

  const setAtributoValor = (chave: string, valor: any) => {
    setAtributos((prev) => ({ ...prev, [chave]: valor }));
  };

  // Upload e compressão de arquivo local de imagem para o Avatar
  const handleCarregarArquivoFoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      alert('Por favor, selecione um arquivo de imagem válido.');
      return;
    }

    e.target.value = '';
    setIsCompressing(true);
    try {
      // Comprime a imagem mantendo excelente nitidez (máx 1000px, 80% qualidade JPEG)
      const compressed = await comprimirImagem(file, { maxWidth: 1000, maxHeight: 1000, quality: 0.8 });
      setFotoFile(compressed);
      setFotoPreview(URL.createObjectURL(compressed));
      setFotoRemovida(false);
      setModoUrlFoto(false);
    } catch (err) {
      console.warn('Erro ao comprimir imagem, utilizando original:', err);
      setFotoFile(file);
      setFotoPreview(URL.createObjectURL(file));
      setFotoRemovida(false);
      setModoUrlFoto(false);
    } finally {
      setIsCompressing(false);
    }
  };

  const handleRemoverFoto = () => {
    setFotoUrl('');
    setFotoPreview(null);
    setFotoFile(null);
    setFotoRemovida(true);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nome.trim() || !codigoPatrimonio.trim()) return;

    setSalvando(true);
    try {
      let finalFotoUrl: string | undefined = fotoUrl.trim() || undefined;

      // Se temos o cliente Supabase configurado para upload no bucket
      if (supabaseClient) {
        if (fotoFile) {
          // 1. Upload da foto comprimida para o bucket
          finalFotoUrl = await patrimonioService.uploadFotoStorage(
            supabaseClient,
            fotoFile,
            'pat',
            bucketName
          );

          // 2. Se o bem já tinha foto anterior no bucket, apagar a antiga para evitar órfãos
          if (bem?.foto_url && bem.foto_url !== finalFotoUrl) {
            await patrimonioService.removerFotoStorage(supabaseClient, bem.foto_url, bucketName);
          }
        } else if (fotoRemovida) {
          finalFotoUrl = undefined;
          if (bem?.foto_url) {
            await patrimonioService.removerFotoStorage(supabaseClient, bem.foto_url, bucketName);
          }
        } else if (finalFotoUrl && bem?.foto_url && finalFotoUrl !== bem.foto_url) {
          // Se o usuário digitou uma nova URL externa e a anterior estava no bucket, apagar a do bucket
          await patrimonioService.removerFotoStorage(supabaseClient, bem.foto_url, bucketName);
        }
      } else if (fotoFile && fotoPreview) {
        // Fallback caso não passe supabaseClient
        finalFotoUrl = fotoPreview;
      }

      const payload: Partial<PatrimonioBem> = {
        ...(bem?.id ? { id: bem.id } : {}),
        codigo_patrimonio: codigoPatrimonio.trim(),
        nome: nome.trim(),
        categoria_id: categoriaId,
        subtipo: subtipo.trim() || undefined,
        status,
        condicao_fisica: condicaoFisica,
        local_id: localId || null,
        local_detalhe: localDetalhe.trim() || undefined,
        responsavel_nome: responsavelNome.trim() || undefined,
        responsavel_documento: responsavelDocumento.trim() || undefined,
        data_aquisicao: dataAquisicao,
        data_ativacao: dataAtivacao || dataAquisicao,
        valor_aquisicao: parseFloat(valorAquisicao) || 0,
        valor_residual: parseFloat(valorResidual) || 0,
        vida_util_meses: vidaUtilMeses,
        taxa_depreciacao_anual: taxaDepreciacaoAnual,
        metodo_depreciacao: metodoDepreciacao,
        fornecedor: fornecedor.trim() || undefined,
        nota_fiscal: notaFiscal.trim() || undefined,
        chave_nfe: chaveNfe.trim() || undefined,
        garantia_ate: garantiaAte || undefined,
        marca: marca.trim() || undefined,
        modelo: modelo.trim() || undefined,
        numero_serie: numeroSerie.trim() || undefined,
        foto_url: finalFotoUrl,
        observacoes: observacoes.trim() || undefined,
        atributos_especificos: atributos,
      };

      await onSalvar(payload);
      onClose();
    } catch (err: any) {
      console.error('Erro ao salvar patrimônio:', err);
      alert(`Erro ao salvar patrimônio: ${err.message || 'Falha na operação'}`);
    } finally {
      setSalvando(false);
    }
  };

  const IconeCategoria = CategoriaIcones[categoriaId] || Building2;

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/75 backdrop-blur-sm transition-opacity"
          />

          {/* Drawer Amplo (Aproveitamento total em telas grandes) */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 220 }}
            className="relative w-full max-w-4xl lg:max-w-5xl xl:max-w-6xl h-full bg-[var(--color-surface-dark,#0b1220)] border-l border-slate-800 shadow-2xl flex flex-col z-10 text-[var(--color-surface-light,#f1f5f9)]"
          >
            {/* Header Fixo */}
            <div className="flex items-center justify-between p-5 border-b border-slate-800 bg-slate-900/90 shrink-0">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-[var(--color-brand-primary,#3BAA51)]/10 text-[var(--color-brand-primary,#3BAA51)] border border-[var(--color-brand-primary,#3BAA51)]/20">
                  <Building2 className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-white">
                    {bem ? 'Editar Bem Patrimonial' : 'Novo Bem Patrimonial'}
                  </h2>
                  <p className="text-xs text-slate-400">
                    Preencha as informações do ativo imobilizado em tela unificada
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* CORPO DO FORMULÁRIO EM ROLAGEM VERTICAL ÚNICA (SEM BARREIRAS DE ABAS) */}
            <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-6 custom-scrollbar">
              
              {/* SEÇÃO 1: AVATAR / FOTO DO BEM & IDENTIFICAÇÃO BÁSICA */}
              <div className="p-5 rounded-2xl bg-[var(--color-surface-card,#0d1527)]/90 border border-slate-800/80 shadow-md space-y-5">
                <div className="flex items-center gap-2 text-xs font-bold text-slate-400 uppercase tracking-wider pb-2 border-b border-slate-800/80">
                  <Tag className="w-4 h-4 text-[var(--color-brand-primary,#3BAA51)]" />
                  <span>Identificação Geral & Imagem do Ativo</span>
                </div>

                <div className="flex flex-col sm:flex-row items-start gap-5">
                  {/* COMPONENTE AVATAR DO BEM */}
                  <div className="flex flex-col items-center gap-2 shrink-0">
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleCarregarArquivoFoto}
                      className="hidden"
                    />

                    <div className="relative group cursor-pointer" onClick={() => fileInputRef.current?.click()}>
                      {fotoPreview || fotoUrl ? (
                        <img
                          src={fotoPreview || fotoUrl}
                          alt="Avatar do Bem"
                          className="w-28 h-28 sm:w-32 sm:h-32 rounded-2xl object-cover border-2 border-slate-700 shadow-lg group-hover:border-[var(--color-brand-primary,#3BAA51)] transition-all"
                        />
                      ) : (
                        <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-2xl bg-slate-900 border-2 border-dashed border-slate-700 flex flex-col items-center justify-center text-slate-400 group-hover:border-[var(--color-brand-primary,#3BAA51)] group-hover:text-slate-200 transition-all p-2 text-center shadow-inner">
                          <IconeCategoria className="w-10 h-10 text-[var(--color-brand-primary,#3BAA51)] mb-1 group-hover:scale-110 transition-transform" />
                          <span className="text-[10px] font-semibold">Inserir Foto</span>
                        </div>
                      )}

                      {/* Overlay durante compressão */}
                      {isCompressing && (
                        <div className="absolute inset-0 rounded-2xl bg-black/75 backdrop-blur-xs flex flex-col items-center justify-center text-white text-xs gap-1.5 z-10">
                          <div className="w-5 h-5 border-2 border-[var(--color-brand-primary,#3BAA51)] border-t-transparent rounded-full animate-spin" />
                          <span className="text-[10px] font-medium text-slate-300">Comprimindo...</span>
                        </div>
                      )}

                      {/* Botão circular de foto sobreposto */}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          fileInputRef.current?.click();
                        }}
                        className="absolute -bottom-1 -right-1 p-2 rounded-xl bg-[var(--color-brand-primary,#3BAA51)] text-[var(--color-brand-contrast,#ffffff)] shadow-md hover:scale-105 transition-transform"
                        title="Enviar imagem do bem"
                      >
                        <Camera className="w-4 h-4" />
                      </button>
                    </div>

                    {/* Ações do Avatar */}
                    <div className="flex items-center gap-1.5 mt-1">
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="text-[11px] font-semibold text-[var(--color-brand-primary,#3BAA51)] hover:underline flex items-center gap-1 cursor-pointer"
                      >
                        <Upload className="w-3 h-3" /> Enviar
                      </button>

                      <span className="text-slate-600">•</span>

                      <button
                        type="button"
                        onClick={() => setModoUrlFoto(!modoUrlFoto)}
                        className="text-[11px] font-semibold text-slate-400 hover:text-white flex items-center gap-1 cursor-pointer"
                      >
                        <LinkIcon className="w-3 h-3" /> URL
                      </button>

                      {(fotoPreview || fotoUrl) && (
                        <>
                          <span className="text-slate-600">•</span>
                          <button
                            type="button"
                            onClick={handleRemoverFoto}
                            className="text-[11px] font-semibold text-red-400 hover:underline flex items-center gap-1 cursor-pointer"
                          >
                            <Trash2 className="w-3 h-3" /> Limpar
                          </button>
                        </>
                      )}
                    </div>

                    {modoUrlFoto && (
                      <div className="w-full mt-2">
                        <input
                          type="url"
                          value={fotoUrl}
                          onChange={(e) => {
                            setFotoUrl(e.target.value);
                            setFotoPreview(e.target.value || null);
                            setFotoFile(null);
                            setFotoRemovida(false);
                          }}
                          placeholder="https://exemplo.com/foto.jpg"
                          className="w-full px-2.5 py-1 text-xs rounded-lg bg-slate-900 border border-slate-700 text-white placeholder-slate-500"
                        />
                      </div>
                    )}
                  </div>

                  {/* CAMPOS PRINCIPAIS DE IDENTIFICAÇÃO (GRID REATIVO) */}
                  <div className="flex-1 w-full space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-xs font-medium text-slate-300 mb-1">
                          Código de Tombamento *
                        </label>
                        <input
                          type="text"
                          value={codigoPatrimonio}
                          onChange={(e) => setCodigoPatrimonio(e.target.value)}
                          placeholder="Ex: PAT-2026-0001"
                          required
                          className="w-full px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white font-mono focus:border-[var(--color-brand-primary,#3BAA51)] focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-slate-300 mb-1">
                          Categoria do Ativo *
                        </label>
                        <select
                          value={categoriaId}
                          onChange={(e) => handleCategoriaChange(e.target.value)}
                          className="w-full px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-sm text-slate-100 focus:border-[var(--color-brand-primary,#3BAA51)] focus:outline-none cursor-pointer"
                          style={{ backgroundColor: '#0f172a', color: '#f8fafc' }}
                        >
                          {categorias.map((cat) => (
                            <option key={cat.id} value={cat.id} style={{ backgroundColor: '#0f172a', color: '#f8fafc' }}>
                              {cat.nome}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-slate-300 mb-1">
                          Subtipo / Classificação
                        </label>
                        <input
                          type="text"
                          value={subtipo}
                          onChange={(e) => setSubtipo(e.target.value)}
                          placeholder="Ex: Inversor, Trator, Mesa"
                          className="w-full px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white focus:border-[var(--color-brand-primary,#3BAA51)] focus:outline-none"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-medium text-slate-300 mb-1">
                        Nome / Descrição Completa do Bem *
                      </label>
                      <input
                        type="text"
                        value={nome}
                        onChange={(e) => setNome(e.target.value)}
                        placeholder="Ex: Sistema Fotovoltaico 13.2 kWp, Trator Valtra A950, Notebook Dell Vostro"
                        required
                        className="w-full px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white focus:border-[var(--color-brand-primary,#3BAA51)] focus:outline-none"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                      <div>
                        <label className="block text-xs font-medium text-slate-300 mb-1">
                          Marca / Fabricante
                        </label>
                        <input
                          type="text"
                          value={marca}
                          onChange={(e) => setMarca(e.target.value)}
                          placeholder="Ex: Canadian, Dell, Valtra"
                          className="w-full px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white focus:border-[var(--color-brand-primary,#3BAA51)] focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-slate-300 mb-1">
                          Modelo
                        </label>
                        <input
                          type="text"
                          value={modelo}
                          onChange={(e) => setModelo(e.target.value)}
                          placeholder="Ex: CS3W-550MS, Vostro 3020"
                          className="w-full px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white focus:border-[var(--color-brand-primary,#3BAA51)] focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-slate-300 mb-1">
                          Status Operacional
                        </label>
                        <select
                          value={status}
                          onChange={(e) => setStatus(e.target.value as PatrimonioStatus)}
                          className="w-full px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-sm text-slate-100 focus:border-[var(--color-brand-primary,#3BAA51)] focus:outline-none cursor-pointer"
                          style={{ backgroundColor: '#0f172a', color: '#f8fafc' }}
                        >
                          <option value="ativo" style={{ backgroundColor: '#0f172a', color: '#f8fafc' }}>Ativo / Operacional</option>
                          <option value="em_manutencao" style={{ backgroundColor: '#0f172a', color: '#f8fafc' }}>Em Manutenção</option>
                          <option value="cedido" style={{ backgroundColor: '#0f172a', color: '#f8fafc' }}>Cedido / Comodato</option>
                          <option value="ocioso" style={{ backgroundColor: '#0f172a', color: '#f8fafc' }}>Ocioso / Reserva</option>
                          <option value="baixado" style={{ backgroundColor: '#0f172a', color: '#f8fafc' }}>Baixado / Alienado</option>
                          <option value="sucata" style={{ backgroundColor: '#0f172a', color: '#f8fafc' }}>Sucata</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-slate-300 mb-1">
                          Condição Física
                        </label>
                        <select
                          value={condicaoFisica}
                          onChange={(e) => setCondicaoFisica(e.target.value as CondicaoFisica)}
                          className="w-full px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-sm text-slate-100 focus:border-[var(--color-brand-primary,#3BAA51)] focus:outline-none cursor-pointer"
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
                  </div>
                </div>
              </div>

              {/* SEÇÃO 2: LOCALIZAÇÃO & CUSTÓDIA */}
              <div className="p-5 rounded-2xl bg-[var(--color-surface-card,#0d1527)]/90 border border-slate-800/80 shadow-md space-y-4">
                <div className="flex items-center gap-2 text-xs font-bold text-slate-400 uppercase tracking-wider pb-2 border-b border-slate-800/80">
                  <MapPin className="w-4 h-4 text-blue-400" />
                  <span>Localização Física & Custódia</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1">
                      Local Físico / Setor
                    </label>
                    <select
                      value={localId}
                      onChange={(e) => setLocalId(e.target.value)}
                      className="w-full px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-sm text-slate-100 focus:border-[var(--color-brand-primary,#3BAA51)] focus:outline-none cursor-pointer"
                      style={{ backgroundColor: '#0f172a', color: '#f8fafc' }}
                    >
                      <option value="" style={{ backgroundColor: '#0f172a', color: '#f8fafc' }}>Selecione um local...</option>
                      {locais.map((l) => (
                        <option key={l.id} value={l.id} style={{ backgroundColor: '#0f172a', color: '#f8fafc' }}>
                          {l.nome} ({l.tipo || 'setor'})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1">
                      Ponto Exato / Complemento
                    </label>
                    <input
                      type="text"
                      value={localDetalhe}
                      onChange={(e) => setLocalDetalhe(e.target.value)}
                      placeholder="Ex: Telhado Galpão 2, Sala 10, Talhão B"
                      className="w-full px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white focus:border-[var(--color-brand-primary,#3BAA51)] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1">
                      Responsável / Custodiante
                    </label>
                    <input
                      type="text"
                      value={responsavelNome}
                      onChange={(e) => setResponsavelNome(e.target.value)}
                      placeholder="Nome do colaborador ou gestor"
                      className="w-full px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white focus:border-[var(--color-brand-primary,#3BAA51)] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1">
                      Documento do Responsável
                    </label>
                    <input
                      type="text"
                      value={responsavelDocumento}
                      onChange={(e) => setResponsavelDocumento(e.target.value)}
                      placeholder="CPF ou matrícula interna"
                      className="w-full px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white focus:border-[var(--color-brand-primary,#3BAA51)] focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* SEÇÃO 3: FINANCEIRO, AQUISIÇÃO & DEPRECIAÇÃO CONTÁBIL */}
              <div className="p-5 rounded-2xl bg-[var(--color-surface-card,#0d1527)]/90 border border-slate-800/80 shadow-md space-y-4">
                <div className="flex items-center gap-2 text-xs font-bold text-slate-400 uppercase tracking-wider pb-2 border-b border-slate-800/80">
                  <DollarSign className="w-4 h-4 text-emerald-400" />
                  <span>Financeiro, Aquisição & Depreciação (CPC 27)</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1">
                      Valor de Aquisição (R$) *
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      value={valorAquisicao}
                      onChange={(e) => setValorAquisicao(e.target.value)}
                      required
                      className="w-full px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-sm text-[var(--color-brand-primary,#3BAA51)] font-bold focus:border-[var(--color-brand-primary,#3BAA51)] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1">
                      Valor Residual Estimado (R$)
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      value={valorResidual}
                      onChange={(e) => setValorResidual(e.target.value)}
                      placeholder="0.00"
                      className="w-full px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white focus:border-[var(--color-brand-primary,#3BAA51)] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1">
                      Data de Aquisição
                    </label>
                    <input
                      type="date"
                      value={dataAquisicao}
                      onChange={(e) => setDataAquisicao(e.target.value)}
                      className="w-full px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white focus:border-[var(--color-brand-primary,#3BAA51)] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1">
                      Início da Ativação / Operação
                    </label>
                    <input
                      type="date"
                      value={dataAtivacao}
                      onChange={(e) => setDataAtivacao(e.target.value)}
                      className="w-full px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white focus:border-[var(--color-brand-primary,#3BAA51)] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1">
                      Vida Útil Estimada
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        value={vidaUtilMeses}
                        onChange={(e) => setVidaUtilMeses(parseInt(e.target.value, 10) || 0)}
                        className="w-full px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white focus:border-[var(--color-brand-primary,#3BAA51)] focus:outline-none"
                      />
                      <span className="text-xs text-slate-400 whitespace-nowrap">
                        meses ({(vidaUtilMeses / 12).toFixed(1)} anos)
                      </span>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1">
                      Taxa Depreciação Anual (% a.a.)
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      value={taxaDepreciacaoAnual}
                      onChange={(e) => setTaxaDepreciacaoAnual(parseFloat(e.target.value) || 0)}
                      className="w-full px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white focus:border-[var(--color-brand-primary,#3BAA51)] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1">
                      Método de Cálculo
                    </label>
                    <select
                      value={metodoDepreciacao}
                      onChange={(e) => setMetodoDepreciacao(e.target.value as MetodoDepreciacao)}
                      className="w-full px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-sm text-slate-100 focus:border-[var(--color-brand-primary,#3BAA51)] focus:outline-none cursor-pointer"
                      style={{ backgroundColor: '#0f172a', color: '#f8fafc' }}
                    >
                      <option value="linear" style={{ backgroundColor: '#0f172a', color: '#f8fafc' }}>Linear (Quotas Constantes)</option>
                      <option value="horas_uso" style={{ backgroundColor: '#0f172a', color: '#f8fafc' }}>Horas de Uso</option>
                      <option value="nao_deprecia" style={{ backgroundColor: '#0f172a', color: '#f8fafc' }}>Não Deprecia (Terrenos)</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1">
                      Fornecedor / Loja
                    </label>
                    <input
                      type="text"
                      value={fornecedor}
                      onChange={(e) => setFornecedor(e.target.value)}
                      placeholder="Empresa fornecedora"
                      className="w-full px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white focus:border-[var(--color-brand-primary,#3BAA51)] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1">
                      Número da Nota Fiscal (NF-e)
                    </label>
                    <input
                      type="text"
                      value={notaFiscal}
                      onChange={(e) => setNotaFiscal(e.target.value)}
                      placeholder="NF nº"
                      className="w-full px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white focus:border-[var(--color-brand-primary,#3BAA51)] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1">
                      Garantia Até
                    </label>
                    <input
                      type="date"
                      value={garantiaAte}
                      onChange={(e) => setGarantiaAte(e.target.value)}
                      className="w-full px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white focus:border-[var(--color-brand-primary,#3BAA51)] focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* SEÇÃO 4: ESPECIFICAÇÕES DINÂMICAS POR CATEGORIA */}
              {categoriaId === 'solar' && (
                <div className="p-5 rounded-2xl bg-amber-500/10 border border-amber-500/20 shadow-md space-y-4">
                  <div className="flex items-center gap-2 text-xs font-bold text-amber-400 uppercase tracking-wider">
                    <Sun className="w-4 h-4" />
                    <span>Parâmetros Técnicos de Energia Solar & Inversores</span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    <div>
                      <label className="block text-xs text-slate-300 mb-1">Potência (Wp / kWp)</label>
                      <input
                        type="number"
                        value={atributos.potencia_wp || ''}
                        onChange={(e) => setAtributoValor('potencia_wp', parseFloat(e.target.value))}
                        placeholder="Ex: 13200"
                        className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-slate-300 mb-1">Unidade Consumidora (UC)</label>
                      <input
                        type="text"
                        value={atributos.unidade_consumidora || ''}
                        onChange={(e) => setAtributoValor('unidade_consumidora', e.target.value)}
                        placeholder="Nº da conta contrato"
                        className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-slate-300 mb-1">Inversor Associado</label>
                      <input
                        type="text"
                        value={atributos.modelo_inversor || ''}
                        onChange={(e) => setAtributoValor('modelo_inversor', e.target.value)}
                        placeholder="Ex: Growatt 10kW"
                        className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-slate-300 mb-1">Qtd. de Painéis</label>
                      <input
                        type="number"
                        value={atributos.quantidade_paineis || ''}
                        onChange={(e) => setAtributoValor('quantidade_paineis', parseInt(e.target.value, 10))}
                        placeholder="Ex: 24"
                        className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white"
                      />
                    </div>
                  </div>
                </div>
              )}

              {categoriaId === 'imoveis' && (
                <div className="p-5 rounded-2xl bg-blue-500/10 border border-blue-500/20 shadow-md space-y-4">
                  <div className="flex items-center gap-2 text-xs font-bold text-blue-400 uppercase tracking-wider">
                    <Building2 className="w-4 h-4" />
                    <span>Dados Fundiários, Cartório & Dimensões</span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs text-slate-300 mb-1">Nº da Matrícula</label>
                      <input
                        type="text"
                        value={atributos.matricula || ''}
                        onChange={(e) => setAtributoValor('matricula', e.target.value)}
                        placeholder="Ex: 12.450"
                        className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-slate-300 mb-1">Área Total (m² ou ha)</label>
                      <input
                        type="number"
                        value={atributos.area_total_m2 || ''}
                        onChange={(e) => setAtributoValor('area_total_m2', parseFloat(e.target.value))}
                        placeholder="Ex: 50000"
                        className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-slate-300 mb-1">Inscrição ITR / IPTU</label>
                      <input
                        type="text"
                        value={atributos.itr_iptu || ''}
                        onChange={(e) => setAtributoValor('itr_iptu', e.target.value)}
                        placeholder="Inscrição rural/urbana"
                        className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white"
                      />
                    </div>
                  </div>
                </div>
              )}

              {categoriaId === 'ti' && (
                <div className="p-5 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 shadow-md space-y-4">
                  <div className="flex items-center gap-2 text-xs font-bold text-indigo-400 uppercase tracking-wider">
                    <Laptop className="w-4 h-4" />
                    <span>Especificações de Hardware & Rede</span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs text-slate-300 mb-1">Processador</label>
                      <input
                        type="text"
                        value={atributos.processador || ''}
                        onChange={(e) => setAtributoValor('processador', e.target.value)}
                        placeholder="Ex: Core i7 13ª Geração"
                        className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-slate-300 mb-1">Memória RAM</label>
                      <input
                        type="text"
                        value={atributos.memoria_ram || ''}
                        onChange={(e) => setAtributoValor('memoria_ram', e.target.value)}
                        placeholder="Ex: 32 GB"
                        className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-slate-300 mb-1">Armazenamento</label>
                      <input
                        type="text"
                        value={atributos.armazenamento || ''}
                        onChange={(e) => setAtributoValor('armazenamento', e.target.value)}
                        placeholder="Ex: 1TB SSD NVMe"
                        className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white"
                      />
                    </div>
                  </div>
                </div>
              )}

              {categoriaId === 'maquinas' && (
                <div className="p-5 rounded-2xl bg-orange-500/10 border border-orange-500/20 shadow-md space-y-4">
                  <div className="flex items-center gap-2 text-xs font-bold text-orange-400 uppercase tracking-wider">
                    <Wrench className="w-4 h-4" />
                    <span>Operação Mecânica & Medidores</span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs text-slate-300 mb-1">Horímetro Atual (Horas)</label>
                      <input
                        type="number"
                        step="0.1"
                        value={atributos.horimetro_atual || ''}
                        onChange={(e) => setAtributoValor('horimetro_atual', parseFloat(e.target.value))}
                        placeholder="Ex: 1450.5"
                        className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-slate-300 mb-1">Potência (CV / HP)</label>
                      <input
                        type="number"
                        value={atributos.potencia_cv || ''}
                        onChange={(e) => setAtributoValor('potencia_cv', parseFloat(e.target.value))}
                        placeholder="Ex: 110"
                        className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-slate-300 mb-1">Próxima Troca de Óleo (h)</label>
                      <input
                        type="number"
                        value={atributos.proxima_troca_oleo_horas || ''}
                        onChange={(e) => setAtributoValor('proxima_troca_oleo_horas', parseFloat(e.target.value))}
                        placeholder="Ex: 1700"
                        className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white"
                      />
                    </div>
                  </div>
                </div>
              )}

              {categoriaId === 'veiculos' && (
                <div className="p-5 rounded-2xl bg-purple-500/10 border border-purple-500/20 shadow-md space-y-4">
                  <div className="flex items-center gap-2 text-xs font-bold text-purple-400 uppercase tracking-wider">
                    <Truck className="w-4 h-4" />
                    <span>Registro Rodoviário & Frota</span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs text-slate-300 mb-1">Placa</label>
                      <input
                        type="text"
                        value={atributos.placa || ''}
                        onChange={(e) => setAtributoValor('placa', e.target.value.toUpperCase())}
                        placeholder="BRA2E19"
                        className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-slate-300 mb-1">RENAVAM</label>
                      <input
                        type="text"
                        value={atributos.renavam || ''}
                        onChange={(e) => setAtributoValor('renavam', e.target.value)}
                        placeholder="11 dígitos"
                        className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-slate-300 mb-1">Hodômetro Atual (KM)</label>
                      <input
                        type="number"
                        value={atributos.hodometro_km || ''}
                        onChange={(e) => setAtributoValor('hodometro_km', parseFloat(e.target.value))}
                        placeholder="Ex: 54000"
                        className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* SEÇÃO 5: OBSERVAÇÕES & NÚMERO DE SÉRIE */}
              <div className="p-5 rounded-2xl bg-[var(--color-surface-card,#0d1527)]/90 border border-slate-800/80 shadow-md space-y-4">
                <div className="flex items-center gap-2 text-xs font-bold text-slate-400 uppercase tracking-wider pb-2 border-b border-slate-800/80">
                  <FileText className="w-4 h-4 text-slate-400" />
                  <span>Série de Fábrica & Observações Complementares</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1">
                      Número de Série (S/N)
                    </label>
                    <input
                      type="text"
                      value={numeroSerie}
                      onChange={(e) => setNumeroSerie(e.target.value)}
                      placeholder="S/N gravado no equipamento"
                      className="w-full px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white focus:border-[var(--color-brand-primary,#3BAA51)] focus:outline-none"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-xs font-medium text-slate-300 mb-1">
                      Observações / Histórico
                    </label>
                    <input
                      type="text"
                      value={observacoes}
                      onChange={(e) => setObservacoes(e.target.value)}
                      placeholder="Condições especiais, acessórios inclusos, manual..."
                      className="w-full px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white focus:border-[var(--color-brand-primary,#3BAA51)] focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* RODAPÉ FIXO DO FORMULÁRIO */}
              <div className="pt-4 border-t border-slate-800 flex items-center justify-end gap-3 sticky bottom-0 bg-[var(--color-surface-dark,#0b1220)]/95 backdrop-blur-md py-3 z-10">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-5 py-2.5 rounded-xl text-sm font-semibold text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
                >
                  Cancelar
                </button>

                <button
                  type="submit"
                  disabled={salvando}
                  className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[var(--color-brand-primary,#3BAA51)] hover:brightness-110 disabled:opacity-50 text-[var(--color-brand-contrast,#ffffff)] text-sm font-bold shadow-lg shadow-[var(--color-brand-primary,#3BAA51)]/40 transition-all cursor-pointer"
                >
                  <Save className="w-4 h-4" />
                  <span>{salvando ? 'Salvando...' : 'Salvar Patrimônio'}</span>
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
