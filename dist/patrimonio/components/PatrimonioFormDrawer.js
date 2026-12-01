import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
// src/patrimonio/components/PatrimonioFormDrawer.tsx
import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Save, Building2, Sun, Laptop, Truck, Wrench, MapPin, DollarSign, FileText, Camera, Upload, Trash2, Link as LinkIcon, Tag } from 'lucide-react';
import { CategoriaIcones } from './PatrimonioList.js';
import { comprimirImagem } from '../../utils/index.js';
import { patrimonioService } from '../services/patrimonioService.js';
export const PatrimonioFormDrawer = ({ isOpen, onClose, bem, locais, categorias, onSalvar, codigoSugerido = 'PAT-2026-0001', supabaseClient, bucketName = 'avatars', }) => {
    const [salvando, setSalvando] = useState(false);
    const fileInputRef = useRef(null);
    const [modoUrlFoto, setModoUrlFoto] = useState(false);
    // Form State
    const [codigoPatrimonio, setCodigoPatrimonio] = useState('');
    const [nome, setNome] = useState('');
    const [categoriaId, setCategoriaId] = useState('outro');
    const [subtipo, setSubtipo] = useState('');
    const [status, setStatus] = useState('ativo');
    const [condicaoFisica, setCondicaoFisica] = useState('bom');
    // Local & Responsável
    const [localId, setLocalId] = useState('');
    const [localDetalhe, setLocalDetalhe] = useState('');
    const [responsavelNome, setResponsavelNome] = useState('');
    const [responsavelDocumento, setResponsavelDocumento] = useState('');
    // Financeiro & Depreciação
    const [dataAquisicao, setDataAquisicao] = useState(new Date().toISOString().split('T')[0]);
    const [dataAtivacao, setDataAtivacao] = useState(new Date().toISOString().split('T')[0]);
    const [valorAquisicao, setValorAquisicao] = useState('0');
    const [valorResidual, setValorResidual] = useState('0');
    const [vidaUtilMeses, setVidaUtilMeses] = useState(120);
    const [taxaDepreciacaoAnual, setTaxaDepreciacaoAnual] = useState(10);
    const [metodoDepreciacao, setMetodoDepreciacao] = useState('linear');
    const [fornecedor, setFornecedor] = useState('');
    const [notaFiscal, setNotaFiscal] = useState('');
    const [chaveNfe, setChaveNfe] = useState('');
    const [garantiaAte, setGarantiaAte] = useState('');
    // Identificação Física & Mídia
    const [marca, setMarca] = useState('');
    const [modelo, setModelo] = useState('');
    const [numeroSerie, setNumeroSerie] = useState('');
    const [fotoUrl, setFotoUrl] = useState('');
    const [fotoFile, setFotoFile] = useState(null);
    const [fotoPreview, setFotoPreview] = useState(null);
    const [fotoRemovida, setFotoRemovida] = useState(false);
    const [isCompressing, setIsCompressing] = useState(false);
    const [observacoes, setObservacoes] = useState('');
    // Atributos Específicos (JSONB)
    const [atributos, setAtributos] = useState({});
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
        }
        else {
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
    const handleCategoriaChange = (novaCat) => {
        setCategoriaId(novaCat);
        const catEncontrada = categorias.find((c) => c.id === novaCat);
        if (catEncontrada && !bem) {
            const anos = catEncontrada.vida_util_anos_padrao || 10;
            setVidaUtilMeses(anos * 12);
            setTaxaDepreciacaoAnual(catEncontrada.taxa_depreciacao_anual_padrao || 10);
            if (!catEncontrada.permite_depreciacao) {
                setMetodoDepreciacao('nao_deprecia');
            }
            else {
                setMetodoDepreciacao('linear');
            }
        }
    };
    const setAtributoValor = (chave, valor) => {
        setAtributos((prev) => ({ ...prev, [chave]: valor }));
    };
    // Upload e compressão de arquivo local de imagem para o Avatar
    const handleCarregarArquivoFoto = async (e) => {
        const file = e.target.files?.[0];
        if (!file)
            return;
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
        }
        catch (err) {
            console.warn('Erro ao comprimir imagem, utilizando original:', err);
            setFotoFile(file);
            setFotoPreview(URL.createObjectURL(file));
            setFotoRemovida(false);
            setModoUrlFoto(false);
        }
        finally {
            setIsCompressing(false);
        }
    };
    const handleRemoverFoto = () => {
        setFotoUrl('');
        setFotoPreview(null);
        setFotoFile(null);
        setFotoRemovida(true);
        if (fileInputRef.current)
            fileInputRef.current.value = '';
    };
    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!nome.trim() || !codigoPatrimonio.trim())
            return;
        setSalvando(true);
        try {
            let finalFotoUrl = fotoUrl.trim() || undefined;
            // Se temos o cliente Supabase configurado para upload no bucket
            if (supabaseClient) {
                if (fotoFile) {
                    // 1. Upload da foto comprimida para o bucket
                    finalFotoUrl = await patrimonioService.uploadFotoStorage(supabaseClient, fotoFile, 'pat', bucketName);
                    // 2. Se o bem já tinha foto anterior no bucket, apagar a antiga para evitar órfãos
                    if (bem?.foto_url && bem.foto_url !== finalFotoUrl) {
                        await patrimonioService.removerFotoStorage(supabaseClient, bem.foto_url, bucketName);
                    }
                }
                else if (fotoRemovida) {
                    finalFotoUrl = undefined;
                    if (bem?.foto_url) {
                        await patrimonioService.removerFotoStorage(supabaseClient, bem.foto_url, bucketName);
                    }
                }
                else if (finalFotoUrl && bem?.foto_url && finalFotoUrl !== bem.foto_url) {
                    // Se o usuário digitou uma nova URL externa e a anterior estava no bucket, apagar a do bucket
                    await patrimonioService.removerFotoStorage(supabaseClient, bem.foto_url, bucketName);
                }
            }
            else if (fotoFile && fotoPreview) {
                // Fallback caso não passe supabaseClient
                finalFotoUrl = fotoPreview;
            }
            const payload = {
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
        }
        catch (err) {
            console.error('Erro ao salvar patrimônio:', err);
            alert(`Erro ao salvar patrimônio: ${err.message || 'Falha na operação'}`);
        }
        finally {
            setSalvando(false);
        }
    };
    const IconeCategoria = CategoriaIcones[categoriaId] || Building2;
    return (_jsx(AnimatePresence, { children: isOpen && (_jsxs("div", { className: "fixed inset-0 z-50 flex justify-end", children: [_jsx(motion.div, { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 }, onClick: onClose, className: "fixed inset-0 bg-black/75 backdrop-blur-sm transition-opacity" }), _jsxs(motion.div, { initial: { x: '100%' }, animate: { x: 0 }, exit: { x: '100%' }, transition: { type: 'spring', damping: 25, stiffness: 220 }, className: "relative w-full max-w-4xl lg:max-w-5xl xl:max-w-6xl h-full bg-[var(--color-surface-dark,#0b1220)] border-l border-slate-800 shadow-2xl flex flex-col z-10 text-[var(--color-surface-light,#f1f5f9)]", children: [_jsxs("div", { className: "flex items-center justify-between p-5 border-b border-slate-800 bg-slate-900/90 shrink-0", children: [_jsxs("div", { className: "flex items-center gap-3", children: [_jsx("div", { className: "p-2.5 rounded-xl bg-[var(--color-brand-primary,#3BAA51)]/10 text-[var(--color-brand-primary,#3BAA51)] border border-[var(--color-brand-primary,#3BAA51)]/20", children: _jsx(Building2, { className: "w-5 h-5" }) }), _jsxs("div", { children: [_jsx("h2", { className: "text-lg font-bold text-white", children: bem ? 'Editar Bem Patrimonial' : 'Novo Bem Patrimonial' }), _jsx("p", { className: "text-xs text-slate-400", children: "Preencha as informa\u00E7\u00F5es do ativo imobilizado em tela unificada" })] })] }), _jsx("div", { className: "flex items-center gap-2", children: _jsx("button", { type: "button", onClick: onClose, className: "p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors", children: _jsx(X, { className: "w-5 h-5" }) }) })] }), _jsxs("form", { onSubmit: handleSubmit, className: "flex-1 overflow-y-auto p-5 sm:p-6 space-y-6 custom-scrollbar", children: [_jsxs("div", { className: "p-5 rounded-2xl bg-[var(--color-surface-card,#0d1527)]/90 border border-slate-800/80 shadow-md space-y-5", children: [_jsxs("div", { className: "flex items-center gap-2 text-xs font-bold text-slate-400 uppercase tracking-wider pb-2 border-b border-slate-800/80", children: [_jsx(Tag, { className: "w-4 h-4 text-[var(--color-brand-primary,#3BAA51)]" }), _jsx("span", { children: "Identifica\u00E7\u00E3o Geral & Imagem do Ativo" })] }), _jsxs("div", { className: "flex flex-col sm:flex-row items-start gap-5", children: [_jsxs("div", { className: "flex flex-col items-center gap-2 shrink-0", children: [_jsx("input", { ref: fileInputRef, type: "file", accept: "image/*", onChange: handleCarregarArquivoFoto, className: "hidden" }), _jsxs("div", { className: "relative group cursor-pointer", onClick: () => fileInputRef.current?.click(), children: [fotoPreview || fotoUrl ? (_jsx("img", { src: fotoPreview || fotoUrl, alt: "Avatar do Bem", className: "w-28 h-28 sm:w-32 sm:h-32 rounded-2xl object-cover border-2 border-slate-700 shadow-lg group-hover:border-[var(--color-brand-primary,#3BAA51)] transition-all" })) : (_jsxs("div", { className: "w-28 h-28 sm:w-32 sm:h-32 rounded-2xl bg-slate-900 border-2 border-dashed border-slate-700 flex flex-col items-center justify-center text-slate-400 group-hover:border-[var(--color-brand-primary,#3BAA51)] group-hover:text-slate-200 transition-all p-2 text-center shadow-inner", children: [_jsx(IconeCategoria, { className: "w-10 h-10 text-[var(--color-brand-primary,#3BAA51)] mb-1 group-hover:scale-110 transition-transform" }), _jsx("span", { className: "text-[10px] font-semibold", children: "Inserir Foto" })] })), isCompressing && (_jsxs("div", { className: "absolute inset-0 rounded-2xl bg-black/75 backdrop-blur-xs flex flex-col items-center justify-center text-white text-xs gap-1.5 z-10", children: [_jsx("div", { className: "w-5 h-5 border-2 border-[var(--color-brand-primary,#3BAA51)] border-t-transparent rounded-full animate-spin" }), _jsx("span", { className: "text-[10px] font-medium text-slate-300", children: "Comprimindo..." })] })), _jsx("button", { type: "button", onClick: (e) => {
                                                                        e.stopPropagation();
                                                                        fileInputRef.current?.click();
                                                                    }, className: "absolute -bottom-1 -right-1 p-2 rounded-xl bg-[var(--color-brand-primary,#3BAA51)] text-[var(--color-brand-contrast,#ffffff)] shadow-md hover:scale-105 transition-transform", title: "Enviar imagem do bem", children: _jsx(Camera, { className: "w-4 h-4" }) })] }), _jsxs("div", { className: "flex items-center gap-1.5 mt-1", children: [_jsxs("button", { type: "button", onClick: () => fileInputRef.current?.click(), className: "text-[11px] font-semibold text-[var(--color-brand-primary,#3BAA51)] hover:underline flex items-center gap-1 cursor-pointer", children: [_jsx(Upload, { className: "w-3 h-3" }), " Enviar"] }), _jsx("span", { className: "text-slate-600", children: "\u2022" }), _jsxs("button", { type: "button", onClick: () => setModoUrlFoto(!modoUrlFoto), className: "text-[11px] font-semibold text-slate-400 hover:text-white flex items-center gap-1 cursor-pointer", children: [_jsx(LinkIcon, { className: "w-3 h-3" }), " URL"] }), (fotoPreview || fotoUrl) && (_jsxs(_Fragment, { children: [_jsx("span", { className: "text-slate-600", children: "\u2022" }), _jsxs("button", { type: "button", onClick: handleRemoverFoto, className: "text-[11px] font-semibold text-red-400 hover:underline flex items-center gap-1 cursor-pointer", children: [_jsx(Trash2, { className: "w-3 h-3" }), " Limpar"] })] }))] }), modoUrlFoto && (_jsx("div", { className: "w-full mt-2", children: _jsx("input", { type: "url", value: fotoUrl, onChange: (e) => {
                                                                    setFotoUrl(e.target.value);
                                                                    setFotoPreview(e.target.value || null);
                                                                    setFotoFile(null);
                                                                    setFotoRemovida(false);
                                                                }, placeholder: "https://exemplo.com/foto.jpg", className: "w-full px-2.5 py-1 text-xs rounded-lg bg-slate-900 border border-slate-700 text-white placeholder-slate-500" }) }))] }), _jsxs("div", { className: "flex-1 w-full space-y-4", children: [_jsxs("div", { className: "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4", children: [_jsxs("div", { children: [_jsx("label", { className: "block text-xs font-medium text-slate-300 mb-1", children: "C\u00F3digo de Tombamento *" }), _jsx("input", { type: "text", value: codigoPatrimonio, onChange: (e) => setCodigoPatrimonio(e.target.value), placeholder: "Ex: PAT-2026-0001", required: true, className: "w-full px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white font-mono focus:border-[var(--color-brand-primary,#3BAA51)] focus:outline-none" })] }), _jsxs("div", { children: [_jsx("label", { className: "block text-xs font-medium text-slate-300 mb-1", children: "Categoria do Ativo *" }), _jsx("select", { value: categoriaId, onChange: (e) => handleCategoriaChange(e.target.value), className: "w-full px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-sm text-slate-100 focus:border-[var(--color-brand-primary,#3BAA51)] focus:outline-none cursor-pointer", style: { backgroundColor: '#0f172a', color: '#f8fafc' }, children: categorias.map((cat) => (_jsx("option", { value: cat.id, style: { backgroundColor: '#0f172a', color: '#f8fafc' }, children: cat.nome }, cat.id))) })] }), _jsxs("div", { children: [_jsx("label", { className: "block text-xs font-medium text-slate-300 mb-1", children: "Subtipo / Classifica\u00E7\u00E3o" }), _jsx("input", { type: "text", value: subtipo, onChange: (e) => setSubtipo(e.target.value), placeholder: "Ex: Inversor, Trator, Mesa", className: "w-full px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white focus:border-[var(--color-brand-primary,#3BAA51)] focus:outline-none" })] })] }), _jsxs("div", { children: [_jsx("label", { className: "block text-xs font-medium text-slate-300 mb-1", children: "Nome / Descri\u00E7\u00E3o Completa do Bem *" }), _jsx("input", { type: "text", value: nome, onChange: (e) => setNome(e.target.value), placeholder: "Ex: Sistema Fotovoltaico 13.2 kWp, Trator Valtra A950, Notebook Dell Vostro", required: true, className: "w-full px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white focus:border-[var(--color-brand-primary,#3BAA51)] focus:outline-none" })] }), _jsxs("div", { className: "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4", children: [_jsxs("div", { children: [_jsx("label", { className: "block text-xs font-medium text-slate-300 mb-1", children: "Marca / Fabricante" }), _jsx("input", { type: "text", value: marca, onChange: (e) => setMarca(e.target.value), placeholder: "Ex: Canadian, Dell, Valtra", className: "w-full px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white focus:border-[var(--color-brand-primary,#3BAA51)] focus:outline-none" })] }), _jsxs("div", { children: [_jsx("label", { className: "block text-xs font-medium text-slate-300 mb-1", children: "Modelo" }), _jsx("input", { type: "text", value: modelo, onChange: (e) => setModelo(e.target.value), placeholder: "Ex: CS3W-550MS, Vostro 3020", className: "w-full px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white focus:border-[var(--color-brand-primary,#3BAA51)] focus:outline-none" })] }), _jsxs("div", { children: [_jsx("label", { className: "block text-xs font-medium text-slate-300 mb-1", children: "Status Operacional" }), _jsxs("select", { value: status, onChange: (e) => setStatus(e.target.value), className: "w-full px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-sm text-slate-100 focus:border-[var(--color-brand-primary,#3BAA51)] focus:outline-none cursor-pointer", style: { backgroundColor: '#0f172a', color: '#f8fafc' }, children: [_jsx("option", { value: "ativo", style: { backgroundColor: '#0f172a', color: '#f8fafc' }, children: "Ativo / Operacional" }), _jsx("option", { value: "em_manutencao", style: { backgroundColor: '#0f172a', color: '#f8fafc' }, children: "Em Manuten\u00E7\u00E3o" }), _jsx("option", { value: "cedido", style: { backgroundColor: '#0f172a', color: '#f8fafc' }, children: "Cedido / Comodato" }), _jsx("option", { value: "ocioso", style: { backgroundColor: '#0f172a', color: '#f8fafc' }, children: "Ocioso / Reserva" }), _jsx("option", { value: "baixado", style: { backgroundColor: '#0f172a', color: '#f8fafc' }, children: "Baixado / Alienado" }), _jsx("option", { value: "sucata", style: { backgroundColor: '#0f172a', color: '#f8fafc' }, children: "Sucata" })] })] }), _jsxs("div", { children: [_jsx("label", { className: "block text-xs font-medium text-slate-300 mb-1", children: "Condi\u00E7\u00E3o F\u00EDsica" }), _jsxs("select", { value: condicaoFisica, onChange: (e) => setCondicaoFisica(e.target.value), className: "w-full px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-sm text-slate-100 focus:border-[var(--color-brand-primary,#3BAA51)] focus:outline-none cursor-pointer", style: { backgroundColor: '#0f172a', color: '#f8fafc' }, children: [_jsx("option", { value: "novo", style: { backgroundColor: '#0f172a', color: '#f8fafc' }, children: "Novo" }), _jsx("option", { value: "excelente", style: { backgroundColor: '#0f172a', color: '#f8fafc' }, children: "Excelente" }), _jsx("option", { value: "bom", style: { backgroundColor: '#0f172a', color: '#f8fafc' }, children: "Bom" }), _jsx("option", { value: "regular", style: { backgroundColor: '#0f172a', color: '#f8fafc' }, children: "Regular" }), _jsx("option", { value: "danificado", style: { backgroundColor: '#0f172a', color: '#f8fafc' }, children: "Danificado" }), _jsx("option", { value: "sucata", style: { backgroundColor: '#0f172a', color: '#f8fafc' }, children: "Inutiliz\u00E1vel" })] })] })] })] })] })] }), _jsxs("div", { className: "p-5 rounded-2xl bg-[var(--color-surface-card,#0d1527)]/90 border border-slate-800/80 shadow-md space-y-4", children: [_jsxs("div", { className: "flex items-center gap-2 text-xs font-bold text-slate-400 uppercase tracking-wider pb-2 border-b border-slate-800/80", children: [_jsx(MapPin, { className: "w-4 h-4 text-blue-400" }), _jsx("span", { children: "Localiza\u00E7\u00E3o F\u00EDsica & Cust\u00F3dia" })] }), _jsxs("div", { className: "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4", children: [_jsxs("div", { children: [_jsx("label", { className: "block text-xs font-medium text-slate-300 mb-1", children: "Local F\u00EDsico / Setor" }), _jsxs("select", { value: localId, onChange: (e) => setLocalId(e.target.value), className: "w-full px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-sm text-slate-100 focus:border-[var(--color-brand-primary,#3BAA51)] focus:outline-none cursor-pointer", style: { backgroundColor: '#0f172a', color: '#f8fafc' }, children: [_jsx("option", { value: "", style: { backgroundColor: '#0f172a', color: '#f8fafc' }, children: "Selecione um local..." }), locais.map((l) => (_jsxs("option", { value: l.id, style: { backgroundColor: '#0f172a', color: '#f8fafc' }, children: [l.nome, " (", l.tipo || 'setor', ")"] }, l.id)))] })] }), _jsxs("div", { children: [_jsx("label", { className: "block text-xs font-medium text-slate-300 mb-1", children: "Ponto Exato / Complemento" }), _jsx("input", { type: "text", value: localDetalhe, onChange: (e) => setLocalDetalhe(e.target.value), placeholder: "Ex: Telhado Galp\u00E3o 2, Sala 10, Talh\u00E3o B", className: "w-full px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white focus:border-[var(--color-brand-primary,#3BAA51)] focus:outline-none" })] }), _jsxs("div", { children: [_jsx("label", { className: "block text-xs font-medium text-slate-300 mb-1", children: "Respons\u00E1vel / Custodiante" }), _jsx("input", { type: "text", value: responsavelNome, onChange: (e) => setResponsavelNome(e.target.value), placeholder: "Nome do colaborador ou gestor", className: "w-full px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white focus:border-[var(--color-brand-primary,#3BAA51)] focus:outline-none" })] }), _jsxs("div", { children: [_jsx("label", { className: "block text-xs font-medium text-slate-300 mb-1", children: "Documento do Respons\u00E1vel" }), _jsx("input", { type: "text", value: responsavelDocumento, onChange: (e) => setResponsavelDocumento(e.target.value), placeholder: "CPF ou matr\u00EDcula interna", className: "w-full px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white focus:border-[var(--color-brand-primary,#3BAA51)] focus:outline-none" })] })] })] }), _jsxs("div", { className: "p-5 rounded-2xl bg-[var(--color-surface-card,#0d1527)]/90 border border-slate-800/80 shadow-md space-y-4", children: [_jsxs("div", { className: "flex items-center gap-2 text-xs font-bold text-slate-400 uppercase tracking-wider pb-2 border-b border-slate-800/80", children: [_jsx(DollarSign, { className: "w-4 h-4 text-emerald-400" }), _jsx("span", { children: "Financeiro, Aquisi\u00E7\u00E3o & Deprecia\u00E7\u00E3o (CPC 27)" })] }), _jsxs("div", { className: "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4", children: [_jsxs("div", { children: [_jsx("label", { className: "block text-xs font-medium text-slate-300 mb-1", children: "Valor de Aquisi\u00E7\u00E3o (R$) *" }), _jsx("input", { type: "number", step: "0.01", value: valorAquisicao, onChange: (e) => setValorAquisicao(e.target.value), required: true, className: "w-full px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-sm text-[var(--color-brand-primary,#3BAA51)] font-bold focus:border-[var(--color-brand-primary,#3BAA51)] focus:outline-none" })] }), _jsxs("div", { children: [_jsx("label", { className: "block text-xs font-medium text-slate-300 mb-1", children: "Valor Residual Estimado (R$)" }), _jsx("input", { type: "number", step: "0.01", value: valorResidual, onChange: (e) => setValorResidual(e.target.value), placeholder: "0.00", className: "w-full px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white focus:border-[var(--color-brand-primary,#3BAA51)] focus:outline-none" })] }), _jsxs("div", { children: [_jsx("label", { className: "block text-xs font-medium text-slate-300 mb-1", children: "Data de Aquisi\u00E7\u00E3o" }), _jsx("input", { type: "date", value: dataAquisicao, onChange: (e) => setDataAquisicao(e.target.value), className: "w-full px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white focus:border-[var(--color-brand-primary,#3BAA51)] focus:outline-none" })] }), _jsxs("div", { children: [_jsx("label", { className: "block text-xs font-medium text-slate-300 mb-1", children: "In\u00EDcio da Ativa\u00E7\u00E3o / Opera\u00E7\u00E3o" }), _jsx("input", { type: "date", value: dataAtivacao, onChange: (e) => setDataAtivacao(e.target.value), className: "w-full px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white focus:border-[var(--color-brand-primary,#3BAA51)] focus:outline-none" })] })] }), _jsxs("div", { className: "grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2", children: [_jsxs("div", { children: [_jsx("label", { className: "block text-xs font-medium text-slate-300 mb-1", children: "Vida \u00DAtil Estimada" }), _jsxs("div", { className: "flex items-center gap-2", children: [_jsx("input", { type: "number", value: vidaUtilMeses, onChange: (e) => setVidaUtilMeses(parseInt(e.target.value, 10) || 0), className: "w-full px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white focus:border-[var(--color-brand-primary,#3BAA51)] focus:outline-none" }), _jsxs("span", { className: "text-xs text-slate-400 whitespace-nowrap", children: ["meses (", (vidaUtilMeses / 12).toFixed(1), " anos)"] })] })] }), _jsxs("div", { children: [_jsx("label", { className: "block text-xs font-medium text-slate-300 mb-1", children: "Taxa Deprecia\u00E7\u00E3o Anual (% a.a.)" }), _jsx("input", { type: "number", step: "0.01", value: taxaDepreciacaoAnual, onChange: (e) => setTaxaDepreciacaoAnual(parseFloat(e.target.value) || 0), className: "w-full px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white focus:border-[var(--color-brand-primary,#3BAA51)] focus:outline-none" })] }), _jsxs("div", { children: [_jsx("label", { className: "block text-xs font-medium text-slate-300 mb-1", children: "M\u00E9todo de C\u00E1lculo" }), _jsxs("select", { value: metodoDepreciacao, onChange: (e) => setMetodoDepreciacao(e.target.value), className: "w-full px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-sm text-slate-100 focus:border-[var(--color-brand-primary,#3BAA51)] focus:outline-none cursor-pointer", style: { backgroundColor: '#0f172a', color: '#f8fafc' }, children: [_jsx("option", { value: "linear", style: { backgroundColor: '#0f172a', color: '#f8fafc' }, children: "Linear (Quotas Constantes)" }), _jsx("option", { value: "horas_uso", style: { backgroundColor: '#0f172a', color: '#f8fafc' }, children: "Horas de Uso" }), _jsx("option", { value: "nao_deprecia", style: { backgroundColor: '#0f172a', color: '#f8fafc' }, children: "N\u00E3o Deprecia (Terrenos)" })] })] })] }), _jsxs("div", { className: "grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2", children: [_jsxs("div", { children: [_jsx("label", { className: "block text-xs font-medium text-slate-300 mb-1", children: "Fornecedor / Loja" }), _jsx("input", { type: "text", value: fornecedor, onChange: (e) => setFornecedor(e.target.value), placeholder: "Empresa fornecedora", className: "w-full px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white focus:border-[var(--color-brand-primary,#3BAA51)] focus:outline-none" })] }), _jsxs("div", { children: [_jsx("label", { className: "block text-xs font-medium text-slate-300 mb-1", children: "N\u00FAmero da Nota Fiscal (NF-e)" }), _jsx("input", { type: "text", value: notaFiscal, onChange: (e) => setNotaFiscal(e.target.value), placeholder: "NF n\u00BA", className: "w-full px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white focus:border-[var(--color-brand-primary,#3BAA51)] focus:outline-none" })] }), _jsxs("div", { children: [_jsx("label", { className: "block text-xs font-medium text-slate-300 mb-1", children: "Garantia At\u00E9" }), _jsx("input", { type: "date", value: garantiaAte, onChange: (e) => setGarantiaAte(e.target.value), className: "w-full px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white focus:border-[var(--color-brand-primary,#3BAA51)] focus:outline-none" })] })] })] }), categoriaId === 'solar' && (_jsxs("div", { className: "p-5 rounded-2xl bg-amber-500/10 border border-amber-500/20 shadow-md space-y-4", children: [_jsxs("div", { className: "flex items-center gap-2 text-xs font-bold text-amber-400 uppercase tracking-wider", children: [_jsx(Sun, { className: "w-4 h-4" }), _jsx("span", { children: "Par\u00E2metros T\u00E9cnicos de Energia Solar & Inversores" })] }), _jsxs("div", { className: "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4", children: [_jsxs("div", { children: [_jsx("label", { className: "block text-xs text-slate-300 mb-1", children: "Pot\u00EAncia (Wp / kWp)" }), _jsx("input", { type: "number", value: atributos.potencia_wp || '', onChange: (e) => setAtributoValor('potencia_wp', parseFloat(e.target.value)), placeholder: "Ex: 13200", className: "w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white" })] }), _jsxs("div", { children: [_jsx("label", { className: "block text-xs text-slate-300 mb-1", children: "Unidade Consumidora (UC)" }), _jsx("input", { type: "text", value: atributos.unidade_consumidora || '', onChange: (e) => setAtributoValor('unidade_consumidora', e.target.value), placeholder: "N\u00BA da conta contrato", className: "w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white" })] }), _jsxs("div", { children: [_jsx("label", { className: "block text-xs text-slate-300 mb-1", children: "Inversor Associado" }), _jsx("input", { type: "text", value: atributos.modelo_inversor || '', onChange: (e) => setAtributoValor('modelo_inversor', e.target.value), placeholder: "Ex: Growatt 10kW", className: "w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white" })] }), _jsxs("div", { children: [_jsx("label", { className: "block text-xs text-slate-300 mb-1", children: "Qtd. de Pain\u00E9is" }), _jsx("input", { type: "number", value: atributos.quantidade_paineis || '', onChange: (e) => setAtributoValor('quantidade_paineis', parseInt(e.target.value, 10)), placeholder: "Ex: 24", className: "w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white" })] })] })] })), categoriaId === 'imoveis' && (_jsxs("div", { className: "p-5 rounded-2xl bg-blue-500/10 border border-blue-500/20 shadow-md space-y-4", children: [_jsxs("div", { className: "flex items-center gap-2 text-xs font-bold text-blue-400 uppercase tracking-wider", children: [_jsx(Building2, { className: "w-4 h-4" }), _jsx("span", { children: "Dados Fundi\u00E1rios, Cart\u00F3rio & Dimens\u00F5es" })] }), _jsxs("div", { className: "grid grid-cols-1 sm:grid-cols-3 gap-4", children: [_jsxs("div", { children: [_jsx("label", { className: "block text-xs text-slate-300 mb-1", children: "N\u00BA da Matr\u00EDcula" }), _jsx("input", { type: "text", value: atributos.matricula || '', onChange: (e) => setAtributoValor('matricula', e.target.value), placeholder: "Ex: 12.450", className: "w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white" })] }), _jsxs("div", { children: [_jsx("label", { className: "block text-xs text-slate-300 mb-1", children: "\u00C1rea Total (m\u00B2 ou ha)" }), _jsx("input", { type: "number", value: atributos.area_total_m2 || '', onChange: (e) => setAtributoValor('area_total_m2', parseFloat(e.target.value)), placeholder: "Ex: 50000", className: "w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white" })] }), _jsxs("div", { children: [_jsx("label", { className: "block text-xs text-slate-300 mb-1", children: "Inscri\u00E7\u00E3o ITR / IPTU" }), _jsx("input", { type: "text", value: atributos.itr_iptu || '', onChange: (e) => setAtributoValor('itr_iptu', e.target.value), placeholder: "Inscri\u00E7\u00E3o rural/urbana", className: "w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white" })] })] })] })), categoriaId === 'ti' && (_jsxs("div", { className: "p-5 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 shadow-md space-y-4", children: [_jsxs("div", { className: "flex items-center gap-2 text-xs font-bold text-indigo-400 uppercase tracking-wider", children: [_jsx(Laptop, { className: "w-4 h-4" }), _jsx("span", { children: "Especifica\u00E7\u00F5es de Hardware & Rede" })] }), _jsxs("div", { className: "grid grid-cols-1 sm:grid-cols-3 gap-4", children: [_jsxs("div", { children: [_jsx("label", { className: "block text-xs text-slate-300 mb-1", children: "Processador" }), _jsx("input", { type: "text", value: atributos.processador || '', onChange: (e) => setAtributoValor('processador', e.target.value), placeholder: "Ex: Core i7 13\u00AA Gera\u00E7\u00E3o", className: "w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white" })] }), _jsxs("div", { children: [_jsx("label", { className: "block text-xs text-slate-300 mb-1", children: "Mem\u00F3ria RAM" }), _jsx("input", { type: "text", value: atributos.memoria_ram || '', onChange: (e) => setAtributoValor('memoria_ram', e.target.value), placeholder: "Ex: 32 GB", className: "w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white" })] }), _jsxs("div", { children: [_jsx("label", { className: "block text-xs text-slate-300 mb-1", children: "Armazenamento" }), _jsx("input", { type: "text", value: atributos.armazenamento || '', onChange: (e) => setAtributoValor('armazenamento', e.target.value), placeholder: "Ex: 1TB SSD NVMe", className: "w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white" })] })] })] })), categoriaId === 'maquinas' && (_jsxs("div", { className: "p-5 rounded-2xl bg-orange-500/10 border border-orange-500/20 shadow-md space-y-4", children: [_jsxs("div", { className: "flex items-center gap-2 text-xs font-bold text-orange-400 uppercase tracking-wider", children: [_jsx(Wrench, { className: "w-4 h-4" }), _jsx("span", { children: "Opera\u00E7\u00E3o Mec\u00E2nica & Medidores" })] }), _jsxs("div", { className: "grid grid-cols-1 sm:grid-cols-3 gap-4", children: [_jsxs("div", { children: [_jsx("label", { className: "block text-xs text-slate-300 mb-1", children: "Hor\u00EDmetro Atual (Horas)" }), _jsx("input", { type: "number", step: "0.1", value: atributos.horimetro_atual || '', onChange: (e) => setAtributoValor('horimetro_atual', parseFloat(e.target.value)), placeholder: "Ex: 1450.5", className: "w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white" })] }), _jsxs("div", { children: [_jsx("label", { className: "block text-xs text-slate-300 mb-1", children: "Pot\u00EAncia (CV / HP)" }), _jsx("input", { type: "number", value: atributos.potencia_cv || '', onChange: (e) => setAtributoValor('potencia_cv', parseFloat(e.target.value)), placeholder: "Ex: 110", className: "w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white" })] }), _jsxs("div", { children: [_jsx("label", { className: "block text-xs text-slate-300 mb-1", children: "Pr\u00F3xima Troca de \u00D3leo (h)" }), _jsx("input", { type: "number", value: atributos.proxima_troca_oleo_horas || '', onChange: (e) => setAtributoValor('proxima_troca_oleo_horas', parseFloat(e.target.value)), placeholder: "Ex: 1700", className: "w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white" })] })] })] })), categoriaId === 'veiculos' && (_jsxs("div", { className: "p-5 rounded-2xl bg-purple-500/10 border border-purple-500/20 shadow-md space-y-4", children: [_jsxs("div", { className: "flex items-center gap-2 text-xs font-bold text-purple-400 uppercase tracking-wider", children: [_jsx(Truck, { className: "w-4 h-4" }), _jsx("span", { children: "Registro Rodovi\u00E1rio & Frota" })] }), _jsxs("div", { className: "grid grid-cols-1 sm:grid-cols-3 gap-4", children: [_jsxs("div", { children: [_jsx("label", { className: "block text-xs text-slate-300 mb-1", children: "Placa" }), _jsx("input", { type: "text", value: atributos.placa || '', onChange: (e) => setAtributoValor('placa', e.target.value.toUpperCase()), placeholder: "BRA2E19", className: "w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white" })] }), _jsxs("div", { children: [_jsx("label", { className: "block text-xs text-slate-300 mb-1", children: "RENAVAM" }), _jsx("input", { type: "text", value: atributos.renavam || '', onChange: (e) => setAtributoValor('renavam', e.target.value), placeholder: "11 d\u00EDgitos", className: "w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white" })] }), _jsxs("div", { children: [_jsx("label", { className: "block text-xs text-slate-300 mb-1", children: "Hod\u00F4metro Atual (KM)" }), _jsx("input", { type: "number", value: atributos.hodometro_km || '', onChange: (e) => setAtributoValor('hodometro_km', parseFloat(e.target.value)), placeholder: "Ex: 54000", className: "w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white" })] })] })] })), _jsxs("div", { className: "p-5 rounded-2xl bg-[var(--color-surface-card,#0d1527)]/90 border border-slate-800/80 shadow-md space-y-4", children: [_jsxs("div", { className: "flex items-center gap-2 text-xs font-bold text-slate-400 uppercase tracking-wider pb-2 border-b border-slate-800/80", children: [_jsx(FileText, { className: "w-4 h-4 text-slate-400" }), _jsx("span", { children: "S\u00E9rie de F\u00E1brica & Observa\u00E7\u00F5es Complementares" })] }), _jsxs("div", { className: "grid grid-cols-1 sm:grid-cols-3 gap-4", children: [_jsxs("div", { children: [_jsx("label", { className: "block text-xs font-medium text-slate-300 mb-1", children: "N\u00FAmero de S\u00E9rie (S/N)" }), _jsx("input", { type: "text", value: numeroSerie, onChange: (e) => setNumeroSerie(e.target.value), placeholder: "S/N gravado no equipamento", className: "w-full px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white focus:border-[var(--color-brand-primary,#3BAA51)] focus:outline-none" })] }), _jsxs("div", { className: "sm:col-span-2", children: [_jsx("label", { className: "block text-xs font-medium text-slate-300 mb-1", children: "Observa\u00E7\u00F5es / Hist\u00F3rico" }), _jsx("input", { type: "text", value: observacoes, onChange: (e) => setObservacoes(e.target.value), placeholder: "Condi\u00E7\u00F5es especiais, acess\u00F3rios inclusos, manual...", className: "w-full px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white focus:border-[var(--color-brand-primary,#3BAA51)] focus:outline-none" })] })] })] }), _jsxs("div", { className: "pt-4 border-t border-slate-800 flex items-center justify-end gap-3 sticky bottom-0 bg-[var(--color-surface-dark,#0b1220)]/95 backdrop-blur-md py-3 z-10", children: [_jsx("button", { type: "button", onClick: onClose, className: "px-5 py-2.5 rounded-xl text-sm font-semibold text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer", children: "Cancelar" }), _jsxs("button", { type: "submit", disabled: salvando, className: "inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[var(--color-brand-primary,#3BAA51)] hover:brightness-110 disabled:opacity-50 text-[var(--color-brand-contrast,#ffffff)] text-sm font-bold shadow-lg shadow-[var(--color-brand-primary,#3BAA51)]/40 transition-all cursor-pointer", children: [_jsx(Save, { className: "w-4 h-4" }), _jsx("span", { children: salvando ? 'Salvando...' : 'Salvar Patrimônio' })] })] })] })] })] })) }));
};
//# sourceMappingURL=PatrimonioFormDrawer.js.map