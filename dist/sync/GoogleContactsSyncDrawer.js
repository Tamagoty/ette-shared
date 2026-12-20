import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
// src/sync/GoogleContactsSyncDrawer.tsx
import { useEffect, useState, useMemo, useCallback, useRef } from 'react';
import { createPortal } from 'react-dom';
import { motion } from 'framer-motion';
import { Loader2, X, RefreshCw, CheckCircle2, Settings, Key, Download, Play, AlertTriangle, Edit, Trash2, ChevronDown, ChevronUp, Eye, EyeOff, Camera, Users, MessageCircle, Maximize2, Minimize2 } from 'lucide-react';
import { clsx } from 'clsx';
import toast from 'react-hot-toast';
import { googleContactsService, normalizarNome, limparCheckmark, baixarFotoGoogleBlob, mapearVinculoParaGoogleRelation, mapearGoogleRelationParaTipoVinculo, extrairLogradouroNumeroComplemento } from './services/googleContactsService.js';
import { mascaraCPFouCNPJ } from '../utils/formatters.js';
import { getReciprocalType } from '../utils/relacionamentosUtils.js';
import { obterUrlBridgeWhatsApp, salvarUrlBridgeWhatsApp, normalizarPerfilWpp, obterPreferenciasWpp, salvarPreferenciasWpp, carregarStatusPesquisaWhatsApp, obterStatusBridgeWhatsApp, conectarBridgeWhatsApp, desconectarBridgeWhatsApp, logoutBridgeWhatsApp, desligarBridgeWhatsApp, autorizarNovaRodadaWhatsApp, marcarContatoPesquisadoWhatsApp, buscarFotosWhatsAppModerado, baixarFotoWhatsAppBlob, } from './services/whatsappPhotoService.js';
import { calcularDHashPorUrl, compararDHashes, comprimirImagem, } from '../utils/imageUtils.js';
import Button from '../ui/Button.js';
import ConfirmModal from '../ui/ConfirmModal.js';
import Avatar from '../ui/Avatar.js';
import { TabFotos } from './tabs/TabFotos.js';
import { TabFamilia } from './tabs/TabFamilia.js';
export const DEFAULT_TAG_EMOJIS = {
    // Tags bolETzão
    "Recrutador": "📡",
    "Capitão": "🎖️",
    "Admin": "👑",
    "Gerente": "💼",
    "VIP": "⭐",
    "Apostador": "👽",
    // Tags V&V
    "Família": "❣️",
    "Empresas": "🏭",
    "Cartões": "💳",
    "AC AD": "💼",
    "Clientes": "💳",
    "Correios": "📫",
    "Brabos": "😈",
    "Amigos": "🫂"
};
// Normalização inteligente de telefone para V&V (DDD + número com 9 dígitos se celular, sem 0 e sem +55)
const normalizarTelefoneParaVV = (phone) => {
    if (!phone)
        return "";
    let limpo = phone.replace(/\D/g, '');
    // Remove prefixo de país 55 se existir
    if (limpo.startsWith('55') && limpo.length > 10) {
        limpo = limpo.substring(2);
    }
    // Remove zero à esquerda se existir
    if (limpo.startsWith('0') && limpo.length > 9) {
        limpo = limpo.substring(1);
    }
    // Se o número resultante tem 10 dígitos (ex: 74 99704450)
    // Em que 74 é o DDD (2 dígitos) e 99704450 é o número (8 dígitos)
    // Se o número de 8 dígitos começa com 9, 8, 7, ou 6 (celulares brasileiros)
    if (limpo.length === 10) {
        const ddd = limpo.substring(0, 2);
        const num = limpo.substring(2);
        const primeiroDigito = num.charAt(0);
        if (['9', '8', '7', '6'].includes(primeiroDigito)) {
            // Adiciona o nono dígito '9'
            return `${ddd}9${num}`;
        }
    }
    return limpo;
};
// Normalização inteligente de telefone para o Google (0 + DDD + número com 9 dígitos se celular, sem +55)
const normalizarTelefoneParaGoogle = (phone) => {
    const vvPhone = normalizarTelefoneParaVV(phone);
    if (!vvPhone)
        return "";
    if (!vvPhone.startsWith('0')) {
        return `0${vvPhone}`;
    }
    return vvPhone;
};
export const isPhoneType = (tipo) => {
    if (!tipo)
        return false;
    const t = tipo.toLowerCase().trim();
    return t === 'telefone' || t === 'celular' || t === 'whatsapp' || t === 'tel' || t === 'fone';
};
export const isEmailType = (tipo) => {
    if (!tipo)
        return false;
    return tipo.toLowerCase().trim() === 'email';
};
// Conversão do título do contato no Supabase para o tipo aceito no Google Contacts
const obterGoogleContactType = (titulo, defaultType) => {
    if (!titulo)
        return defaultType;
    const clean = titulo.toLowerCase().trim();
    if (clean.includes('trabalho') || clean.includes('work') || clean.includes('empresa') || clean.includes('faturamento'))
        return 'work';
    if (clean.includes('casa') || clean.includes('home') || clean.includes('pessoal') || clean.includes('residência'))
        return 'home';
    if (clean.includes('celular') || clean.includes('mobile') || clean.includes('whats') || clean.includes('principal'))
        return 'mobile';
    return defaultType;
};
// Mapeamento padrão do contato do Google para o formato de cadastro Pessoa do Supabase
const mapGoogleToPessoaPayload = (g) => {
    const names = g.raw.names || [];
    const givenName = names[0]?.displayName || g.name || "Sem Nome";
    const contatos = [];
    g.emails.forEach((email, idx) => {
        contatos.push({
            tipo: "email",
            titulo: idx === 0 ? "Pessoal" : "Trabalho",
            valor: email,
            eh_principal: idx === 0
        });
    });
    g.phones.forEach((phone, idx) => {
        contatos.push({
            tipo: "telefone",
            titulo: idx === 0 ? "Celular" : "Outro",
            valor: normalizarTelefoneParaVV(phone), // Normalizar com 9 dígitos e sem +55 ao importar
            eh_principal: idx === 0
        });
    });
    const addresses = g.raw?.addresses || [];
    const addr = addresses[0];
    const temEnderecoReal = !!addr && !!(addr.postalCode || addr.streetAddress || addr.city || addr.region || addr.extendedAddress);
    const parsed = addr?.streetAddress
        ? extrairLogradouroNumeroComplemento(addr.streetAddress)
        : { logradouro: '', numero: '', complemento: '' };
    const endereco = temEnderecoReal ? {
        logradouro_id: null,
        cep: (addr.postalCode || "").replace(/\D/g, ""),
        rua: parsed.logradouro || addr.streetAddress || "",
        bairro: addr.extendedAddress || "",
        cidade: addr.city || "",
        uf: addr.region || "",
        numero: parsed.numero || "",
        complemento: parsed.complemento || ""
    } : null;
    const bdays = g.raw.birthdays || [];
    let data_nascimento = null;
    if (bdays[0]?.date) {
        const d = bdays[0].date;
        if (d.year && d.month && d.day) {
            data_nascimento = `${d.year}-${String(d.month).padStart(2, '0')}-${String(d.day).padStart(2, '0')}`;
        }
    }
    const orgs = g.raw.organizations || [];
    const org = orgs[0];
    return {
        nome: limparCheckmark(givenName),
        apelido: g.raw?.nicknames?.[0]?.value || g.nickname || "",
        ativo: true,
        empresa: org?.name || "",
        funcao: org?.title || "",
        departamento: org?.department || "",
        data_nascimento,
        contatos,
        endereco,
        tags: []
    };
};
export default function GoogleContactsSyncDrawer({ isOpen, onClose, onSuccess = () => { }, supabase, appName = 'Vai e Volta', groupName = 'V&V', entityLabel = 'Tripulante', appIdKey = 'VV_ID', tabelaPessoas = 'pessoas', tabelaConfiguracoes = 'configuracoes', storageBucket = 'avatars', incluirIconeNasTagsGoogle = false, exportarDados, buscarRelacionamentos, listarTags, getAvatarUrl, atualizarFotoPerfil, adicionarRelacionamento, salvarPessoaCompleta, renderFormDrawer, }) {
    const resolveAvatar = useCallback((path) => {
        if (!path)
            return null;
        if (getAvatarUrl)
            return getAvatarUrl(path);
        if (path.startsWith('http://') || path.startsWith('https://'))
            return path;
        const cleanPath = path.startsWith('/') ? path.substring(1) : path;
        const { data } = supabase.storage.from(storageBucket).getPublicUrl(cleanPath);
        return data?.publicUrl || null;
    }, [getAvatarUrl, supabase, storageBucket]);
    const handleAtualizarFoto = useCallback(async (pessoaId, blob, oldAvatarPath) => {
        if (atualizarFotoPerfil) {
            return await atualizarFotoPerfil(pessoaId, blob, oldAvatarPath);
        }
        try {
            if (oldAvatarPath) {
                let cleanOld = oldAvatarPath;
                if (oldAvatarPath.startsWith('http')) {
                    for (const marker of [`/${storageBucket}/`, '/avatares/', '/avatars/']) {
                        const idx = oldAvatarPath.indexOf(marker);
                        if (idx !== -1) {
                            cleanOld = oldAvatarPath.substring(idx + marker.length).split('?')[0];
                            break;
                        }
                    }
                }
                if (cleanOld && !cleanOld.startsWith('http')) {
                    try {
                        await supabase.storage.from(storageBucket).remove([cleanOld]);
                    }
                    catch (e) {
                        console.warn('Erro ao remover avatar anterior:', e);
                    }
                }
            }
            const fileExt = blob.type.includes('png') ? 'png' : 'jpg';
            const pasta = tabelaPessoas === 'customers' ? 'clientes' : tabelaPessoas;
            const prefixo = tabelaPessoas === 'customers' ? 'cliente' : 'avatar';
            const fileName = `${pasta}/${prefixo}_${pessoaId}_${Date.now()}.${fileExt}`;
            const { data: uploadData, error: uploadError } = await supabase.storage
                .from(storageBucket)
                .upload(fileName, blob, {
                contentType: blob.type || 'image/jpeg',
                upsert: true,
            });
            if (uploadError || !uploadData) {
                console.error('[Upload Avatar] Erro no storage:', uploadError);
                return { path: null, error: uploadError || new Error('Falha no upload do avatar') };
            }
            const updatePayload = {};
            if (tabelaPessoas === 'customers') {
                updatePayload.caminho_avatar = uploadData.path;
            }
            else {
                updatePayload.avatar_path = uploadData.path;
                updatePayload.atualizado_em = new Date().toISOString();
            }
            const { error: dbError } = await supabase
                .from(tabelaPessoas)
                .update(updatePayload)
                .eq('id', pessoaId);
            if (dbError) {
                console.error('[Upload Avatar] Erro no update do banco:', dbError);
            }
            return { path: uploadData.path, error: dbError };
        }
        catch (err) {
            console.error('[Upload Avatar] Exceção:', err);
            return { path: null, error: err };
        }
    }, [atualizarFotoPerfil, storageBucket, supabase, tabelaPessoas]);
    const handleAdicionarRelacionamentoInterno = useCallback(async (pessoaId, relacionadoId, tipo) => {
        if (adicionarRelacionamento) {
            return await adicionarRelacionamento(pessoaId, relacionadoId, tipo);
        }
        try {
            const isCustomer = tabelaPessoas === 'customers';
            const tabelaRel = isCustomer ? 'customer_relationships' : 'pessoa_relacionamentos';
            const col1 = isCustomer ? 'customer_id' : 'pessoa_id';
            const col2 = isCustomer ? 'related_customer_id' : 'relacionado_id';
            const colTipo = isCustomer ? 'relationship_type' : 'tipo';
            const { error } = await supabase
                .from(tabelaRel)
                .upsert({
                [col1]: pessoaId,
                [col2]: relacionadoId,
                [colTipo]: tipo,
            }, { onConflict: `${col1},${col2}` });
            return { error };
        }
        catch (err) {
            return { error: err };
        }
    }, [adicionarRelacionamento, supabase, tabelaPessoas]);
    const handleSalvarPessoaCompletaInterno = useCallback(async (payload) => {
        if (salvarPessoaCompleta) {
            return await salvarPessoaCompleta(payload);
        }
        try {
            const rpcName = tabelaPessoas === 'customers' ? 'salvar_cliente_completo' : 'salvar_pessoa_completa';
            return await supabase.rpc(rpcName, { p_payload: payload });
        }
        catch (err) {
            return { error: err };
        }
    }, [salvarPessoaCompleta, supabase, tabelaPessoas]);
    // Configuração do Google Client ID
    const [clientId, setClientId] = useState('');
    const [isConfiguringClient, setIsConfiguringClient] = useState(false);
    // Estados de Autenticação e Carregamento
    const [accessToken, setAccessToken] = useState(null);
    const [isConnecting, setIsConnecting] = useState(false);
    const [isLoadingData, setIsLoadingData] = useState(false);
    // Dados carregados
    const [pessoasDb, setPessoasDb] = useState([]);
    const [googleContacts, setGoogleContacts] = useState([]);
    const [todasTags, setTodasTags] = useState([]);
    const [appGroupId, setAppGroupId] = useState(null);
    const [googleGroups, setGoogleGroups] = useState({});
    // Mapeamento dinâmico de emojis das tags
    const [tagEmojis, setTagEmojis] = useState(DEFAULT_TAG_EMOJIS);
    // Estados da Gaveta Espaçosa
    const [isMaximized, setIsMaximized] = useState(false);
    const [abaAtiva, setAbaAtiva] = useState('update');
    const [isSyncing, setIsSyncing] = useState(false);
    const [syncLogs, setSyncLogs] = useState([]);
    const [syncProgress, setSyncProgress] = useState({ total: 0, current: 0 });
    const [importingPhotoId, setImportingPhotoId] = useState(null);
    // Estados específicos para busca de fotos no WhatsApp e comparativo de hash
    const [wppBridgeUrl, setWppBridgeUrl] = useState(() => obterUrlBridgeWhatsApp());
    const [wppProfile, setWppProfile] = useState(() => obterPreferenciasWpp().profile);
    const [wppStatus, setWppStatus] = useState(() => ({
        online: false,
        profile: obterPreferenciasWpp().profile,
        status: 'offline',
        qrDataUrl: null,
        user: null,
        lastError: null,
        profiles: [],
    }));
    const [isCheckingWppStatus, setIsCheckingWppStatus] = useState(false);
    const [isConnectingWpp, setIsConnectingWpp] = useState(false);
    const [isShuttingDownWpp, setIsShuttingDownWpp] = useState(false);
    const [wppMatches, setWppMatches] = useState([]);
    const [wppBatchSize, setWppBatchSize] = useState(() => obterPreferenciasWpp().batchSize);
    const [wppRitmo, setWppRitmo] = useState(() => obterPreferenciasWpp().ritmo);
    const [apenasSemFotoNoWpp, setApenasSemFotoNoWpp] = useState(true);
    const [pularJaPesquisados, setPularJaPesquisados] = useState(true);
    const [isAutorizandoNovaRodada, setIsAutorizandoNovaRodada] = useState(false);
    const [photoHashMap, setPhotoHashMap] = useState({});
    const photoHashCacheRef = useRef(new Map());
    const [comparingIds, setComparingIds] = useState(new Set());
    const [isComparingBatch, setIsComparingBatch] = useState(false);
    const [wppScanState, setWppScanState] = useState({
        isScanning: false,
        checked: 0,
        total: 0,
        found: 0,
        lastScannedAt: null,
        lastScannedTotal: 0,
        lastFoundCount: 0,
        stoppedByErrors: false,
    });
    const wppAbortRef = useRef(null);
    const [modoApenasWhatsApp, setModoApenasWhatsApp] = useState(false);
    const [isLoadingPessoasWpp, setIsLoadingPessoasWpp] = useState(false);
    // Configurações do sync
    const [usarIconesStatus, setUsarIconesStatus] = useState(true);
    const [aplicarEmojis, setAplicarEmojis] = useState(true);
    const [forcarFoto, setForcarFoto] = useState(false);
    const [removerOrfaosGoogle, setRemoverOrfaosGoogle] = useState(false);
    const [sincronizarSemTelefone, setSincronizarSemTelefone] = useState(() => {
        const saved = localStorage.getItem('sync_sem_telefone') ?? localStorage.getItem('pc_sync_sem_telefone');
        return saved !== null ? saved === 'true' : true;
    });
    const [sincronizarPessoasBase, setSincronizarPessoasBase] = useState(() => {
        const saved = localStorage.getItem('sync_pessoas_base') ?? localStorage.getItem('pc_sync_pessoas_base');
        return saved !== null ? saved === 'true' : false;
    });
    const handleToggleSincronizarSemTelefone = (checked) => {
        setSincronizarSemTelefone(checked);
        localStorage.setItem('sync_sem_telefone', String(checked));
        localStorage.setItem('pc_sync_sem_telefone', String(checked));
    };
    const handleToggleSincronizarPessoasBase = (checked) => {
        setSincronizarPessoasBase(checked);
        localStorage.setItem('sync_pessoas_base', String(checked));
        localStorage.setItem('pc_sync_pessoas_base', String(checked));
    };
    // Filtro de importação (Apenas contatos rotulados V&V ou todos os contatos do Google)
    const [apenasRotuladosVV, setApenasRotuladosVV] = useState(true);
    // Seleção individual de operações
    const [selecionadosCreate, setSelecionadosCreate] = useState(new Set());
    const [selecionadosUpdate, setSelecionadosUpdate] = useState(new Set());
    const [selecionadosImport, setSelecionadosImport] = useState(new Set());
    // Controle de Expandir / Colapsar Cards de Diff
    const [expandedCardIds, setExpandedCardIds] = useState(new Set());
    const [syncingIndividualIdx, setSyncingIndividualIdx] = useState(null);
    // Lógica de edição antes de importar (usando PessoaFormDrawer completo)
    const [isPessoaFormOpen, setIsPessoaFormOpen] = useState(false);
    const [pessoaFormInitialData, setPessoaFormInitialData] = useState(null);
    const [contatoParaExcluirGoogle, setContatoParaExcluirGoogle] = useState(null);
    const [confirmarExclusaoLoteOpen, setConfirmarExclusaoLoteOpen] = useState(false);
    const [isDeletingBulk, setIsDeletingBulk] = useState(false);
    // 1. Carregar Configurações Persistidas no Banco de Dados
    const carregarConfigsDoBanco = useCallback(async () => {
        try {
            const { data } = await supabase.from(tabelaConfiguracoes).select('chave, valor');
            if (data) {
                const emojisRow = data.find((r) => r.chave === 'google_sync_tag_emojis');
                if (emojisRow && emojisRow.valor) {
                    setTagEmojis(prev => ({ ...prev, ...emojisRow.valor }));
                }
            }
        }
        catch (e) {
            console.error('Erro ao carregar configs do banco no VV:', e);
        }
    }, []);
    // 3. Salvar emojis no banco
    const salvarEmojiTag = async (tagName, emoji) => {
        const updated = { ...tagEmojis, [tagName]: emoji };
        setTagEmojis(updated);
        try {
            await supabase.from(tabelaConfiguracoes).upsert({
                chave: 'google_sync_tag_emojis',
                valor: updated,
                atualizado_em: new Date().toISOString()
            }, { onConflict: 'chave' });
        }
        catch (e) {
            console.error('Erro ao salvar emoji no banco no VV:', e);
        }
    };
    // Carrega Client ID do localStorage ou do .env e tenta restaurar a sessão do Google
    useEffect(() => {
        const savedClientId = localStorage.getItem('vv_google_client_id') || '';
        const envClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID || '';
        setClientId(savedClientId || envClientId);
        carregarConfigsDoBanco();
        // Tenta restaurar o Access Token persistido no sessionStorage
        const savedToken = sessionStorage.getItem('vv_google_access_token');
        const expiresAt = sessionStorage.getItem('vv_google_token_expires_at');
        if (savedToken && expiresAt) {
            const now = Date.now();
            if (now < parseInt(expiresAt)) {
                setAccessToken(savedToken);
                carregarDados(savedToken);
            }
            else {
                // Limpa token expirado
                sessionStorage.removeItem('vv_google_access_token');
                sessionStorage.removeItem('vv_google_token_expires_at');
            }
        }
    }, [carregarConfigsDoBanco]);
    // Bloqueia o scroll da página enquanto o drawer está aberto e limpa estado/cache ao fechar
    useEffect(() => {
        if (isOpen) {
            const originalStyle = window.getComputedStyle(document.body).overflow;
            document.body.style.overflow = 'hidden';
            return () => { document.body.style.overflow = originalStyle; };
        }
        else {
            wppAbortRef.current?.abort();
            wppAbortRef.current = null;
            photoHashCacheRef.current.clear();
            setPhotoHashMap({});
            setSyncLogs([]);
            setModoApenasWhatsApp(false);
            setWppMatches([]);
            setWppScanState({
                isScanning: false,
                checked: 0,
                total: 0,
                found: 0,
                lastScannedAt: null,
                lastScannedTotal: 0,
                lastFoundCount: 0,
                stoppedByErrors: false,
            });
        }
    }, [isOpen]);
    // Verifica status da ponte local do WhatsApp quando entra na área de fotos
    useEffect(() => {
        if (!isOpen || (!modoApenasWhatsApp && abaAtiva !== 'photos'))
            return;
        let cancelled = false;
        const check = async () => {
            const status = await obterStatusBridgeWhatsApp(wppBridgeUrl, wppProfile);
            if (cancelled)
                return;
            setWppStatus(prev => {
                const unchanged = prev.online === status.online &&
                    prev.profile === status.profile &&
                    prev.status === status.status &&
                    prev.qrDataUrl === status.qrDataUrl &&
                    prev.lastError === status.lastError &&
                    prev.user?.id === status.user?.id &&
                    prev.user?.name === status.user?.name &&
                    prev.profiles.length === status.profiles.length;
                return unchanged ? prev : status;
            });
        };
        check();
        if (wppStatus.online && (wppStatus.status === 'connecting' || wppStatus.status === 'qr')) {
            const interval = setInterval(check, 2500);
            return () => {
                cancelled = true;
                clearInterval(interval);
            };
        }
        return () => {
            cancelled = true;
        };
    }, [isOpen, modoApenasWhatsApp, abaAtiva, wppBridgeUrl, wppProfile, wppStatus.online, wppStatus.status]);
    const handleSaveClientId = () => {
        if (!clientId.trim()) {
            toast.error('O Client ID não pode estar vazio.');
            return;
        }
        localStorage.setItem('vv_google_client_id', clientId.trim());
        setIsConfiguringClient(false);
        toast.success('Google Client ID configurado com sucesso!');
    };
    const handleConnectGoogle = async () => {
        if (!clientId.trim()) {
            setIsConfiguringClient(true);
            toast.error('Configure o Google Client ID primeiro.');
            return;
        }
        setIsConnecting(true);
        try {
            await googleContactsService.loadGsiScript();
            const token = await googleContactsService.obterAccessToken(clientId.trim());
            setAccessToken(token);
            // Persistir o token na sessão por 50 minutos (3000 segundos) para evitar logins recorrentes
            const expiresAt = Date.now() + 3000 * 1000;
            sessionStorage.setItem('vv_google_access_token', token);
            sessionStorage.setItem('vv_google_token_expires_at', expiresAt.toString());
            toast.success('Conectado com o Google!');
            carregarDados(token);
        }
        catch (err) {
            console.error(err);
            toast.error(`Falha na autenticação: ${err.message || 'Usuário cancelou o login.'}`);
        }
        finally {
            setIsConnecting(false);
        }
    };
    const normalizarRegistroPessoa = useCallback((p) => {
        if (!p)
            return p;
        const nome = String(p.nome || p.full_name || '').trim();
        const apelido = (p.apelido || p.nickname || '').trim() || null;
        const cpf = (p.cpf || p.cpf_cnpj || p.cnpj || p.documento || '').trim() || null;
        const avatarPath = p.avatar_path || p.caminho_avatar || p.avatar_url || null;
        const dataNascimento = p.data_nascimento || p.birth_date || null;
        const tipoPessoa = p.tipo_pessoa || (p.customer_type === 'pj' || p.cnpj ? 'pj' : 'pf');
        let contatos = Array.isArray(p.contatos) ? [...p.contatos] : [];
        if (contatos.length === 0) {
            const foneDireto = p.whatsapp || p.celular || p.phone || p.telefone;
            if (foneDireto) {
                contatos.push({
                    tipo: 'whatsapp',
                    valor: String(foneDireto),
                    eh_principal: true,
                });
            }
        }
        // Normaliza endereço (suporta 'endereco' ou 'addresses' + address_number)
        let endereco = p.endereco;
        if (!endereco && p.addresses) {
            const addrObj = Array.isArray(p.addresses) ? p.addresses[0] : p.addresses;
            if (addrObj) {
                const rua = addrObj.street_name || addrObj.street || addrObj.logradouro || addrObj.rua || '';
                const num = p.address_number || addrObj.number || addrObj.numero || '';
                const comp = p.address_complement || addrObj.complement || addrObj.complemento || '';
                const bairro = addrObj.neighborhood || addrObj.bairro || '';
                const cidadeNome = addrObj.cities?.name || addrObj.cidade_nome || addrObj.city || '';
                const estadoUf = addrObj.cities?.states?.uf || addrObj.estado_uf || addrObj.state || '';
                const cep = addrObj.cep || addrObj.postal_code || '';
                endereco = {
                    rua,
                    numero: num,
                    complemento: comp,
                    bairro,
                    cidade_nome: cidadeNome,
                    estado_uf: estadoUf,
                    cep,
                    logradouro: {
                        rua,
                        bairro,
                        cidade: {
                            nome: cidadeNome,
                            estado: { uf: estadoUf }
                        }
                    }
                };
            }
        }
        // Normaliza tags para conterem tanto 'nome' quanto 'name'
        const rawTags = p.tags || p.tags_rel || [];
        const tags = (Array.isArray(rawTags) ? rawTags : []).map((t) => {
            const tagObj = t.tags || t;
            return {
                ...tagObj,
                nome: tagObj.nome || tagObj.name || '',
                name: tagObj.name || tagObj.nome || '',
                icon: tagObj.icon || tagObj.icone || null
            };
        });
        // Normaliza relacionamentos
        const rawRels = Array.isArray(p.relacionamentos) ? p.relacionamentos : [];
        const relacionamentos = rawRels.map((r) => ({
            ...r,
            relacionado_id: r.relacionado_id || r.related_customer_id || r.relacionado?.id,
            related_customer_id: r.related_customer_id || r.relacionado_id || r.relacionado?.id,
            tipo: r.tipo || r.relationship_type,
            relationship_type: r.relationship_type || r.tipo,
            relacionado: r.relacionado || r.related_customer,
            notes: r.notes || r.observacoes || null
        }));
        // Normaliza contato responsável
        const contatoResponsavel = p.contato_responsavel || (p.contact_person ? {
            id: p.contact_person.id,
            nome: p.contact_person.full_name || p.contact_person.nome
        } : null);
        const isBase = Boolean(p.is_base || p.eh_pessoa_base);
        const solicitouRemocao = Boolean(p.solicitou_remocao);
        const isAtivo = p.ativo !== undefined
            ? Boolean(p.ativo)
            : (p.is_active !== undefined ? Boolean(p.is_active) : (p.status !== 'inativo'));
        return {
            ...p,
            nome,
            full_name: nome,
            apelido,
            nickname: apelido,
            cpf,
            cpf_cnpj: cpf,
            avatar_path: avatarPath,
            caminho_avatar: avatarPath,
            avatar_url: avatarPath,
            data_nascimento: dataNascimento,
            tipo_pessoa: tipoPessoa,
            contatos,
            endereco,
            tags,
            relacionamentos,
            contato_responsavel: contatoResponsavel,
            is_base: isBase,
            eh_pessoa_base: isBase,
            solicitou_remocao: solicitouRemocao,
            ativo: isAtivo,
            is_active: isAtivo,
        };
    }, []);
    // Processa relacionamentos bilaterais e vínculos familiares multilaterais
    const processarRelacionamentosMultilaterais = useCallback((rawPessoas, rawRels = []) => {
        const relsMap = new Map();
        // 1. Processa tabela de relacionamentos
        (rawRels || []).forEach((r) => {
            const pId = String(r.customer_id || r.pessoa_id || r.cliente_id || '');
            const relId = String(r.related_customer_id || r.relacionado_id || r.relacionado?.id || '');
            if (pId && relId && pId !== relId) {
                let relType = r.relationship_type || r.tipo || 'outro';
                if (relType === 'outro' && r.notes) {
                    const lowerNotes = String(r.notes).toLowerCase();
                    if (lowerNotes.includes('respons') || lowerNotes.includes('padrinho')) {
                        relType = 'responsavel';
                    }
                    else if (lowerNotes.includes('associad')) {
                        relType = 'associado';
                    }
                }
                // Lado direto (sempre prevalece)
                if (!relsMap.has(pId))
                    relsMap.set(pId, new Map());
                const directMap = relsMap.get(pId);
                if (!directMap.has(relId) || !directMap.get(relId).isDirect) {
                    directMap.set(relId, {
                        id: r.id,
                        pessoa_id: pId,
                        customer_id: pId,
                        cliente_id: pId,
                        relacionado_id: relId,
                        related_customer_id: relId,
                        tipo: relType,
                        relationship_type: relType,
                        receives_notifications: Boolean(r.receives_notifications),
                        notes: r.notes || null,
                        isDirect: true
                    });
                }
                // Lado recíproco
                if (!relsMap.has(relId))
                    relsMap.set(relId, new Map());
                const recipMap = relsMap.get(relId);
                if (!recipMap.has(pId)) {
                    const recipTipo = getReciprocalType(relType);
                    recipMap.set(pId, {
                        id: `recip_${r.id || `${pId}_${relId}`}`,
                        pessoa_id: relId,
                        customer_id: relId,
                        cliente_id: relId,
                        relacionado_id: pId,
                        related_customer_id: pId,
                        tipo: recipTipo,
                        relationship_type: recipTipo,
                        receives_notifications: Boolean(r.receives_notifications),
                        notes: r.notes || null,
                        isDirect: false
                    });
                }
            }
        });
        // 2. Mapeia também vínculos de contato responsável e contatos associados
        (rawPessoas || []).forEach((p) => {
            const pId = String(p.id);
            if (!pId)
                return;
            // Se a pessoa já tem relacionamentos próprios na carga inicial
            if (Array.isArray(p.relacionamentos)) {
                p.relacionamentos.forEach((r) => {
                    const rId = String(r.relacionado_id || r.related_customer_id || r.relacionado?.id || '');
                    const rTipo = r.tipo || r.relationship_type || 'outro';
                    if (rId && rId !== pId) {
                        if (!relsMap.has(pId))
                            relsMap.set(pId, new Map());
                        const directMap = relsMap.get(pId);
                        if (!directMap.has(rId)) {
                            directMap.set(rId, {
                                ...r,
                                relacionado_id: rId,
                                related_customer_id: rId,
                                tipo: rTipo,
                                relationship_type: rTipo,
                                isDirect: true
                            });
                        }
                    }
                });
            }
            // Contato Responsável
            const respId = p.contact_person_id || p.contato_responsavel_id || p.contact_person?.id || p.contato_responsavel?.id;
            if (respId && String(respId) !== pId) {
                const respIdStr = String(respId);
                if (!relsMap.has(pId))
                    relsMap.set(pId, new Map());
                const pMap = relsMap.get(pId);
                if (!pMap.has(respIdStr)) {
                    pMap.set(respIdStr, {
                        id: `resp_${pId}_${respIdStr}`,
                        relacionado_id: respIdStr,
                        related_customer_id: respIdStr,
                        tipo: 'responsavel',
                        relationship_type: 'responsavel',
                        notes: 'Contato Responsável',
                        isDirect: true
                    });
                }
                // Lado recíproco
                if (!relsMap.has(respIdStr))
                    relsMap.set(respIdStr, new Map());
                const respMap = relsMap.get(respIdStr);
                if (!respMap.has(pId)) {
                    respMap.set(pId, {
                        id: `assoc_${respIdStr}_${pId}`,
                        relacionado_id: pId,
                        related_customer_id: pId,
                        tipo: 'associado',
                        relationship_type: 'associado',
                        notes: 'Contato Associado',
                        isDirect: false
                    });
                }
            }
            // Contatos Associados
            if (Array.isArray(p.associated_contacts)) {
                p.associated_contacts.forEach((assoc) => {
                    const aId = String(assoc.id);
                    if (aId && aId !== pId) {
                        if (!relsMap.has(pId))
                            relsMap.set(pId, new Map());
                        const pMap = relsMap.get(pId);
                        if (!pMap.has(aId)) {
                            pMap.set(aId, {
                                id: `assoc_${pId}_${aId}`,
                                relacionado_id: aId,
                                related_customer_id: aId,
                                tipo: 'associado',
                                relationship_type: 'associado',
                                notes: 'Contato Associado',
                                isDirect: true
                            });
                        }
                        // Lado recíproco
                        if (!relsMap.has(aId))
                            relsMap.set(aId, new Map());
                        const assocMap = relsMap.get(aId);
                        if (!assocMap.has(pId)) {
                            assocMap.set(pId, {
                                id: `resp_${aId}_${pId}`,
                                relacionado_id: pId,
                                related_customer_id: pId,
                                tipo: 'responsavel',
                                relationship_type: 'responsavel',
                                notes: 'Contato Responsável',
                                isDirect: false
                            });
                        }
                    }
                });
            }
        });
        return (rawPessoas || []).map((p) => {
            const pId = String(p.id);
            const relsArr = relsMap.has(pId) ? Array.from(relsMap.get(pId).values()) : (p.relacionamentos || []);
            return {
                ...p,
                relacionamentos: relsArr
            };
        });
    }, []);
    // Formata padrão oficial de notas com CPF/CNPJ, Responsável, Associados e Vínculos
    const gerarNotasParaGoogle = useCallback((pessoa, relationsPayload = []) => {
        const notasArray = [];
        const docVal = pessoa.cpf || pessoa.cpf_cnpj || pessoa.cnpj || pessoa.documento;
        if (docVal) {
            const docLabel = (pessoa.tipo_pessoa === 'pj' || pessoa.cnpj) ? 'CNPJ' : 'CPF';
            notasArray.push(`${docLabel}: ${mascaraCPFouCNPJ(docVal)}`);
        }
        if (pessoa.associated_contacts && Array.isArray(pessoa.associated_contacts) && pessoa.associated_contacts.length > 0) {
            const nomesAssociados = pessoa.associated_contacts.map((c) => c.full_name || c.nome).filter(Boolean).join(', ');
            if (nomesAssociados)
                notasArray.push(`Associados: ${nomesAssociados}`);
        }
        const respNome = pessoa.contato_responsavel?.nome || pessoa.contact_person?.full_name || pessoa.contact_person?.nome;
        if (respNome) {
            notasArray.push(`Responsável: ${respNome}`);
        }
        if (relationsPayload.length > 0) {
            const vinculosTexto = relationsPayload
                .map((r) => `${r.formattedType || r.type}: ${r.person}`)
                .join(' | ');
            notasArray.push(`Vínculos: ${vinculosTexto}`);
        }
        if (pessoa.observacoes || pessoa.notes || pessoa.observacao) {
            const obs = String(pessoa.observacoes || pessoa.notes || pessoa.observacao).trim();
            if (obs && !obs.startsWith('Migrado')) {
                notasArray.push(obs);
            }
        }
        return notasArray.join('\n');
    }, []);
    const mesclarStatusWpp = useCallback(async (pessoas) => {
        if (!pessoas || pessoas.length === 0)
            return [];
        const statusMap = await carregarStatusPesquisaWhatsApp(supabase, tabelaPessoas);
        return pessoas.map(raw => {
            const p = normalizarRegistroPessoa(raw);
            if (statusMap.size === 0)
                return p;
            const info = statusMap.get(String(p.id));
            return info
                ? { ...p, wpp_foto_pesquisada_em: info.em, wpp_foto_pesquisada_status: info.status }
                : p;
        });
    }, [supabase, tabelaPessoas, normalizarRegistroPessoa]);
    // Busca todos os grupos de contatos do Google com paginação completa (nextPageToken)
    const listarTodosGruposGoogle = useCallback(async (token) => {
        const groupsMap = {};
        let pageToken = null;
        do {
            const url = pageToken
                ? `https://people.googleapis.com/v1/contactGroups?pageSize=1000&pageToken=${encodeURIComponent(pageToken)}`
                : 'https://people.googleapis.com/v1/contactGroups?pageSize=1000';
            const resGroups = await fetch(url, {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (!resGroups.ok)
                break;
            const groupsData = await resGroups.json();
            const groupsList = groupsData.contactGroups || [];
            groupsList.forEach((g) => {
                const name = g.formattedName || g.name;
                if (name && g.resourceName) {
                    groupsMap[name] = g.resourceName;
                }
            });
            pageToken = groupsData.nextPageToken || null;
        } while (pageToken);
        return groupsMap;
    }, []);
    async function carregarDados(token) {
        setIsLoadingData(true);
        const toastId = toast.loading('Baixando dados para sincronização...');
        try {
            // 1. Obter todos os grupos existentes no Google Contacts (paginado)
            const groupsMap = await listarTodosGruposGoogle(token);
            // 2. Garantir que o grupo principal exista
            const groupNameLower = groupName.toLowerCase().trim();
            let groupId = groupsMap[groupName] || Object.entries(groupsMap).find(([k]) => k.toLowerCase().trim() === groupNameLower)?.[1];
            if (!groupId) {
                const resCreate = await fetch("https://people.googleapis.com/v1/contactGroups", {
                    method: "POST",
                    headers: {
                        Authorization: `Bearer ${token}`,
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({
                        contactGroup: { name: groupName }
                    })
                });
                if (resCreate.ok) {
                    const dataCreate = await resCreate.json();
                    groupId = dataCreate.resourceName;
                    if (groupId) {
                        groupsMap[groupName] = groupId;
                    }
                }
                else if (resCreate.status === 409) {
                    const refreshed = await listarTodosGruposGoogle(token);
                    Object.assign(groupsMap, refreshed);
                    groupId = refreshed[groupName] || Object.entries(refreshed).find(([k]) => k.toLowerCase().trim() === groupNameLower)?.[1];
                }
            }
            setAppGroupId(groupId || null);
            setGoogleGroups(groupsMap);
            const [googleRes, dbRes, tagsRes, relsRes] = await Promise.all([
                googleContactsService.listarContatosGoogle(token),
                exportarDados(),
                (listarTags ? listarTags() : Promise.resolve({ data: [], error: null })),
                (buscarRelacionamentos ? buscarRelacionamentos() : Promise.resolve({ data: [], error: null }))
            ]);
            setGoogleContacts(googleRes);
            const pessoasComRels = processarRelacionamentosMultilaterais(dbRes.data || [], relsRes.data || []);
            const pessoasCarregadas = await mesclarStatusWpp(pessoasComRels);
            console.log(`[GoogleSync] ${entityLabel}s carregados: ${pessoasCarregadas.length}, com foto: ${pessoasCarregadas.filter((p) => p.avatar_path).length}`);
            setPessoasDb(pessoasCarregadas);
            if (tagsRes) {
                const rawTagsData = tagsRes.data || (Array.isArray(tagsRes) ? tagsRes : []);
                const normTags = rawTagsData.map((t) => {
                    const tObj = t.tags || t;
                    return {
                        ...tObj,
                        nome: tObj.nome || tObj.name || '',
                        name: tObj.name || tObj.nome || '',
                        icon: tObj.icon || tObj.icone || null
                    };
                });
                setTodasTags(normTags);
                const dbEmojis = {};
                normTags.forEach((t) => {
                    if (t.icon && (t.nome || t.name)) {
                        dbEmojis[t.nome || t.name] = t.icon;
                    }
                });
                setTagEmojis(prev => ({ ...DEFAULT_TAG_EMOJIS, ...prev, ...dbEmojis }));
            }
            toast.success('Dados carregados com sucesso!', { id: toastId });
        }
        catch (err) {
            console.error(err);
            const isAuthError = err.status === 401 ||
                err.message?.includes('401') ||
                err.message?.includes('Unauthorized') ||
                err.message?.includes('auth');
            if (isAuthError) {
                sessionStorage.removeItem('vv_google_access_token');
                sessionStorage.removeItem('vv_google_token_expires_at');
                setAccessToken(null);
                toast.error('Sessão expirada com o Google. Por favor, conecte novamente.', { id: toastId });
            }
            else {
                toast.error(`Erro ao carregar dados: ${err.message}`, { id: toastId });
            }
        }
        finally {
            setIsLoadingData(false);
        }
    }
    const obterNomeGrupoTag = useCallback((tag) => {
        const rawName = String(tag?.nome || tag?.name || '').trim();
        if (!rawName)
            return '';
        if (!incluirIconeNasTagsGoogle)
            return rawName;
        let icon = String(tag?.icon || tag?.icone || '').trim();
        if (!icon) {
            const dbTagObj = todasTags.find((x) => String(x.nome || x.name || '').toLowerCase().trim() === rawName.toLowerCase());
            icon = String(dbTagObj?.icon || dbTagObj?.icone || '').trim();
        }
        if (!icon)
            return rawName;
        if (rawName.endsWith(icon))
            return rawName;
        return `${rawName} ${icon}`;
    }, [incluirIconeNasTagsGoogle, todasTags]);
    const gerarNomeDesejado = (pessoa) => {
        let nome = limparCheckmark(pessoa.nome || pessoa.full_name || "");
        if (aplicarEmojis) {
            const emojis = [];
            const tags = pessoa.tags || [];
            tags.forEach((t) => {
                const nomeTag = t.nome || t.name;
                if (nomeTag && tagEmojis[nomeTag]) {
                    emojis.push(tagEmojis[nomeTag]);
                }
            });
            const emojisUnicos = [...new Set(emojis)];
            if (emojisUnicos.length > 0) {
                nome += " " + emojisUnicos.join("");
            }
        }
        if (usarIconesStatus) {
            const contatos = pessoa.contatos || [];
            const temTelefoneAtivo = contatos.some((c) => isPhoneType(c.tipo) && c.is_active !== false && Boolean(c.valor)) || Boolean(pessoa.celular_principal || pessoa.telefone || pessoa.whatsapp);
            const isAtivo = pessoa.ativo !== undefined
                ? Boolean(pessoa.ativo)
                : (pessoa.is_active !== undefined ? Boolean(pessoa.is_active) : (pessoa.status !== 'inativo'));
            if (pessoa.solicitou_remocao) {
                nome += " ⚠️";
            }
            else if (isAtivo && temTelefoneAtivo) {
                nome += " ✅";
            }
            else {
                nome += " ❌";
            }
        }
        return nome.trim();
    };
    // Índices em memória O(1) para evitar varreduras O(N²) durante o diff e resolução de parentes
    const lookupMaps = useMemo(() => {
        const googleMap = new Map();
        const googleMapByPhone = new Map();
        const googleMapByVVId = new Map();
        googleContacts.forEach(c => {
            if (c.norm_name) {
                googleMap.set(c.norm_name, c);
            }
            (c.phones || []).forEach((phone) => {
                const normPhone = normalizarTelefoneParaVV(phone);
                if (normPhone) {
                    googleMapByPhone.set(normPhone, c);
                }
            });
            (c.userDefined || []).forEach((ud) => {
                if ((ud.key === appIdKey || ud.key === 'VV_ID' || ud.key === 'PC_ID') && ud.value) {
                    googleMapByVVId.set(ud.value, c);
                }
            });
        });
        const dbMap = new Map();
        const dbMapByPhone = new Map();
        const pessoasById = new Map();
        pessoasDb.forEach(p => {
            if (p.id !== undefined && p.id !== null) {
                pessoasById.set(p.id, p);
                pessoasById.set(String(p.id), p);
            }
            const norm = normalizarNome(p.nome);
            if (norm) {
                dbMap.set(norm, p);
            }
            (p.contatos || []).forEach((c) => {
                if (isPhoneType(c.tipo) && c.valor) {
                    const normPhone = normalizarTelefoneParaVV(c.valor);
                    if (normPhone)
                        dbMapByPhone.set(normPhone, p);
                }
            });
            if (p.celular_principal) {
                const normPhone = normalizarTelefoneParaVV(p.celular_principal);
                if (normPhone)
                    dbMapByPhone.set(normPhone, p);
            }
        });
        return { googleMap, googleMapByPhone, googleMapByVVId, dbMap, dbMapByPhone, pessoasById };
    }, [googleContacts, pessoasDb, appIdKey]);
    // Helper para obter o nome EXATO do contato no Google para vincular no campo person de relations
    const obterNomeGoogleParaParente = useCallback((relacionadoId, parenteObj) => {
        if (!relacionadoId)
            return parenteObj?.nome?.trim() || '';
        // 1. Tenta achar no Google por appIdKey em O(1)
        let gCont = lookupMaps.googleMapByVVId.get(relacionadoId);
        const parente = parenteObj || lookupMaps.pessoasById.get(relacionadoId);
        // 2. Tenta achar no Google por nome normalizado em O(1)
        if (!gCont && parente?.nome) {
            const pNorm = normalizarNome(parente.nome);
            gCont = lookupMaps.googleMap.get(pNorm);
        }
        // 3. Tenta achar no Google por telefone em O(1)
        if (!gCont && parente?.contatos) {
            for (const c of parente.contatos) {
                if (c.valor) {
                    const normP = normalizarTelefoneParaVV(c.valor);
                    if (normP && lookupMaps.googleMapByPhone.has(normP)) {
                        gCont = lookupMaps.googleMapByPhone.get(normP);
                        break;
                    }
                }
            }
        }
        // Se o parente já está no Google, usa o nome EXATO de exibição que está no Google (com emojis/prefixos)
        if (gCont?.name) {
            return gCont.name.trim();
        }
        // Se o parente for pessoa normal (não base), usa o nome desejado com que ele será criado no Google
        const parenteEhBase = Boolean(parente?.is_base || parente?.eh_pessoa_base);
        if (parente && (!parenteEhBase || sincronizarPessoasBase) && parente.sincronizar_google !== false) {
            return gerarNomeDesejado(parente).trim();
        }
        // Fallback: nome do cadastro no V&V
        return parente?.nome?.trim() || '';
    }, [lookupMaps, gerarNomeDesejado, sincronizarPessoasBase]);
    // Motor de Diff Computado em Tempo Real
    const diff = useMemo(() => {
        const toCreateGoogle = [];
        const toUpdateGoogle = [];
        const toImportVV = [];
        const toDeleteGoogle = [];
        const toUploadPhoto = [];
        if (pessoasDb.length === 0 && googleContacts.length === 0) {
            return { toCreateGoogle, toUpdateGoogle, toImportVV, toDeleteGoogle, toUploadPhoto, toImportPhotos: [], familyRelations: [] };
        }
        const { googleMap, googleMapByPhone, googleMapByVVId, dbMap, dbMapByPhone, pessoasById } = lookupMaps;
        // Conjunto para evitar duplicatas de resourceName no array de updates
        const seenUpdateResourceNames = new Set();
        const googleGroupsLower = Object.keys(googleGroups).reduce((acc, key) => {
            acc[key.toLowerCase().trim()] = googleGroups[key];
            return acc;
        }, {});
        // Identificar exclusivamente os grupos gerenciados pelo app para não interferir em etiquetas de outros apps (ex: 👽 bolETzão)
        const vvManagedGroupIds = new Set();
        if (appGroupId)
            vvManagedGroupIds.add(appGroupId);
        todasTags.forEach((t) => {
            const desiredName = obterNomeGrupoTag(t);
            if (!desiredName)
                return;
            const gRes = googleGroupsLower[desiredName.toLowerCase().trim()];
            if (gRes)
                vvManagedGroupIds.add(gRes);
            if (incluirIconeNasTagsGoogle) {
                const plainName = String(t.nome || t.name || '').toLowerCase().trim();
                if (plainName && googleGroupsLower[plainName]) {
                    vvManagedGroupIds.add(googleGroupsLower[plainName]);
                }
            }
        });
        // 1. Banco de Dados -> Google
        pessoasDb.forEach(pessoa => {
            // Bloqueia cadastros com sincronização desativada
            if (pessoa.sincronizar_google === false) {
                return;
            }
            const ehBase = Boolean(pessoa.is_base || pessoa.eh_pessoa_base);
            const normName = normalizarNome(pessoa.nome || pessoa.full_name);
            if (!normName)
                return;
            const dbContatosRaw = pessoa.contatos || [];
            const telefonesPrincipais = dbContatosRaw.filter((c) => {
                if (!isPhoneType(c.tipo) || !c.valor)
                    return false;
                // Se for WhatsApp com @ ou sem dígitos suficientes, não mapeia como número telefônico comum
                if (c.tipo === 'whatsapp' && (c.valor.startsWith('@') || c.valor.replace(/\D/g, '').length < 8))
                    return false;
                return true;
            });
            const fones = telefonesPrincipais.map((c) => c.valor);
            if (fones.length === 0 && pessoa.celular_principal) {
                fones.push(pessoa.celular_principal);
                telefonesPrincipais.push({
                    tipo: 'celular',
                    titulo: 'Celular',
                    valor: pessoa.celular_principal,
                    eh_principal: true
                });
            }
            const emailsPrincipais = dbContatosRaw.filter((c) => isEmailType(c.tipo) && c.valor);
            const emails = emailsPrincipais.map((c) => c.valor);
            if (emails.length === 0 && pessoa.email_principal) {
                emails.push(pessoa.email_principal);
                emailsPrincipais.push({
                    tipo: 'email',
                    titulo: 'Principal',
                    valor: pessoa.email_principal,
                    eh_principal: true
                });
            }
            // Localizar contato correspondente no Google previamente
            let matchingGoogle = googleMapByVVId.get(pessoa.id) || googleMap.get(normName);
            if (!matchingGoogle) {
                for (const f of fones) {
                    const normPhone = normalizarTelefoneParaVV(f);
                    if (normPhone && googleMapByPhone.has(normPhone)) {
                        matchingGoogle = googleMapByPhone.get(normPhone);
                        break;
                    }
                }
            }
            // Se for pessoa base e não estiver habilitado para sincronizar pessoas base, não envia para o Google a menos que já exista lá
            if (ehBase && !sincronizarPessoasBase && !matchingGoogle) {
                return;
            }
            // Rede Familiar (relations)
            const relationsPayload = [];
            const seenParente = new Set();
            (pessoa.relacionamentos || []).forEach((rel) => {
                const relId = rel.relacionado_id || rel.related_customer_id;
                const relTipo = rel.tipo || rel.relationship_type;
                const parente = pessoasById.get(relId);
                const nomeParente = obterNomeGoogleParaParente(relId, parente || rel.relacionado || rel.related_customer);
                if (nomeParente && !seenParente.has(nomeParente.toLowerCase())) {
                    seenParente.add(nomeParente.toLowerCase());
                    relationsPayload.push(mapearVinculoParaGoogleRelation(relTipo, nomeParente, rel.notes));
                }
            });
            // Critério para envio de cadastros sem telefone
            const temTelefoneOuEmail = fones.length > 0 || emails.length > 0;
            const temVinculos = relationsPayload.length > 0;
            const podeEnviarSemTelefone = sincronizarSemTelefone && temVinculos;
            // Se não tem telefone nem e-mail, e não pode enviar sem telefone, e não existe no Google: ignora
            if (!temTelefoneOuEmail && !podeEnviarSemTelefone && !matchingGoogle) {
                return;
            }
            const desejadoNome = gerarNomeDesejado(pessoa);
            const notes = gerarNotasParaGoogle(pessoa, relationsPayload);
            let street = "", city = "", region = "", postcode = "", extendedAddr = "";
            if (pessoa.endereco) {
                const end = pessoa.endereco;
                const log = end.logradouro || {};
                const rua = log.rua || end.rua || "";
                const num = end.numero ? `, ${end.numero}` : "";
                const comp = end.complemento ? ` (${end.complemento})` : "";
                street = `${rua}${num}${comp}`;
                extendedAddr = log.bairro || end.bairro || "";
                city = log.cidade?.nome || end.cidade?.nome || end.cidade_nome || "";
                region = log.cidade?.estado?.uf || end.cidade?.estado?.uf || end.estado_uf || "";
                postcode = end.cep || "";
            }
            // Mapear Instagram, WhatsApp (@handle) e Sites para URLs
            const urlsPayload = [];
            const instagrams = dbContatosRaw.filter((c) => c.tipo === 'instagram' && c.valor);
            instagrams.forEach((c) => {
                const username = c.valor.replace('@', '').trim();
                if (username) {
                    urlsPayload.push({
                        value: `https://instagram.com/${username}`,
                        type: 'profile'
                    });
                }
            });
            const whatsappsHandle = dbContatosRaw.filter((c) => c.tipo === 'whatsapp' && c.valor && (c.valor.startsWith('@') || c.valor.replace(/\D/g, '').length < 8));
            whatsappsHandle.forEach((c) => {
                const handle = c.valor.replace('@', '').trim();
                if (handle) {
                    urlsPayload.push({
                        value: `https://wa.me/${handle}`,
                        type: 'profile'
                    });
                }
            });
            const sites = dbContatosRaw.filter((c) => (c.tipo === 'site' || c.tipo === 'website') && c.valor);
            sites.forEach((c) => {
                let val = c.valor.trim();
                if (val) {
                    if (!val.startsWith('http://') && !val.startsWith('https://')) {
                        val = `https://${val}`;
                    }
                    urlsPayload.push({
                        value: val,
                        type: 'homePage'
                    });
                }
            });
            // Mapear memberships (grupo V&V + tags do tripulante)
            const membershipsPayload = [];
            if (appGroupId) {
                membershipsPayload.push({ contactGroupMembership: { contactGroupResourceName: appGroupId } });
            }
            const tags = pessoa.tags || [];
            tags.forEach((t) => {
                const desiredName = obterNomeGrupoTag(t);
                if (!desiredName)
                    return;
                const groupResourceName = googleGroupsLower[desiredName.toLowerCase().trim()];
                if (groupResourceName) {
                    membershipsPayload.push({ contactGroupMembership: { contactGroupResourceName: groupResourceName } });
                }
            });
            const apelidoLimpo = (pessoa.apelido || '').trim();
            // Preparar payload do Google com mapeamento dinâmico de tipo (sem slice para enviar todos)
            const personData = {
                names: [{ givenName: desejadoNome, displayName: desejadoNome }],
                emailAddresses: emailsPrincipais.map((c) => ({
                    value: c.valor,
                    type: obterGoogleContactType(c.titulo, 'home')
                })),
                phoneNumbers: telefonesPrincipais
                    .map((c) => ({
                    value: normalizarTelefoneParaGoogle(c.valor), // Normalização de telefone para o Google (0 na frente)
                    type: obterGoogleContactType(c.titulo, 'mobile')
                }))
                    .filter((p) => Boolean(p.value)),
                biographies: notes ? [{ value: notes, contentType: 'TEXT_PLAIN' }] : [],
                memberships: membershipsPayload,
                urls: urlsPayload,
                ...(apelidoLimpo ? { nicknames: [{ value: apelidoLimpo, type: 'DEFAULT' }] } : {})
            };
            if (street || city || region || postcode) {
                personData.addresses = [{
                        type: 'home',
                        streetAddress: street,
                        extendedAddress: extendedAddr,
                        city,
                        region,
                        postalCode: postcode,
                        country: 'Brazil'
                    }];
            }
            // Mapeamento nativo de data de aniversário como Objeto Date para o Google API
            if (pessoa.data_nascimento) {
                const [year, month, day] = pessoa.data_nascimento.split('-');
                if (year && month && day) {
                    personData.birthdays = [{
                            date: {
                                year: parseInt(year),
                                month: parseInt(month),
                                day: parseInt(day)
                            }
                        }];
                }
            }
            // Dados Corporativos (organizations)
            if (pessoa.tipo_pessoa === 'pj') {
                personData.organizations = [{
                        name: pessoa.apelido || pessoa.nome,
                        title: 'Pessoa Jurídica',
                        type: 'work'
                    }];
            }
            else if (pessoa.empresa || pessoa.funcao || pessoa.profissao || pessoa.departamento) {
                personData.organizations = [{
                        name: pessoa.empresa || undefined,
                        title: pessoa.funcao || pessoa.profissao || undefined,
                        department: pessoa.departamento || undefined,
                        type: 'work'
                    }];
            }
            // Metadados Corporativos Imutáveis (userDefined)
            const userDefinedList = [];
            if (pessoa.id) {
                userDefinedList.push({ key: appIdKey, value: String(pessoa.id) });
            }
            if (pessoa.cpf) {
                const docKey = pessoa.tipo_pessoa === 'pj' ? 'CNPJ' : 'CPF';
                userDefinedList.push({ key: docKey, value: String(pessoa.cpf) });
            }
            if (userDefinedList.length > 0) {
                personData.userDefined = userDefinedList;
            }
            if (relationsPayload.length > 0) {
                personData.relations = relationsPayload;
            }
            if (!matchingGoogle) {
                toCreateGoogle.push({ ...personData, _pessoa: pessoa });
            }
            else {
                let precisaUpdate = false;
                const differences = [];
                // Verificar Marcadores do App (Grupo principal + Grupos das tags)
                const desejadosGroupIds = new Set();
                if (appGroupId)
                    desejadosGroupIds.add(appGroupId);
                tags.forEach((t) => {
                    const desiredName = obterNomeGrupoTag(t);
                    if (!desiredName)
                        return;
                    const groupResourceName = googleGroupsLower[desiredName.toLowerCase().trim()];
                    if (groupResourceName)
                        desejadosGroupIds.add(groupResourceName);
                });
                const gGroupIds = matchingGoogle.group_ids || [];
                const algumaTagAusenteNoGoogle = tags.some((t) => {
                    const desiredName = obterNomeGrupoTag(t);
                    return Boolean(desiredName) && !googleGroupsLower[desiredName.toLowerCase().trim()];
                });
                const tagsDiferentes = algumaTagAusenteNoGoogle ||
                    [...desejadosGroupIds].some(gId => !gGroupIds.includes(gId)) ||
                    gGroupIds.some(gId => vvManagedGroupIds.has(gId) && !desejadosGroupIds.has(gId));
                if (tagsDiferentes) {
                    precisaUpdate = true;
                    const vvTagNames = [groupName, ...tags.map((t) => obterNomeGrupoTag(t)).filter(Boolean)];
                    const googleTagNames = [];
                    gGroupIds.forEach(gId => {
                        const entry = Object.entries(googleGroups).find(([_, resName]) => resName === gId);
                        if (entry)
                            googleTagNames.push(entry[0]);
                    });
                    differences.push({
                        field: 'Marcadores / Grupos',
                        googleVal: googleTagNames.join(', ') || `Nenhum marcador do ${appName}`,
                        vvVal: vvTagNames.join(', ')
                    });
                }
                // Nome
                if (matchingGoogle.name !== desejadoNome) {
                    precisaUpdate = true;
                    differences.push({
                        field: 'Nome de Exibição',
                        googleVal: matchingGoogle.name || '(Sem nome)',
                        vvVal: desejadoNome
                    });
                }
                // Apelido / Nome Fantasia
                const gApelido = (matchingGoogle.raw?.nicknames?.[0]?.value || matchingGoogle.nickname || '').trim();
                const dbApelido = (pessoa.apelido || '').trim();
                if (gApelido !== dbApelido) {
                    precisaUpdate = true;
                    differences.push({
                        field: pessoa.tipo_pessoa === 'pj' ? 'Nome Fantasia / Sigla' : 'Apelido',
                        googleVal: gApelido || '(Sem apelido)',
                        vvVal: dbApelido || '(Sem apelido)'
                    });
                }
                // Telefones (Normalização Inteligente comparando os números de fato)
                const gFonesClean = matchingGoogle.phones.map((f) => normalizarTelefoneParaVV(f));
                const dbFonesClean = fones.map((f) => normalizarTelefoneParaVV(f));
                const fonesDiferentes = dbFonesClean.some((f) => !gFonesClean.includes(f)) || gFonesClean.some((f) => !dbFonesClean.includes(f));
                if (fonesDiferentes) {
                    precisaUpdate = true;
                    differences.push({
                        field: 'Telefone(s)',
                        googleVal: matchingGoogle.phones.map((f) => normalizarTelefoneParaGoogle(f)).join(', ') || '(Sem telefone)',
                        vvVal: fones.map((f) => normalizarTelefoneParaGoogle(f)).join(', ') || '(Sem telefone)'
                    });
                }
                // Emails
                const gEmails = matchingGoogle.emails.map((e) => e.toLowerCase().trim());
                const dbEmails = emails.map((e) => e.toLowerCase().trim());
                const emailsDiferentes = dbEmails.some((e) => !gEmails.includes(e)) || gEmails.some((e) => !dbEmails.includes(e));
                if (emailsDiferentes) {
                    precisaUpdate = true;
                    differences.push({
                        field: 'E-mail(s)',
                        googleVal: matchingGoogle.emails.join(', ') || '(Sem e-mail)',
                        vvVal: emails.join(', ') || '(Sem e-mail)'
                    });
                }
                // Aniversário
                const gBdayObj = matchingGoogle.raw.birthdays?.[0]?.date || {};
                const gBdayText = gBdayObj.year && gBdayObj.month && gBdayObj.day
                    ? `${gBdayObj.year}-${String(gBdayObj.month).padStart(2, '0')}-${String(gBdayObj.day).padStart(2, '0')}`
                    : '';
                const dbBday = pessoa.data_nascimento || '';
                if (gBdayText !== dbBday && dbBday) {
                    precisaUpdate = true;
                    differences.push({
                        field: 'Aniversário',
                        googleVal: gBdayText ? new Date(gBdayText).toLocaleDateString('pt-BR') : '(Sem data)',
                        vvVal: new Date(dbBday).toLocaleDateString('pt-BR')
                    });
                }
                // Endereço completo (Comparação ampla e não apenas do logradouro)
                const gAddrObj = matchingGoogle.raw.addresses?.[0] || {};
                const gStreet = gAddrObj.streetAddress || '';
                const gCity = gAddrObj.city || '';
                const gRegion = gAddrObj.region || '';
                const gPostcode = (gAddrObj.postalCode || '').replace(/\D/g, '');
                const dbPostcodeClean = postcode.replace(/\D/g, '');
                if (gStreet !== street || gCity !== city || gRegion !== region || gPostcode !== dbPostcodeClean) {
                    if (street || city || region || postcode) {
                        precisaUpdate = true;
                        differences.push({
                            field: 'Endereço',
                            googleVal: [gStreet, gCity, gRegion, gPostcode].filter(Boolean).join(', ') || '(Sem endereço)',
                            vvVal: [street, city, region, dbPostcodeClean].filter(Boolean).join(', ') || '(Sem endereço)'
                        });
                    }
                }
                // URLs / Sites / Instagram
                const gUrls = (matchingGoogle.raw.urls || []).map((u) => u.value?.toLowerCase().trim());
                const dbUrls = urlsPayload.map((u) => u.value?.toLowerCase().trim());
                const urlsDiferentes = dbUrls.some((u) => !gUrls.includes(u)) || gUrls.some((u) => !dbUrls.includes(u));
                if (urlsDiferentes && dbUrls.length > 0) {
                    precisaUpdate = true;
                    differences.push({
                        field: 'Sites / Redes Sociais',
                        googleVal: (matchingGoogle.raw.urls || []).map((u) => u.value).join(', ') || '(Sem links)',
                        vvVal: urlsPayload.map((u) => u.value).join(', ') || '(Sem links)'
                    });
                }
                // Biografia / Notas (incluindo CPF, CNPJ e Vínculos)
                const gNotes = matchingGoogle.raw.biographies?.[0]?.value || '';
                const dbNotes = notes || '';
                if (gNotes !== dbNotes && dbNotes) {
                    precisaUpdate = true;
                    differences.push({
                        field: 'Notas & Documento',
                        googleVal: gNotes || '(Sem notas)',
                        vvVal: dbNotes
                    });
                }
                // Rede Familiar / Relacionamentos
                const gRelations = (matchingGoogle.raw.relations || []).map((r) => ({
                    personNorm: normalizarNome(r.person || ''),
                    type: (r.type || '').toLowerCase().trim()
                }));
                const relationsDiferentes = relationsPayload.some((r) => {
                    const pNorm = normalizarNome(r.person || '');
                    const rType = (r.type || '').toLowerCase().trim();
                    return !gRelations.some((gr) => gr.personNorm === pNorm && gr.type === rType);
                }) || (gRelations.length > 0 && relationsPayload.length === 0);
                if (relationsDiferentes) {
                    precisaUpdate = true;
                    differences.push({
                        field: 'Rede Familiar / Relações',
                        googleVal: (matchingGoogle.raw.relations || []).map((r) => `${r.formattedType || r.type}: ${r.person}`).join('; ') || '(Nenhuma relação)',
                        vvVal: relationsPayload.map((r) => `${r.formattedType || r.type}: ${r.person}`).join('; ') || '(Nenhuma relação)'
                    });
                }
                if (precisaUpdate) {
                    const existingName = matchingGoogle.raw.names?.[0];
                    const existingBio = matchingGoogle.raw.biographies?.[0];
                    const existingBday = matchingGoogle.raw.birthdays?.[0];
                    const existingAddr = matchingGoogle.raw.addresses?.[0];
                    const updatedName = {
                        ...(existingName?.metadata ? { metadata: existingName.metadata } : {}),
                        givenName: desejadoNome,
                        displayName: desejadoNome
                    };
                    const updatedEmails = emailsPrincipais.map((c, idx) => {
                        const existingEmail = matchingGoogle.raw.emailAddresses?.[idx];
                        return {
                            ...(existingEmail?.metadata ? { metadata: existingEmail.metadata } : {}),
                            value: c.valor,
                            type: obterGoogleContactType(c.titulo, 'home')
                        };
                    });
                    const updatedPhones = telefonesPrincipais.map((c, idx) => {
                        const existingPhone = matchingGoogle.raw.phoneNumbers?.[idx];
                        const phoneVal = normalizarTelefoneParaGoogle(c.valor);
                        if (!phoneVal)
                            return null;
                        return {
                            ...(existingPhone?.metadata ? { metadata: existingPhone.metadata } : {}),
                            value: phoneVal,
                            type: obterGoogleContactType(c.titulo, 'mobile')
                        };
                    }).filter(Boolean);
                    const updatedBio = notes ? [{
                            ...(existingBio?.metadata ? { metadata: existingBio.metadata } : {}),
                            value: notes,
                            contentType: 'TEXT_PLAIN'
                        }] : [];
                    const updatedUrls = urlsPayload.map((u, idx) => {
                        const existingUrl = matchingGoogle.raw.urls?.[idx];
                        return {
                            ...(existingUrl?.metadata ? { metadata: existingUrl.metadata } : {}),
                            value: u.value,
                            type: u.type
                        };
                    });
                    let updatedBdays = undefined;
                    if (pessoa.data_nascimento) {
                        const [year, month, day] = pessoa.data_nascimento.split('-');
                        if (year && month && day) {
                            updatedBdays = [{
                                    ...(existingBday?.metadata ? { metadata: existingBday.metadata } : {}),
                                    date: {
                                        year: parseInt(year),
                                        month: parseInt(month),
                                        day: parseInt(day)
                                    }
                                }];
                        }
                    }
                    let updatedAddrs = undefined;
                    if (street || city || region || postcode) {
                        updatedAddrs = [{
                                ...(existingAddr?.metadata ? { metadata: existingAddr.metadata } : {}),
                                type: 'home',
                                streetAddress: street,
                                extendedAddress: extendedAddr,
                                city,
                                region,
                                postalCode: postcode,
                                country: 'Brazil'
                            }];
                    }
                    // Fundir os memberships existentes preservando grupos de outros sistemas (ex: 👽 bolETzão)
                    const existingGroups = matchingGoogle.raw.memberships || [];
                    const updatedMemberships = [...existingGroups].filter((m) => {
                        const gId = m.contactGroupMembership?.contactGroupResourceName;
                        if (!gId)
                            return false;
                        if (vvManagedGroupIds.has(gId)) {
                            return desejadosGroupIds.has(gId);
                        }
                        return true; // Preserva etiquetas de outros sistemas
                    });
                    desejadosGroupIds.forEach(gId => {
                        const jaTem = updatedMemberships.some((m) => m.contactGroupMembership?.contactGroupResourceName === gId);
                        if (!jaTem) {
                            updatedMemberships.push({
                                contactGroupMembership: { contactGroupResourceName: gId }
                            });
                        }
                    });
                    const mergedData = {
                        names: [updatedName],
                        emailAddresses: updatedEmails,
                        phoneNumbers: updatedPhones,
                        biographies: updatedBio,
                        memberships: updatedMemberships,
                        urls: updatedUrls
                    };
                    if (updatedAddrs) {
                        mergedData.addresses = updatedAddrs;
                    }
                    else if (matchingGoogle.raw.addresses) {
                        mergedData.addresses = matchingGoogle.raw.addresses;
                    }
                    if (updatedBdays) {
                        mergedData.birthdays = updatedBdays;
                    }
                    else if (matchingGoogle.raw.birthdays) {
                        mergedData.birthdays = matchingGoogle.raw.birthdays;
                    }
                    // Se por algum motivo o payload ficou sem emails/telefones, mas o Google tinha, preserva
                    if (mergedData.emailAddresses.length === 0 && matchingGoogle.raw.emailAddresses) {
                        mergedData.emailAddresses = matchingGoogle.raw.emailAddresses;
                    }
                    if (mergedData.phoneNumbers.length === 0 && matchingGoogle.raw.phoneNumbers) {
                        mergedData.phoneNumbers = matchingGoogle.raw.phoneNumbers;
                    }
                    if (mergedData.urls.length === 0 && matchingGoogle.raw.urls) {
                        mergedData.urls = matchingGoogle.raw.urls;
                    }
                    const existingNickname = matchingGoogle.raw?.nicknames?.[0];
                    const updatedNicknames = dbApelido ? [{
                            ...(existingNickname?.metadata ? { metadata: existingNickname.metadata } : {}),
                            value: dbApelido,
                            type: 'DEFAULT'
                        }] : [];
                    mergedData.nicknames = updatedNicknames;
                    mergedData.relations = relationsPayload;
                    if (pessoa.tipo_pessoa === 'pj') {
                        mergedData.organizations = [{
                                name: pessoa.apelido || pessoa.nome,
                                title: 'Pessoa Jurídica',
                                type: 'work'
                            }];
                    }
                    else if (pessoa.empresa || pessoa.funcao || pessoa.profissao || pessoa.departamento) {
                        mergedData.organizations = [{
                                name: pessoa.empresa || undefined,
                                title: pessoa.funcao || pessoa.profissao || undefined,
                                department: pessoa.departamento || undefined,
                                type: 'work'
                            }];
                    }
                    else if (matchingGoogle.raw?.organizations) {
                        mergedData.organizations = matchingGoogle.raw.organizations;
                    }
                    // Evita duplicatas em toUpdateGoogle por causa de chaves duplicadas no React e no processamento em lote
                    if (!seenUpdateResourceNames.has(matchingGoogle.resourceName)) {
                        seenUpdateResourceNames.add(matchingGoogle.resourceName);
                        toUpdateGoogle.push({
                            existing: matchingGoogle,
                            pessoa,
                            desiredName: desejadoNome,
                            newFields: mergedData,
                            differences
                        });
                    }
                }
            }
            // 2. Fotos
            if (pessoa.avatar_path) {
                const matching = matchingGoogle || googleMap.get(normName);
                if (matching) {
                    const url = resolveAvatar(pessoa.avatar_path);
                    if (url && (!matching.has_photo || forcarFoto)) {
                        toUploadPhoto.push({
                            resourceName: matching.resourceName,
                            avatarUrl: url
                        });
                    }
                }
            }
        });
        // 3. Google -> Banco de Dados (Bidirecional)
        const boletzaoGroupId = googleGroups["👽 bolETzão"] || googleGroupsLower["👽 boletzão"] || googleGroupsLower["👽 boletzao"];
        googleContacts.forEach(gContact => {
            // 1. Tenta achar por appIdKey
            let pessoaDb = null;
            for (const ud of gContact.userDefined || []) {
                if ((ud.key === appIdKey || ud.key === 'VV_ID' || ud.key === 'PC_ID') && ud.value) {
                    pessoaDb = pessoasById.get(ud.value) || null;
                    if (pessoaDb)
                        break;
                }
            }
            // 2. Tenta achar por nome normalizado
            if (!pessoaDb) {
                pessoaDb = dbMap.get(gContact.norm_name);
            }
            // 3. Tenta achar por telefone
            if (!pessoaDb) {
                for (const p of gContact.phones || []) {
                    const normP = normalizarTelefoneParaVV(p);
                    if (normP && dbMapByPhone.has(normP)) {
                        pessoaDb = dbMapByPhone.get(normP);
                        break;
                    }
                }
            }
            const existeNoDb = Boolean(pessoaDb);
            if (!existeNoDb) {
                toImportVV.push(gContact);
                // Blindagem: Para excluir órfãos do Google, só exclui se pertencer ao grupo V&V E NÃO pertencer ao bolETzão!
                const pertenceAoGrupoVV = appGroupId && gContact.group_ids.includes(appGroupId);
                const pertenceAoBoletzao = boletzaoGroupId && gContact.group_ids.includes(boletzaoGroupId);
                if (removerOrfaosGoogle && pertenceAoGrupoVV && !pertenceAoBoletzao) {
                    toDeleteGoogle.push(gContact);
                }
            }
        });
        // 4. Google -> V&V (Importação de Fotos)
        const toImportPhotos = [];
        pessoasDb.forEach(pessoa => {
            const normName = normalizarNome(pessoa.nome);
            let matchingGoogle = googleMapByVVId.get(pessoa.id) || googleMap.get(normName);
            if (!matchingGoogle) {
                const dbContatosRaw = pessoa.contatos || [];
                const fones = dbContatosRaw
                    .filter((c) => isPhoneType(c.tipo) && c.valor)
                    .map((c) => c.valor);
                if (pessoa.celular_principal)
                    fones.push(pessoa.celular_principal);
                for (const f of fones) {
                    const normPhone = normalizarTelefoneParaVV(f);
                    if (normPhone && googleMapByPhone.has(normPhone)) {
                        matchingGoogle = googleMapByPhone.get(normPhone);
                        break;
                    }
                }
            }
            if (matchingGoogle && matchingGoogle.has_photo && matchingGoogle.photo_url) {
                const hasAvatar = Boolean(pessoa.avatar_path && typeof pessoa.avatar_path === 'string' && pessoa.avatar_path.trim() !== '');
                toImportPhotos.push({
                    id: `google:${pessoa.id}`,
                    source: 'google',
                    pessoa,
                    googleContact: matchingGoogle,
                    photoUrl: matchingGoogle.photo_url,
                    hasCurrentAvatar: hasAvatar,
                    currentAvatarUrl: hasAvatar ? resolveAvatar(pessoa.avatar_path) : null
                });
            }
        });
        // 5. Rede Familiar & Google Relations
        const familyRelations = [];
        const relsProcessados = new Set();
        pessoasDb.forEach(p => {
            const ehBase = Boolean(p.is_base || p.eh_pessoa_base);
            if ((ehBase && !sincronizarPessoasBase) || p.sincronizar_google === false)
                return;
            (p.relacionamentos || []).forEach((rel) => {
                const relId = rel.relacionado_id || rel.related_customer_id;
                const relTipo = rel.tipo || rel.relationship_type;
                const parente = pessoasById.get(relId);
                const parenteNome = obterNomeGoogleParaParente(relId, parente || rel.relacionado || rel.related_customer);
                const chave = `${p.id}-${relId}-${relTipo}`;
                if (!relsProcessados.has(chave) && parenteNome) {
                    relsProcessados.add(chave);
                    const gContact = googleMap.get(normalizarNome(p.nome));
                    const hasRelationInGoogle = (gContact?.relations || []).some((gr) => normalizarNome(gr.person) === normalizarNome(parenteNome));
                    familyRelations.push({
                        pessoa: p,
                        googleContact: gContact,
                        relationType: relTipo,
                        relatedPessoaNome: parenteNome,
                        relatedPessoaId: relId,
                        status: hasRelationInGoogle ? 'sincronizado' : 'pendente_no_google'
                    });
                }
            });
        });
        // Detectar relações que o Google tem mas o app não tem
        googleContacts.forEach(gContact => {
            const p = dbMap.get(gContact.norm_name);
            if (p && gContact.relations && gContact.relations.length > 0) {
                gContact.relations.forEach((gr) => {
                    const parenteDb = dbMap.get(normalizarNome(gr.person));
                    const jaTemRelNoApp = (p.relacionamentos || []).some((r) => (r.relacionado_id === parenteDb?.id || r.related_customer_id === parenteDb?.id));
                    if (parenteDb && !jaTemRelNoApp) {
                        const relTypeInfo = mapearGoogleRelationParaTipoVinculo(gr.type, gr.formattedType);
                        familyRelations.push({
                            pessoa: p,
                            googleContact: gContact,
                            relationType: relTypeInfo.relationship_type,
                            relatedPessoaNome: parenteDb.nome,
                            relatedPessoaId: parenteDb.id,
                            status: 'pendente_no_vv'
                        });
                    }
                });
            }
        });
        return { toCreateGoogle, toUpdateGoogle, toImportVV, toDeleteGoogle, toUploadPhoto, toImportPhotos, familyRelations };
    }, [pessoasDb, googleContacts, lookupMaps, appGroupId, googleGroups, usarIconesStatus, aplicarEmojis, forcarFoto, removerOrfaosGoogle, tagEmojis, sincronizarSemTelefone, sincronizarPessoasBase, obterNomeGrupoTag, incluirIconeNasTagsGoogle]);
    const toggleExpandCard = (resourceName) => {
        setExpandedCardIds(prev => {
            const copy = new Set(prev);
            if (copy.has(resourceName))
                copy.delete(resourceName);
            else
                copy.add(resourceName);
            return copy;
        });
    };
    const expandAllDiffs = () => {
        setExpandedCardIds(new Set(diff.toUpdateGoogle.map(c => c.existing.resourceName)));
    };
    const collapseAllDiffs = () => {
        setExpandedCardIds(new Set());
    };
    // Filtra em memória os contatos do Google a serem exibidos para importação baseando-se no toggle "apenasRotuladosVV"
    const contatosImportExibidos = useMemo(() => {
        return diff.toImportVV.filter(c => {
            if (apenasRotuladosVV) {
                return appGroupId && c.group_ids.includes(appGroupId);
            }
            return true;
        });
    }, [diff.toImportVV, apenasRotuladosVV, appGroupId]);
    // Inicializa seleções padrão apenas quando o conjunto de chaves realmente mudar
    useEffect(() => {
        setSelecionadosCreate(prev => {
            if (diff.toCreateGoogle.length === 0)
                return prev.size === 0 ? prev : new Set();
            if (prev.size === diff.toCreateGoogle.length) {
                let allMatch = true;
                for (let i = 0; i < diff.toCreateGoogle.length; i++) {
                    if (!prev.has(i)) {
                        allMatch = false;
                        break;
                    }
                }
                if (allMatch)
                    return prev;
            }
            return new Set(diff.toCreateGoogle.map((_, idx) => idx));
        });
    }, [diff.toCreateGoogle]);
    useEffect(() => {
        setSelecionadosUpdate(prev => {
            if (diff.toUpdateGoogle.length === 0)
                return prev.size === 0 ? prev : new Set();
            if (prev.size === diff.toUpdateGoogle.length) {
                let allMatch = true;
                for (const c of diff.toUpdateGoogle) {
                    if (!prev.has(c.existing.resourceName)) {
                        allMatch = false;
                        break;
                    }
                }
                if (allMatch)
                    return prev;
            }
            return new Set(diff.toUpdateGoogle.map(c => c.existing.resourceName));
        });
    }, [diff.toUpdateGoogle]);
    useEffect(() => {
        setSelecionadosImport(prev => {
            if (contatosImportExibidos.length === 0)
                return prev.size === 0 ? prev : new Set();
            if (prev.size === contatosImportExibidos.length) {
                let allMatch = true;
                for (const c of contatosImportExibidos) {
                    if (!prev.has(c.resourceName)) {
                        allMatch = false;
                        break;
                    }
                }
                if (allMatch)
                    return prev;
            }
            return new Set(contatosImportExibidos.map(c => c.resourceName));
        });
    }, [contatosImportExibidos]);
    const toggleSelectCreate = (index) => {
        setSelecionadosCreate(prev => {
            const copy = new Set(prev);
            if (copy.has(index))
                copy.delete(index);
            else
                copy.add(index);
            return copy;
        });
    };
    const toggleSelectUpdate = (resourceName) => {
        setSelecionadosUpdate(prev => {
            const copy = new Set(prev);
            if (copy.has(resourceName))
                copy.delete(resourceName);
            else
                copy.add(resourceName);
            return copy;
        });
    };
    const toggleSelectImport = (resourceName) => {
        setSelecionadosImport(prev => {
            const copy = new Set(prev);
            if (copy.has(resourceName))
                copy.delete(resourceName);
            else
                copy.add(resourceName);
            return copy;
        });
    };
    // Lógica de iniciar e gerenciar a edição do formulário de importação usando PessoaFormDrawer
    const handleStartEditImport = (c) => {
        const payload = mapGoogleToPessoaPayload(c);
        // Mapear tags do Google Groups se existirem
        if (c.group_ids && c.group_ids.length > 0 && todasTags.length > 0) {
            const googleGroupsLower = Object.keys(googleGroups).reduce((acc, k) => {
                acc[googleGroups[k]] = k.toLowerCase().trim();
                return acc;
            }, {});
            const tagIds = [];
            c.group_ids.forEach((gId) => {
                const gNameLower = googleGroupsLower[gId];
                if (gNameLower) {
                    const matchTag = todasTags.find(t => {
                        const nomePuro = String(t.nome || t.name || '').toLowerCase().trim();
                        const nomeComIcone = obterNomeGrupoTag(t).toLowerCase().trim();
                        return nomeComIcone === gNameLower || nomePuro === gNameLower;
                    });
                    if (matchTag && !tagIds.includes(matchTag.id)) {
                        tagIds.push(matchTag.id);
                    }
                }
            });
            if (tagIds.length > 0) {
                payload.tags = tagIds;
            }
        }
        setPessoaFormInitialData(payload);
        setIsPessoaFormOpen(true);
    };
    const handlePessoaFormSuccess = () => {
        setIsPessoaFormOpen(false);
        setPessoaFormInitialData(null);
        if (accessToken)
            carregarDados(accessToken);
        onSuccess();
    };
    const handleDeletarContatoGoogleUnico = (resourceName, name) => {
        setContatoParaExcluirGoogle({ resourceName, name });
    };
    const executarDelecaoContatoGoogle = async (resourceName, name) => {
        if (!accessToken)
            return;
        const toastId = toast.loading(`Excluindo ${name} do Google...`);
        try {
            await googleContactsService.deletarContatosEmLote(accessToken, [resourceName]);
            toast.success(`Contato "${name}" excluído do Google com sucesso!`, { id: toastId });
            setGoogleContacts(prev => prev.filter(c => c.resourceName !== resourceName));
        }
        catch (err) {
            console.error(err);
            toast.error(`Falha ao excluir contato: ${err.message}`, { id: toastId });
        }
    };
    const executarDelecaoContatosGoogleEmLote = async () => {
        if (!accessToken || selecionadosImport.size === 0)
            return;
        const rnames = Array.from(selecionadosImport);
        const toastId = toast.loading(`Excluindo ${rnames.length} contatos selecionados do Google...`);
        setIsDeletingBulk(true);
        try {
            await googleContactsService.deletarContatosEmLote(accessToken, rnames);
            toast.success(`${rnames.length} contatos excluídos do Google com sucesso!`, { id: toastId });
            // Atualiza lista local
            setGoogleContacts(prev => prev.filter(c => !selecionadosImport.has(c.resourceName)));
            // Limpa os selecionados
            setSelecionadosImport(new Set());
        }
        catch (err) {
            console.error(err);
            toast.error(`Falha ao excluir contatos em lote: ${err.message}`, { id: toastId });
        }
        finally {
            setIsDeletingBulk(false);
        }
    };
    const construirPayloadContact = (pessoa, desejadoNome, activeGroupsMap, freshGooglePerson) => {
        const dbContatosRaw = pessoa.contatos || [];
        const telefonesPrincipais = dbContatosRaw.filter((c) => isPhoneType(c.tipo) && c.valor);
        const emailsPrincipais = dbContatosRaw.filter((c) => isEmailType(c.tipo) && c.valor);
        if (telefonesPrincipais.length === 0 && (pessoa.celular_principal || pessoa.telefone)) {
            telefonesPrincipais.push({
                tipo: 'celular',
                titulo: 'Celular',
                valor: pessoa.celular_principal || pessoa.telefone,
                eh_principal: true
            });
        }
        if (emailsPrincipais.length === 0 && (pessoa.email_principal || pessoa.email)) {
            emailsPrincipais.push({
                tipo: 'email',
                titulo: 'Principal',
                valor: pessoa.email_principal || pessoa.email,
                eh_principal: true
            });
        }
        // Rede Familiar (relations)
        const relationsPayload = [];
        const seenParente = new Set();
        (pessoa.relacionamentos || []).forEach((rel) => {
            const relId = rel.relacionado_id || rel.related_customer_id;
            const relTipo = rel.tipo || rel.relationship_type;
            const parente = pessoasDb.find(x => x.id === relId);
            const nomeParente = obterNomeGoogleParaParente(relId, parente || rel.relacionado || rel.related_customer);
            if (nomeParente && !seenParente.has(nomeParente.toLowerCase())) {
                seenParente.add(nomeParente.toLowerCase());
                relationsPayload.push(mapearVinculoParaGoogleRelation(relTipo, nomeParente, rel.notes));
            }
        });
        const notes = gerarNotasParaGoogle(pessoa, relationsPayload);
        let street = "", city = "", region = "", postcode = "", extendedAddr = "";
        if (pessoa.endereco) {
            const end = pessoa.endereco;
            const log = end.logradouro || {};
            const rua = log.rua || end.rua || "";
            const num = end.numero ? `, ${end.numero}` : "";
            const comp = end.complemento ? ` (${end.complemento})` : "";
            street = `${rua}${num}${comp}`;
            extendedAddr = log.bairro || end.bairro || "";
            city = log.cidade?.nome || end.cidade?.nome || end.cidade_nome || "";
            region = log.cidade?.estado?.uf || end.cidade?.estado?.uf || end.estado_uf || "";
            postcode = end.cep || "";
        }
        const instagrams = dbContatosRaw.filter((c) => c.tipo === 'instagram' && c.valor);
        const urlsPayload = [];
        instagrams.forEach((c) => {
            const username = c.valor.replace('@', '').trim();
            if (username) {
                urlsPayload.push({
                    value: `https://instagram.com/${username}`,
                    type: 'profile'
                });
            }
        });
        const sites = dbContatosRaw.filter((c) => (c.tipo === 'site' || c.tipo === 'website') && c.valor);
        sites.forEach((c) => {
            let val = c.valor.trim();
            if (val) {
                if (!val.startsWith('http://') && !val.startsWith('https://')) {
                    val = `https://${val}`;
                }
                urlsPayload.push({
                    value: val,
                    type: 'homePage'
                });
            }
        });
        const activeGroupsMapLower = Object.keys(activeGroupsMap).reduce((acc, key) => {
            acc[key.toLowerCase().trim()] = activeGroupsMap[key];
            return acc;
        }, {});
        const vvManagedGroupIds = new Set();
        if (appGroupId)
            vvManagedGroupIds.add(appGroupId);
        todasTags.forEach((t) => {
            const desiredName = obterNomeGrupoTag(t);
            if (!desiredName)
                return;
            const groupResourceName = activeGroupsMapLower[desiredName.toLowerCase().trim()];
            if (groupResourceName)
                vvManagedGroupIds.add(groupResourceName);
            if (incluirIconeNasTagsGoogle) {
                const plainName = String(t.nome || t.name || '').toLowerCase().trim();
                if (plainName && activeGroupsMapLower[plainName]) {
                    vvManagedGroupIds.add(activeGroupsMapLower[plainName]);
                }
            }
        });
        const desejadosGroupIds = new Set();
        if (appGroupId)
            desejadosGroupIds.add(appGroupId);
        const tags = pessoa.tags || [];
        tags.forEach((t) => {
            const desiredName = obterNomeGrupoTag(t);
            if (!desiredName)
                return;
            const groupResourceName = activeGroupsMapLower[desiredName.toLowerCase().trim()];
            if (groupResourceName) {
                desejadosGroupIds.add(groupResourceName);
                vvManagedGroupIds.add(groupResourceName);
            }
        });
        const existingName = freshGooglePerson?.names?.[0];
        const existingBio = freshGooglePerson?.biographies?.[0];
        const existingBday = freshGooglePerson?.birthdays?.[0];
        const existingAddr = freshGooglePerson?.addresses?.[0];
        const updatedName = {
            ...(existingName?.metadata ? { metadata: existingName.metadata } : {}),
            givenName: desejadoNome,
            displayName: desejadoNome
        };
        const updatedEmails = emailsPrincipais.map((c, idx) => {
            const existingEmail = freshGooglePerson?.emailAddresses?.[idx];
            return {
                ...(existingEmail?.metadata ? { metadata: existingEmail.metadata } : {}),
                value: c.valor,
                type: obterGoogleContactType(c.titulo || c.rotulo || c.tipo, 'home')
            };
        });
        const updatedPhones = telefonesPrincipais.map((c, idx) => {
            const existingPhone = freshGooglePerson?.phoneNumbers?.[idx];
            return {
                ...(existingPhone?.metadata ? { metadata: existingPhone.metadata } : {}),
                value: normalizarTelefoneParaGoogle(c.valor),
                type: obterGoogleContactType(c.titulo || c.rotulo || c.tipo, 'mobile')
            };
        });
        const updatedBio = notes ? [{
                ...(existingBio?.metadata ? { metadata: existingBio.metadata } : {}),
                value: notes,
                contentType: 'TEXT_PLAIN'
            }] : [];
        const updatedUrls = urlsPayload.map((u, idx) => {
            const existingUrl = freshGooglePerson?.urls?.[idx];
            return {
                ...(existingUrl?.metadata ? { metadata: existingUrl.metadata } : {}),
                value: u.value,
                type: u.type
            };
        });
        let updatedBdays = undefined;
        if (pessoa.data_nascimento) {
            const [year, month, day] = pessoa.data_nascimento.split('-');
            if (year && month && day) {
                updatedBdays = [{
                        ...(existingBday?.metadata ? { metadata: existingBday.metadata } : {}),
                        date: {
                            year: parseInt(year),
                            month: parseInt(month),
                            day: parseInt(day)
                        }
                    }];
            }
        }
        let updatedAddrs = undefined;
        if (street || city || region || postcode) {
            updatedAddrs = [{
                    ...(existingAddr?.metadata ? { metadata: existingAddr.metadata } : {}),
                    type: 'home',
                    streetAddress: street,
                    extendedAddress: extendedAddr,
                    city,
                    region,
                    postalCode: postcode,
                    country: 'Brazil'
                }];
        }
        const existingGroups = freshGooglePerson?.memberships || [];
        const updatedMemberships = [...existingGroups].filter((m) => {
            const gId = m.contactGroupMembership?.contactGroupResourceName;
            if (!gId)
                return false;
            const isVvManagedLabel = vvManagedGroupIds.has(gId);
            if (isVvManagedLabel) {
                return desejadosGroupIds.has(gId);
            }
            return true; // Preserva etiquetas alheias
        });
        desejadosGroupIds.forEach(gId => {
            const jaTem = updatedMemberships.some((m) => m.contactGroupMembership?.contactGroupResourceName === gId);
            if (!jaTem) {
                updatedMemberships.push({
                    contactGroupMembership: { contactGroupResourceName: gId }
                });
            }
        });
        const mergedData = {
            names: [updatedName],
            emailAddresses: updatedEmails,
            phoneNumbers: updatedPhones,
            biographies: updatedBio,
            memberships: updatedMemberships,
            urls: updatedUrls
        };
        if (updatedAddrs) {
            mergedData.addresses = updatedAddrs;
        }
        else if (freshGooglePerson?.addresses) {
            mergedData.addresses = freshGooglePerson.addresses;
        }
        if (updatedBdays) {
            mergedData.birthdays = updatedBdays;
        }
        else if (freshGooglePerson?.birthdays) {
            mergedData.birthdays = freshGooglePerson.birthdays;
        }
        if (mergedData.emailAddresses.length === 0 && freshGooglePerson?.emailAddresses) {
            mergedData.emailAddresses = freshGooglePerson.emailAddresses;
        }
        if (mergedData.phoneNumbers.length === 0 && freshGooglePerson?.phoneNumbers) {
            mergedData.phoneNumbers = freshGooglePerson.phoneNumbers;
        }
        if (mergedData.urls.length === 0 && freshGooglePerson?.urls) {
            mergedData.urls = freshGooglePerson.urls;
        }
        const existingNickname = freshGooglePerson?.nicknames?.[0];
        const dbApelido = (pessoa.apelido || '').trim();
        const updatedNicknames = dbApelido ? [{
                ...(existingNickname?.metadata ? { metadata: existingNickname.metadata } : {}),
                value: dbApelido,
                type: 'DEFAULT'
            }] : [];
        mergedData.nicknames = updatedNicknames;
        // 1. Dados Corporativos (organizations)
        if (pessoa.tipo_pessoa === 'pj') {
            mergedData.organizations = [{
                    name: pessoa.apelido || pessoa.nome,
                    title: 'Pessoa Jurídica',
                    type: 'work'
                }];
        }
        else if (pessoa.empresa || pessoa.funcao || pessoa.profissao || pessoa.departamento) {
            mergedData.organizations = [{
                    name: pessoa.empresa || undefined,
                    title: pessoa.funcao || pessoa.profissao || undefined,
                    department: pessoa.departamento || undefined,
                    type: 'work'
                }];
        }
        else if (freshGooglePerson?.organizations) {
            mergedData.organizations = freshGooglePerson.organizations;
        }
        // 2. Metadados Corporativos Imutáveis (userDefined)
        const userDefinedList = [];
        if (pessoa.id) {
            userDefinedList.push({ key: appIdKey, value: String(pessoa.id) });
        }
        if (pessoa.cpf) {
            const docKey = pessoa.tipo_pessoa === 'pj' ? 'CNPJ' : 'CPF';
            userDefinedList.push({ key: docKey, value: String(pessoa.cpf) });
        }
        if (userDefinedList.length > 0) {
            mergedData.userDefined = userDefinedList;
        }
        // 3. Rede Familiar (relations)
        if (relationsPayload.length > 0) {
            mergedData.relations = relationsPayload;
        }
        return mergedData;
    };
    // Candidatos e estatísticas de tripulantes com telefone válido para busca no WhatsApp
    const { totalComTelefone, totalSemFotoComTelefone, wppPesquisadosCount, candidatosWhatsApp, opcoesBuscaWpp, } = useMemo(() => {
        let comTelefone = 0;
        let semFotoComTelefone = 0;
        let pesquisados = 0;
        const candidatos = [];
        const opcoes = [];
        const tipoPeso = {
            whatsapp: 0,
            celular: 1,
            telefone: 2,
        };
        pessoasDb.forEach(p => {
            const jaPesquisado = Boolean(p.wpp_foto_pesquisada_em);
            if (jaPesquisado) {
                pesquisados++;
            }
            const fonesOrdenados = (p.contatos || [])
                .filter((c) => c.valor && isPhoneType(c.tipo))
                .sort((a, b) => {
                const pa = tipoPeso[String(a.tipo || '').toLowerCase()] ?? 3;
                const pb = tipoPeso[String(b.tipo || '').toLowerCase()] ?? 3;
                if (pa !== pb)
                    return pa - pb;
                if (Boolean(a.eh_principal) !== Boolean(b.eh_principal))
                    return a.eh_principal ? -1 : 1;
                return 0;
            });
            const phonesUnicos = Array.from(new Set(fonesOrdenados
                .map((c) => normalizarTelefoneParaVV(c.valor) || String(c.valor).replace(/\D/g, ''))
                .filter((digits) => digits.length >= 10)));
            if (phonesUnicos.length > 0) {
                comTelefone++;
                const avatarPath = p.avatar_path || p.caminho_avatar;
                const temFoto = Boolean(avatarPath && String(avatarPath).trim() !== '');
                if (!temFoto) {
                    semFotoComTelefone++;
                }
                opcoes.push({
                    pessoaId: String(p.id),
                    nome: p.nome || p.full_name || 'Sem nome',
                    apelido: p.apelido || p.nickname || null,
                    cpf: p.cpf || p.cpf_cnpj || null,
                    phones: phonesUnicos,
                    hasCurrentAvatar: temFoto,
                    jaPesquisado,
                });
                if (apenasSemFotoNoWpp && temFoto)
                    return;
                if (pularJaPesquisados && jaPesquisado)
                    return;
                candidatos.push({
                    pessoaId: String(p.id),
                    nome: p.nome || p.full_name || 'Sem nome',
                    phones: phonesUnicos,
                });
            }
        });
        return {
            totalComTelefone: comTelefone,
            totalSemFotoComTelefone: semFotoComTelefone,
            wppPesquisadosCount: pesquisados,
            candidatosWhatsApp: candidatos,
            opcoesBuscaWpp: opcoes,
        };
    }, [pessoasDb, apenasSemFotoNoWpp, pularJaPesquisados]);
    // Lista base de fotos disponíveis para importação (Google + WhatsApp)
    const baseImportPhotos = useMemo(() => {
        const pessoasById = new Map();
        pessoasDb.forEach(p => pessoasById.set(String(p.id), p));
        const wppItems = [];
        wppMatches.forEach(match => {
            const pessoa = pessoasById.get(String(match.pessoaId));
            if (!pessoa)
                return;
            const avatarPath = pessoa.avatar_path || pessoa.caminho_avatar;
            const hasAvatar = Boolean(avatarPath && String(avatarPath).trim() !== '');
            wppItems.push({
                id: `whatsapp:${pessoa.id}`,
                source: 'whatsapp',
                pessoa,
                sourcePhone: match.phone,
                photoUrl: match.proxyPhotoUrl,
                hasCurrentAvatar: hasAvatar,
                currentAvatarUrl: hasAvatar ? resolveAvatar(avatarPath) : null,
            });
        });
        return [...diff.toImportPhotos, ...wppItems];
    }, [diff.toImportPhotos, wppMatches, pessoasDb]);
    // Compara sob demanda o hash visual das fotos selecionadas ou da página atual
    const handleCompararHashes = useCallback(async (itensParaComparar) => {
        const pendentes = itensParaComparar.filter(item => {
            if (!item.hasCurrentAvatar || !item.currentAvatarUrl)
                return false;
            const cacheKey = `${item.id}|${item.currentAvatarUrl}|${item.photoUrl}`;
            return !photoHashCacheRef.current.has(cacheKey);
        });
        if (pendentes.length === 0)
            return;
        setComparingIds(prev => {
            const next = new Set(prev);
            pendentes.forEach(p => next.add(p.id));
            return next;
        });
        setIsComparingBatch(true);
        try {
            const fila = [...pendentes];
            const CONCURRENCY = 3;
            const worker = async () => {
                while (fila.length > 0) {
                    const item = fila.shift();
                    if (!item || !item.currentAvatarUrl)
                        continue;
                    const cacheKey = `${item.id}|${item.currentAvatarUrl}|${item.photoUrl}`;
                    if (photoHashCacheRef.current.has(cacheKey)) {
                        setComparingIds(prev => {
                            const next = new Set(prev);
                            next.delete(item.id);
                            return next;
                        });
                        continue;
                    }
                    try {
                        const [hashAtual, hashNova] = await Promise.all([
                            calcularDHashPorUrl(item.currentAvatarUrl),
                            calcularDHashPorUrl(item.photoUrl, () => item.source === 'whatsapp'
                                ? baixarFotoWhatsAppBlob(item.photoUrl, wppBridgeUrl)
                                : baixarFotoGoogleBlob(item.photoUrl, accessToken || '')),
                        ]);
                        const comp = compararDHashes(hashAtual, hashNova);
                        photoHashCacheRef.current.set(cacheKey, comp);
                        setPhotoHashMap(prev => ({ ...prev, [cacheKey]: comp }));
                    }
                    catch (err) {
                        console.warn('[Comparar dHash] Falha ao processar item:', item.pessoa?.nome, err);
                    }
                    finally {
                        setComparingIds(prev => {
                            const next = new Set(prev);
                            next.delete(item.id);
                            return next;
                        });
                    }
                }
            };
            await Promise.all(Array.from({ length: Math.min(CONCURRENCY, fila.length) }, () => worker()));
        }
        finally {
            setIsComparingBatch(false);
        }
    }, [wppBridgeUrl, accessToken]);
    // Lista enriquecida com o resultado do diff de hash visual
    const allImportPhotos = useMemo(() => {
        return baseImportPhotos.map(item => {
            if (!item.hasCurrentAvatar || !item.currentAvatarUrl) {
                return { ...item, diffStatus: 'new' };
            }
            const cacheKey = `${item.id}|${item.currentAvatarUrl}|${item.photoUrl}`;
            const comp = photoHashMap[cacheKey] || photoHashCacheRef.current.get(cacheKey);
            if (comp) {
                return {
                    ...item,
                    diffStatus: comp.status,
                    diffSimilarity: comp.similarity,
                };
            }
            if (comparingIds.has(item.id)) {
                return { ...item, diffStatus: 'checking' };
            }
            return {
                ...item,
                diffStatus: 'not_checked',
            };
        });
    }, [baseImportPhotos, photoHashMap, comparingIds]);
    const handleChangeWppBatchSize = (size) => {
        setWppBatchSize(size);
        salvarPreferenciasWpp({ batchSize: size, ritmo: wppRitmo, profile: wppProfile });
    };
    const handleChangeWppRitmo = (ritmo) => {
        setWppRitmo(ritmo);
        salvarPreferenciasWpp({ batchSize: wppBatchSize, ritmo, profile: wppProfile });
    };
    const handleChangeWppProfile = async (rawProfile) => {
        const novoPerfil = normalizarPerfilWpp(rawProfile);
        setWppProfile(novoPerfil);
        salvarPreferenciasWpp({ batchSize: wppBatchSize, ritmo: wppRitmo, profile: novoPerfil });
        setIsCheckingWppStatus(true);
        try {
            const status = await obterStatusBridgeWhatsApp(wppBridgeUrl, novoPerfil);
            setWppStatus(status);
        }
        finally {
            setIsCheckingWppStatus(false);
        }
    };
    const handleRefreshWppStatus = async (manual = false) => {
        setIsCheckingWppStatus(true);
        const start = Date.now();
        try {
            const status = await obterStatusBridgeWhatsApp(wppBridgeUrl, wppProfile);
            if (manual) {
                const elapsed = Date.now() - start;
                if (elapsed < 350) {
                    await new Promise(r => setTimeout(r, 350 - elapsed));
                }
            }
            setWppStatus(status);
            if (manual) {
                if (status.online) {
                    toast.success(status.status === 'connected'
                        ? `Ponte conectada (${status.profile})!`
                        : `Ponte detectada em ${wppBridgeUrl}! Agora clique em Conectar Conta.`);
                }
                else {
                    toast.error(`Ponte local não detectada em ${wppBridgeUrl}. Inicie pelo atalho "Iniciar Ponte WhatsApp".`);
                }
            }
        }
        finally {
            setIsCheckingWppStatus(false);
        }
    };
    const handleSaveWppBridgeUrl = async (url) => {
        const saved = salvarUrlBridgeWhatsApp(url);
        setWppBridgeUrl(saved);
        toast.success(`URL da ponte atualizada para ${saved}`);
        setIsCheckingWppStatus(true);
        try {
            const status = await obterStatusBridgeWhatsApp(saved, wppProfile);
            setWppStatus(status);
        }
        finally {
            setIsCheckingWppStatus(false);
        }
    };
    const handleConnectWpp = async () => {
        setIsConnectingWpp(true);
        try {
            const status = await conectarBridgeWhatsApp(wppBridgeUrl, wppProfile);
            setWppStatus(status);
        }
        catch (err) {
            toast.error(err?.message || 'Não foi possível conectar à ponte local do WhatsApp.');
        }
        finally {
            setIsConnectingWpp(false);
        }
    };
    const handleDisconnectWpp = async () => {
        try {
            await desconectarBridgeWhatsApp(wppBridgeUrl, wppProfile);
            setWppStatus(await obterStatusBridgeWhatsApp(wppBridgeUrl, wppProfile));
            toast.success(`Conta "${wppProfile}" pausada (sessão preservada no disco).`);
        }
        catch (err) {
            toast.error(err?.message || 'Erro ao desconectar WhatsApp.');
        }
    };
    const handleLogoutWpp = async () => {
        if (!window.confirm(`Deseja desvincular o número salvo na conta "${wppProfile}" para escanear outro QR Code?`))
            return;
        try {
            await logoutBridgeWhatsApp(wppBridgeUrl, wppProfile);
            setWppStatus(await obterStatusBridgeWhatsApp(wppBridgeUrl, wppProfile));
            toast.success(`Sessão da conta "${wppProfile}" removida.`);
        }
        catch (err) {
            toast.error(err?.message || 'Erro ao encerrar sessão do WhatsApp.');
        }
    };
    const handleShutdownWpp = async () => {
        setIsShuttingDownWpp(true);
        try {
            await desligarBridgeWhatsApp(wppBridgeUrl);
            setWppStatus({
                online: false,
                profile: wppProfile,
                status: 'offline',
                qrDataUrl: null,
                user: null,
                lastError: null,
                profiles: [],
            });
            toast.success('Ponte local do WhatsApp desligada com sucesso.');
        }
        catch (err) {
            toast.error(err?.message || 'Erro ao desligar a ponte local.');
        }
        finally {
            setIsShuttingDownWpp(false);
        }
    };
    const handleAutorizarNovaRodadaWpp = async () => {
        if (wppPesquisadosCount === 0 || isAutorizandoNovaRodada)
            return;
        if (!window.confirm(`Deseja autorizar uma nova rodada de busca no WhatsApp? Isso liberará os ${wppPesquisadosCount} tripulante(s) já pesquisado(s) para serem consultados novamente.`)) {
            return;
        }
        setIsAutorizandoNovaRodada(true);
        try {
            await autorizarNovaRodadaWhatsApp(supabase, tabelaPessoas);
            setPessoasDb(prev => prev.map(p => ({
                ...p,
                wpp_foto_pesquisada_em: null,
                wpp_foto_pesquisada_status: null,
            })));
            toast.success('Nova rodada autorizada! Os tripulantes foram liberados na fila.');
        }
        catch (err) {
            toast.error(err?.message || 'Erro ao autorizar nova rodada.');
        }
        finally {
            setIsAutorizandoNovaRodada(false);
        }
    };
    // Abrir modo WhatsApp sem precisar conectar no Google
    const handleAbrirModoWhatsApp = async () => {
        setModoApenasWhatsApp(true);
        setAbaAtiva('photos');
        handleRefreshWppStatus();
        if (pessoasDb.length > 0)
            return;
        setIsLoadingPessoasWpp(true);
        const toastId = toast.loading(`Carregando ${entityLabel.toLowerCase()}s para busca no WhatsApp...`);
        try {
            const [dbRes, relsRes] = await Promise.all([
                exportarDados(),
                (buscarRelacionamentos ? buscarRelacionamentos() : Promise.resolve({ data: [], error: null }))
            ]);
            if (dbRes.error)
                throw dbRes.error;
            const pessoasComRels = processarRelacionamentosMultilaterais(dbRes.data || [], relsRes.data || []);
            const pessoasCarregadas = await mesclarStatusWpp(pessoasComRels);
            setPessoasDb(pessoasCarregadas);
            toast.success(`${entityLabel}s carregados!`, { id: toastId });
        }
        catch (err) {
            console.error(`Erro ao carregar ${entityLabel.toLowerCase()}s para WhatsApp:`, err);
            toast.error(`Erro ao carregar ${entityLabel.toLowerCase()}s: ${err?.message || 'Falha desconhecida'}`, { id: toastId });
        }
        finally {
            setIsLoadingPessoasWpp(false);
        }
    };
    // Varredura moderada em lote ou direcionada (pills) no WhatsApp
    const handleBuscarWhatsApp = async (idsEspecificos) => {
        if (wppScanState.isScanning || isSyncing)
            return;
        if (wppStatus.status !== 'connected') {
            toast.error('Conecte o WhatsApp na ponte local antes de iniciar a busca.');
            return;
        }
        const ehBuscaDirecionada = Array.isArray(idsEspecificos) && idsEspecificos.length > 0;
        let alvos = [];
        if (ehBuscaDirecionada) {
            const idSet = new Set(idsEspecificos);
            alvos = opcoesBuscaWpp
                .filter(op => idSet.has(op.pessoaId))
                .map(op => ({
                pessoaId: op.pessoaId,
                nome: op.nome,
                phones: op.phones,
            }));
        }
        else {
            alvos = candidatosWhatsApp;
        }
        if (alvos.length === 0) {
            toast('Nenhum tripulante elegível encontrado para consulta.');
            return;
        }
        const maxRodada = ehBuscaDirecionada ? alvos.length : wppBatchSize;
        const totalPrevisto = Math.min(maxRodada, alvos.length);
        const delaysPorRitmo = {
            seguro: { min: 6000, max: 12000 },
            moderado: { min: 4000, max: 8000 },
            rapido: { min: 2000, max: 5000 },
        };
        const { min: delayMinMs, max: delayMaxMs } = delaysPorRitmo[wppRitmo];
        wppAbortRef.current?.abort();
        const controller = new AbortController();
        wppAbortRef.current = controller;
        setWppScanState((prev) => ({
            ...prev,
            isScanning: true,
            checked: 0,
            total: totalPrevisto,
            found: 0,
            waitingSeconds: undefined,
            stoppedByErrors: false,
        }));
        try {
            const result = await buscarFotosWhatsAppModerado(alvos, {
                baseUrl: wppBridgeUrl,
                profile: wppProfile,
                maxPorRodada: maxRodada,
                delayMinMs,
                delayMaxMs,
                signal: controller.signal,
                onProgress: (progress) => {
                    setWppScanState((prev) => ({
                        ...prev,
                        isScanning: true,
                        checked: progress.checked,
                        total: progress.total,
                        found: progress.found,
                        currentName: progress.currentName,
                        waitingSeconds: progress.waitingSeconds,
                    }));
                },
                onCandidateChecked: async (info) => {
                    if (info.status === 'error')
                        return;
                    try {
                        await marcarContatoPesquisadoWhatsApp(info.pessoaId, info.status, info.checkedAt, supabase, tabelaPessoas);
                    }
                    catch (persistErr) {
                        console.error(`Erro ao persistir status WhatsApp (${tabelaPessoas}#${info.pessoaId}):`, persistErr);
                    }
                    setPessoasDb(prev => prev.map(p => String(p.id) === info.pessoaId
                        ? {
                            ...p,
                            wpp_foto_pesquisada_em: info.checkedAt,
                            wpp_foto_pesquisada_status: info.status,
                        }
                        : p));
                },
            });
            setWppMatches(prev => {
                const merged = new Map();
                prev.forEach(m => merged.set(m.pessoaId, m));
                result.matches.forEach((m) => merged.set(m.pessoaId, m));
                return Array.from(merged.values());
            });
            setWppScanState({
                isScanning: false,
                checked: result.checkedCount,
                total: totalPrevisto,
                found: result.matches.length,
                waitingSeconds: undefined,
                lastScannedAt: Date.now(),
                lastScannedTotal: result.checkedCount,
                lastFoundCount: result.matches.length,
                stoppedByErrors: result.stoppedByErrors,
            });
            if (result.stoppedByErrors) {
                toast.error('Busca interrompida após 3 erros seguidos para proteger o número.');
            }
            else if (result.matches.length > 0) {
                toast.success(`${result.matches.length} foto(s) encontrada(s) no WhatsApp nesta rodada!`);
            }
            else {
                toast(`Nenhuma foto encontrada entre os ${result.checkedCount} tripulante(s) verificados.`);
            }
        }
        catch (err) {
            if (err?.name === 'AbortError') {
                setWppScanState((prev) => ({ ...prev, isScanning: false, waitingSeconds: undefined }));
                toast('Busca no WhatsApp interrompida.');
            }
            else {
                console.error('Erro na varredura do WhatsApp:', err);
                setWppScanState((prev) => ({ ...prev, isScanning: false, waitingSeconds: undefined }));
                toast.error(`Erro ao consultar o WhatsApp: ${err?.message || 'Falha desconhecida'}`);
            }
        }
        finally {
            if (wppAbortRef.current === controller) {
                wppAbortRef.current = null;
            }
        }
    };
    const handleCancelarBuscaWhatsApp = () => {
        wppAbortRef.current?.abort();
    };
    const handleDescartarFoto = (item) => {
        if (item.source !== 'whatsapp')
            return;
        setWppMatches(prev => prev.filter(m => m.pessoaId !== String(item.pessoa.id)));
    };
    const baixarEComprimirFoto = async (item) => {
        const rawBlob = item.source === 'whatsapp'
            ? await baixarFotoWhatsAppBlob(item.photoUrl, wppBridgeUrl)
            : await baixarFotoGoogleBlob(item.photoUrl, accessToken || '');
        if (!rawBlob)
            return null;
        try {
            const tempFile = new File([rawBlob], 'avatar.jpg', { type: rawBlob.type || 'image/jpeg' });
            return await comprimirImagem(tempFile);
        }
        catch (compressErr) {
            console.warn('Falha ao comprimir imagem baixada, enviando blob original:', compressErr);
            return rawBlob;
        }
    };
    // Importar foto unitária (Google ou WhatsApp)
    const handleImportarFotoUnitaria = async (item) => {
        if (item.source === 'google' && !accessToken)
            return;
        setImportingPhotoId(item.id);
        const nomeContato = item.pessoa.nome || item.pessoa.full_name || 'Contato';
        const toastId = toast.loading(`Baixando foto de ${nomeContato}...`);
        try {
            const blob = await baixarEComprimirFoto(item);
            if (!blob) {
                throw new Error(item.source === 'whatsapp'
                    ? 'Não foi possível baixar a foto do WhatsApp pela ponte local.'
                    : 'Não foi possível processar a imagem do Google.');
            }
            const avatarAtual = item.pessoa.avatar_path || item.pessoa.caminho_avatar;
            const { path, error } = await handleAtualizarFoto(item.pessoa.id, blob, avatarAtual);
            if (error)
                throw error;
            // Atualiza estado local com o path real gerado no storage
            const updatedPath = path || avatarAtual;
            setPessoasDb(prev => prev.map(p => p.id === item.pessoa.id ? { ...p, avatar_path: updatedPath, caminho_avatar: updatedPath } : p));
            if (item.source === 'whatsapp') {
                setWppMatches(prev => prev.filter(m => m.pessoaId !== String(item.pessoa.id)));
            }
            const nomeContato = item.pessoa.nome || item.pessoa.full_name || 'Contato';
            toast.success(`Foto de ${nomeContato} atualizada com sucesso!`, { id: toastId });
            onSuccess();
        }
        catch (err) {
            console.error(err);
            toast.error(`Falha ao salvar foto: ${err.message}`, { id: toastId });
        }
        finally {
            setImportingPhotoId(null);
        }
    };
    // Importar fotos em lote (Google e/ou WhatsApp)
    const handleImportarFotosEmLote = async (itensParaImportar) => {
        if (itensParaImportar.length === 0)
            return;
        const fontes = new Set(itensParaImportar.map(i => (i.source === 'whatsapp' ? 'WhatsApp' : 'Google')));
        const fontesLabel = Array.from(fontes).join(' e ');
        const substituicoes = itensParaImportar.filter(i => i.hasCurrentAvatar).length;
        const rotuloEntidade = entityLabel.toLowerCase();
        const rotuloGrupo = groupName || 'V&V';
        const msgConfirm = substituicoes > 0
            ? `Deseja importar as fotos de ${itensParaImportar.length} ${rotuloEntidade}(s) (${fontesLabel})?\n\nAtenção: ${substituicoes} ${rotuloEntidade}(s) já possuem foto cadastrada no ${rotuloGrupo} e terão o avatar substituído.`
            : `Deseja importar as fotos de ${itensParaImportar.length} ${rotuloEntidade}(s) (${fontesLabel}) para o ${rotuloGrupo}?`;
        if (!window.confirm(msgConfirm))
            return;
        setIsSyncing(true);
        setSyncLogs([]);
        setAbaAtiva('logs');
        const total = itensParaImportar.length;
        setSyncProgress({ total, current: 0 });
        const logs = [];
        const addLog = (msg) => {
            logs.push(`[${new Date().toLocaleTimeString()}] ${msg}`);
            setSyncLogs([...logs]);
        };
        addLog(`Iniciando importação de ${total} fotos (${fontesLabel})...`);
        let sucessos = 0;
        let falhas = 0;
        const wppImportados = new Set();
        for (let i = 0; i < total; i++) {
            const item = itensParaImportar[i];
            const fonteNome = item.source === 'whatsapp' ? 'WhatsApp' : 'Google';
            const nomeContato = item.pessoa.nome || item.pessoa.full_name || 'Contato';
            addLog(`[${i + 1}/${total}] Processando foto (${fonteNome}) de "${nomeContato}"...`);
            try {
                if (item.source === 'google' && !accessToken) {
                    throw new Error('Sessão do Google não conectada para baixar foto do Google.');
                }
                const blob = await baixarEComprimirFoto(item);
                if (!blob)
                    throw new Error(`Falha no download da imagem (${fonteNome})`);
                const avatarAtual = item.pessoa.avatar_path || item.pessoa.caminho_avatar;
                const { path, error } = await handleAtualizarFoto(item.pessoa.id, blob, avatarAtual);
                if (error)
                    throw error;
                sucessos++;
                if (path) {
                    setPessoasDb(prev => prev.map(p => p.id === item.pessoa.id ? { ...p, avatar_path: path, caminho_avatar: path } : p));
                }
                if (item.source === 'whatsapp') {
                    wppImportados.add(String(item.pessoa.id));
                }
                addLog(`  ↳ ✅ Foto de "${nomeContato}" salva com sucesso.`);
            }
            catch (err) {
                falhas++;
                addLog(`  ↳ ❌ Falha na foto de "${item.pessoa.nome}": ${err.message}`);
            }
            setSyncProgress({ total, current: i + 1 });
            await new Promise(resolve => setTimeout(resolve, 150));
        }
        if (wppImportados.size > 0) {
            setWppMatches(prev => prev.filter(m => !wppImportados.has(m.pessoaId)));
        }
        addLog(`Finalizado! ${sucessos} fotos salvas, ${falhas} falhas.`);
        setIsSyncing(false);
        toast.success(`Importação de fotos concluída: ${sucessos} salvas.`);
        if (accessToken) {
            carregarDados(accessToken);
        }
        onSuccess();
    };
    // Exportar fotos do V&V para o Google People API
    const handleExportarFotosGoogle = async () => {
        if (!accessToken || diff.toUploadPhoto.length === 0)
            return;
        setIsSyncing(true);
        setSyncLogs([]);
        setAbaAtiva('logs');
        const total = diff.toUploadPhoto.length;
        setSyncProgress({ total, current: 0 });
        const logs = [];
        const addLog = (msg) => {
            logs.push(`[${new Date().toLocaleTimeString()}] ${msg}`);
            setSyncLogs([...logs]);
        };
        addLog(`Iniciando envio de ${total} fotos de perfil para o Google...`);
        let enviadas = 0;
        for (let i = 0; i < total; i++) {
            const item = diff.toUploadPhoto[i];
            addLog(`[${i + 1}/${total}] Enviando foto para ${item.resourceName}...`);
            const ok = await googleContactsService.atualizarFotoContato(accessToken, item.resourceName, item.avatarUrl, addLog);
            if (ok) {
                enviadas++;
                addLog(`  ↳ ✅ Foto enviada.`);
            }
            else {
                addLog(`  ↳ ❌ Erro ao enviar foto.`);
            }
            setSyncProgress({ total, current: i + 1 });
            await new Promise(resolve => setTimeout(resolve, 200));
        }
        addLog(`Finalizado! ${enviadas} fotos enviadas ao Google.`);
        setIsSyncing(false);
        toast.success(`Fotos sincronizadas com o Google: ${enviadas} enviadas.`);
        carregarDados(accessToken);
    };
    // Vincular familiar sugerido pelo Google no V&V
    const handleVincularFamiliarNoVV = async (relItem) => {
        if (!relItem.relatedPessoaId)
            return;
        const toastId = toast.loading(`Vinculando ${relItem.pessoa.nome} e ${relItem.relatedPessoaNome}...`);
        try {
            const { error } = await handleAdicionarRelacionamentoInterno(relItem.pessoa.id, relItem.relatedPessoaId, relItem.relationType);
            if (error)
                throw error;
            toast.success(`Vínculo familiar estabelecido com sucesso!`, { id: toastId });
            if (accessToken)
                carregarDados(accessToken);
            onSuccess();
        }
        catch (err) {
            console.error(err);
            toast.error(`Falha ao vincular: ${err.message}`, { id: toastId });
        }
    };
    // Enviar relacionamento pontual pendente para o Google Contatos
    const handleEnviarRelacaoAoGoogle = async (relItem) => {
        if (!accessToken)
            return;
        const toastId = toast.loading(`Enviando relação de ${relItem.pessoa.nome} para o Google...`);
        try {
            const pessoaId = relItem.pessoa.id;
            const gCont = relItem.googleContact || googleContacts.find(gc => (gc.userDefined || []).some((ud) => (ud.key === appIdKey || ud.key === 'VV_ID' || ud.key === 'PC_ID') && ud.value === pessoaId) ||
                gc.norm_name === normalizarNome(relItem.pessoa.nome));
            if (!gCont) {
                toast.error(`"${relItem.pessoa.nome}" ainda não foi enviado ao Google. Envie o perfil primeiro na aba "Novos no Google".`, { id: toastId });
                return;
            }
            const freshMap = await googleContactsService.obterEtagsAtuais(accessToken, [gCont.resourceName]);
            const freshData = freshMap[gCont.resourceName];
            const freshGooglePerson = freshData?.raw || gCont.raw;
            const freshEtag = freshData?.etag || gCont.etag;
            const desejadoNome = gerarNomeDesejado(relItem.pessoa);
            const newFields = construirPayloadContact(relItem.pessoa, desejadoNome, googleGroups, freshGooglePerson);
            await googleContactsService.atualizarContatosEmLote(accessToken, [{
                    resourceName: gCont.resourceName,
                    etag: freshEtag,
                    ...newFields
                }]);
            toast.success(`Relação sincronizada com sucesso no Google!`, { id: toastId });
            carregarDados(accessToken);
            onSuccess();
        }
        catch (err) {
            console.error(err);
            toast.error(`Falha ao sincronizar relação no Google: ${err.message || err}`, { id: toastId });
        }
    };
    // Enviar todas as relações pendentes em lote para o Google Contatos
    const handleEnviarTodasRelacoesAoGoogle = async () => {
        if (!accessToken)
            return;
        const pendentes = diff.familyRelations.filter(r => r.status === 'pendente_no_google');
        if (pendentes.length === 0) {
            toast.error('Nenhuma relação pendente no Google para sincronizar.');
            return;
        }
        setIsSyncing(true);
        setSyncLogs([]);
        setAbaAtiva('logs');
        setSyncProgress({ total: pendentes.length, current: 0 });
        const logs = [];
        const addLog = (msg) => {
            logs.push(`[${new Date().toLocaleTimeString()}] ${msg}`);
            setSyncLogs([...logs]);
        };
        addLog(`Iniciando envio de relações familiares pendentes para o Google...`);
        try {
            const pessoasMap = new Map();
            pendentes.forEach(p => {
                if (!pessoasMap.has(p.pessoa.id)) {
                    pessoasMap.set(p.pessoa.id, p.pessoa);
                }
            });
            const pessoasUnicas = Array.from(pessoasMap.values());
            const resourceNamesMap = new Map();
            for (const p of pessoasUnicas) {
                const gCont = googleContacts.find(gc => (gc.userDefined || []).some((ud) => (ud.key === appIdKey || ud.key === 'VV_ID' || ud.key === 'PC_ID') && ud.value === p.id) ||
                    gc.norm_name === normalizarNome(p.nome));
                if (gCont) {
                    resourceNamesMap.set(p.id, gCont.resourceName);
                }
                else {
                    addLog(`[AVISO] "${p.nome}" ainda não existe no Google Contatos. Envie o perfil primeiro.`);
                }
            }
            const resourceNamesToFetch = Array.from(resourceNamesMap.values());
            if (resourceNamesToFetch.length === 0) {
                addLog(`Nenhum contato correspondente no Google encontrado para atualizar.`);
                setIsSyncing(false);
                return;
            }
            addLog(`Obtendo ETags atualizados de ${resourceNamesToFetch.length} contatos...`);
            const freshMap = await googleContactsService.obterEtagsAtuais(accessToken, resourceNamesToFetch);
            const updatePayloads = [];
            for (const p of pessoasUnicas) {
                const resName = resourceNamesMap.get(p.id);
                if (!resName)
                    continue;
                const freshData = freshMap[resName];
                const freshEtag = freshData?.etag;
                if (!freshEtag)
                    continue;
                const desejadoNome = gerarNomeDesejado(p);
                const newFields = construirPayloadContact(p, desejadoNome, googleGroups, freshData.raw);
                updatePayloads.push({
                    resourceName: resName,
                    etag: freshEtag,
                    ...newFields
                });
            }
            addLog(`Atualizando ${updatePayloads.length} contatos no Google com a rede familiar...`);
            await googleContactsService.atualizarContatosEmLote(accessToken, updatePayloads, addLog);
            addLog(`Relações familiares sincronizadas no Google com sucesso!`);
            toast.success('Relações familiares sincronizadas no Google!');
            carregarDados(accessToken);
            onSuccess();
        }
        catch (err) {
            addLog(`[ERRO] Falha ao sincronizar relações no Google: ${err.message}`);
            toast.error(`Falha: ${err.message}`);
        }
        finally {
            setIsSyncing(false);
        }
    };
    const handleImportToVV = async () => {
        if (selecionadosImport.size === 0)
            return;
        setIsSyncing(true);
        setSyncLogs([]);
        setAbaAtiva('logs');
        setSyncProgress({ total: selecionadosImport.size, current: 0 });
        const logs = [];
        const addLog = (msg) => {
            logs.push(`[${new Date().toLocaleTimeString()}] ${msg}`);
            setSyncLogs([...logs]);
        };
        addLog(`Iniciando importação de ${selecionadosImport.size} contatos selecionados para a Nave...`);
        const contatosParaImportar = contatosImportExibidos.filter(c => selecionadosImport.has(c.resourceName));
        let importados = 0;
        let falhas = 0;
        for (const g of contatosParaImportar) {
            try {
                const payload = mapGoogleToPessoaPayload(g);
                // Aplica normalização final nos telefones do payload para garantir compatibilidade
                if (payload.contatos) {
                    payload.contatos = payload.contatos.map((c) => ({
                        ...c,
                        valor: c.tipo === 'telefone' ? normalizarTelefoneParaVV(c.valor) : c.valor
                    }));
                }
                const { error } = await handleSalvarPessoaCompletaInterno(payload);
                if (error)
                    throw error;
                importados++;
                addLog(`Importado com sucesso: ${payload.nome}`);
            }
            catch (err) {
                falhas++;
                addLog(`[ERRO] Falha ao importar ${g.name}: ${err.message || err}`);
            }
            setSyncProgress(prev => ({ ...prev, current: importados + falhas }));
        }
        addLog(`Processo concluído! Importados: ${importados} | Falhas: ${falhas}`);
        setIsSyncing(false);
        toast.success(`Importação concluída! ${importados} tripulantes adicionados.`);
        if (accessToken)
            carregarDados(accessToken);
        onSuccess();
    };
    const handleSyncToGoogle = async () => {
        if (!accessToken)
            return;
        setIsSyncing(true);
        setSyncLogs([]);
        setAbaAtiva('logs');
        const logs = [];
        let logFlushTimer = null;
        const flushLogs = () => {
            if (logFlushTimer) {
                clearTimeout(logFlushTimer);
                logFlushTimer = null;
            }
            setSyncLogs([...logs]);
        };
        const addLog = (msg) => {
            logs.push(`[${new Date().toLocaleTimeString()}] ${msg}`);
            if (!logFlushTimer) {
                logFlushTimer = setTimeout(() => {
                    logFlushTimer = null;
                    setSyncLogs([...logs]);
                }, 150);
            }
        };
        // Filtrar baseados nas seleções da interface
        const criarFiltrados = diff.toCreateGoogle.filter((_, idx) => selecionadosCreate.has(idx));
        const atualizarFiltrados = diff.toUpdateGoogle.filter(item => selecionadosUpdate.has(item.existing.resourceName));
        const deletarFiltrados = removerOrfaosGoogle ? diff.toDeleteGoogle : [];
        const totalOps = criarFiltrados.length + atualizarFiltrados.length + deletarFiltrados.length + diff.toUploadPhoto.length;
        setSyncProgress({ total: totalOps, current: 0 });
        addLog(`Iniciando Sincronização. Operações selecionadas: ${totalOps}`);
        let realizados = 0;
        // Garantir que todos os marcadores de etiquetas cadastrados existam no Google Contacts
        addLog(`Verificando integridade das etiquetas/marcadores do sistema...`);
        const tMap = { ...googleGroups };
        // Mapeamento de chaves em caixa baixa e sem espaços para busca case-insensitive
        const tMapKeysLower = Object.keys(tMap).reduce((acc, k) => {
            acc[k.toLowerCase().trim()] = tMap[k];
            return acc;
        }, {});
        let jaRecarregouGrupos409 = false;
        for (const tag of todasTags) {
            const cleanTagName = obterNomeGrupoTag(tag);
            if (!cleanTagName)
                continue;
            const lowerTagName = cleanTagName.toLowerCase().trim();
            let resourceName = tMapKeysLower[lowerTagName];
            if (!resourceName) {
                addLog(`Etiqueta "${cleanTagName}" ausente no Google. Criando marcador...`);
                try {
                    const resCreate = await fetch("https://people.googleapis.com/v1/contactGroups", {
                        method: "POST",
                        headers: {
                            Authorization: `Bearer ${accessToken}`,
                            "Content-Type": "application/json"
                        },
                        body: JSON.stringify({
                            contactGroup: { name: cleanTagName }
                        })
                    });
                    if (resCreate.ok) {
                        const dataCreate = await resCreate.json();
                        resourceName = dataCreate.resourceName;
                        tMap[cleanTagName] = resourceName;
                        tMapKeysLower[lowerTagName] = resourceName;
                        addLog(`Marcador "${cleanTagName}" criado com sucesso.`);
                    }
                    else {
                        const errText = await resCreate.text();
                        if (resCreate.status === 409) {
                            if (!jaRecarregouGrupos409) {
                                jaRecarregouGrupos409 = true;
                                const refreshedGroups = await listarTodosGruposGoogle(accessToken);
                                Object.entries(refreshedGroups).forEach(([k, v]) => {
                                    tMap[k] = v;
                                    tMapKeysLower[k.toLowerCase().trim()] = v;
                                });
                            }
                            const resolved = tMapKeysLower[lowerTagName];
                            if (resolved) {
                                tMap[cleanTagName] = resolved;
                                addLog(`[INFO] Marcador "${cleanTagName}" já existia no Google e foi reaproveitado.`);
                            }
                            else {
                                addLog(`[AVISO] O marcador "${cleanTagName}" já existe no Google (409), mas não foi retornado na listagem.`);
                            }
                        }
                        else {
                            addLog(`[AVISO] Não foi possível criar marcador "${cleanTagName}": ${resCreate.status} - ${errText}`);
                        }
                    }
                }
                catch (err) {
                    addLog(`[AVISO] Erro ao criar marcador "${cleanTagName}": ${err.message}`);
                }
            }
            else {
                if (!tMap[cleanTagName]) {
                    tMap[cleanTagName] = resourceName;
                }
            }
            // Pequeno delay de 150ms para evitar estouro de limite de requisições de escrita por segundo
            await new Promise(resolve => setTimeout(resolve, 150));
        }
        // 1. Excluir órfãos
        if (deletarFiltrados.length > 0) {
            addLog(`Excluindo ${deletarFiltrados.length} contatos órfãos no Google...`);
            try {
                const rnames = deletarFiltrados.map(c => c.resourceName);
                await googleContactsService.deletarContatosEmLote(accessToken, rnames);
                realizados += rnames.length;
                addLog(`Exclusão de órfãos concluída.`);
            }
            catch (err) {
                addLog(`[ERRO] Falha ao excluir órfãos: ${err.message}`);
            }
            setSyncProgress(prev => ({ ...prev, current: realizados }));
        }
        // 2. Criar Novos
        if (criarFiltrados.length > 0) {
            addLog(`Reconstruindo ${criarFiltrados.length} novos contatos com mapeamento fresco de etiquetas...`);
            const freshCriarFiltrados = criarFiltrados.map(c => {
                const name = c.names?.[0]?.givenName;
                const norm = normalizarNome(name);
                const pessoa = pessoasDb.find(p => normalizarNome(p.nome) === norm);
                if (pessoa) {
                    return construirPayloadContact(pessoa, name, tMap);
                }
                return c; // fallback
            });
            addLog(`Criando ${freshCriarFiltrados.length} novos contatos no Google...`);
            try {
                await googleContactsService.criarContatosEmLote(accessToken, freshCriarFiltrados);
                realizados += freshCriarFiltrados.length;
                addLog(`Novos contatos criados com sucesso.`);
            }
            catch (err) {
                addLog(`[ERRO] Falha ao criar contatos: ${err.message}`);
            }
            setSyncProgress(prev => ({ ...prev, current: realizados }));
        }
        // 3. Atualizar Existentes
        if (atualizarFiltrados.length > 0) {
            addLog(`Buscando versão mais recente de ${atualizarFiltrados.length} contatos no Google para obter ETags válidos...`);
            try {
                const resourceNamesToFetch = atualizarFiltrados.map(item => item.existing.resourceName);
                const freshContactsMap = await googleContactsService.obterEtagsAtuais(accessToken, resourceNamesToFetch);
                const updatePayloads = atualizarFiltrados.map(item => {
                    const freshData = freshContactsMap[item.existing.resourceName];
                    const freshGooglePerson = freshData?.raw || item.existing.raw;
                    const freshEtag = freshData?.etag || item.existing.etag;
                    const newFields = construirPayloadContact(item.pessoa, item.desiredName, tMap, freshGooglePerson);
                    return {
                        resourceName: item.existing.resourceName,
                        etag: freshEtag,
                        ...newFields
                    };
                });
                addLog(`Atualizando ${atualizarFiltrados.length} contatos divergentes no Google...`);
                await googleContactsService.atualizarContatosEmLote(accessToken, updatePayloads);
                realizados += atualizarFiltrados.length;
                addLog(`Atualizações em lote finalizadas.`);
            }
            catch (err) {
                addLog(`[ERRO] Falha ao atualizar lote de contatos no Google: ${err.message}`);
            }
            setSyncProgress(prev => ({ ...prev, current: realizados }));
        }
        // 4. Upload de Fotos
        if (diff.toUploadPhoto.length > 0) {
            addLog(`Enviando ${diff.toUploadPhoto.length} fotos de perfil para o Google...`);
            let fotosEnviadas = 0;
            for (const item of diff.toUploadPhoto) {
                const success = await googleContactsService.atualizarFotoContato(accessToken, item.resourceName, item.avatarUrl);
                if (success) {
                    fotosEnviadas++;
                }
                realizados++;
                setSyncProgress(prev => ({ ...prev, current: realizados }));
                await new Promise(resolve => setTimeout(resolve, 200));
            }
            addLog(`Fotos de perfil sincronizadas: ${fotosEnviadas} enviadas.`);
        }
        addLog("Processo de sincronização com o Google finalizado!");
        flushLogs();
        setIsSyncing(false);
        toast.success('Sincronização com o Google finalizada!');
        carregarDados(accessToken);
    };
    const handleCriarContatoIndividual = async (idx) => {
        if (!accessToken)
            return;
        const rawItem = diff.toCreateGoogle[idx];
        if (!rawItem)
            return;
        const { _pessoa, ...contactPayload } = rawItem;
        const nomeExibicao = rawItem.names?.[0]?.displayName || rawItem.names?.[0]?.givenName || "Tripulante";
        const toastId = toast.loading(`Criando "${nomeExibicao}" no Google Contacts...`);
        setSyncingIndividualIdx(idx);
        try {
            // 1. Garantir que as tags existam no Google Groups (sem disparar re-render intermediário)
            const tagsDoTripulante = _pessoa?.tags || [];
            const tMap = { ...googleGroups };
            const tMapKeysLower = Object.keys(tMap).reduce((acc, k) => {
                acc[k.toLowerCase().trim()] = tMap[k];
                return acc;
            }, {});
            let jaRecarregouGrupos409 = false;
            for (const t of tagsDoTripulante) {
                const cleanTagName = obterNomeGrupoTag(t);
                if (!cleanTagName)
                    continue;
                const lower = cleanTagName.toLowerCase().trim();
                if (!tMapKeysLower[lower]) {
                    try {
                        const resGrp = await fetch("https://people.googleapis.com/v1/contactGroups", {
                            method: "POST",
                            headers: {
                                Authorization: `Bearer ${accessToken}`,
                                "Content-Type": "application/json"
                            },
                            body: JSON.stringify({ contactGroup: { name: cleanTagName } })
                        });
                        if (resGrp.ok) {
                            const dataGrp = await resGrp.json();
                            tMap[cleanTagName] = dataGrp.resourceName;
                            tMapKeysLower[lower] = dataGrp.resourceName;
                        }
                        else if (resGrp.status === 409) {
                            if (!jaRecarregouGrupos409) {
                                jaRecarregouGrupos409 = true;
                                const refreshed = await listarTodosGruposGoogle(accessToken);
                                Object.entries(refreshed).forEach(([k, v]) => {
                                    tMap[k] = v;
                                    tMapKeysLower[k.toLowerCase().trim()] = v;
                                });
                            }
                            if (tMapKeysLower[lower]) {
                                tMap[cleanTagName] = tMapKeysLower[lower];
                            }
                        }
                    }
                    catch (e) {
                        console.error('Erro ao criar grupo individual no VV:', e);
                    }
                }
            }
            // 2. Criar contato no Google
            const finalPayload = _pessoa ? construirPayloadContact(_pessoa, nomeExibicao, tMap) : contactPayload;
            await googleContactsService.criarContatosEmLote(accessToken, [finalPayload]);
            // 3. Atualizar foto se houver
            const matchingPessoa = _pessoa || pessoasDb.find(p => normalizarNome(p.nome) === normalizarNome(nomeExibicao));
            if (matchingPessoa?.avatar_path) {
                const avatarUrl = resolveAvatar(matchingPessoa.avatar_path);
                if (avatarUrl) {
                    try {
                        const contatosAtualizados = await googleContactsService.listarContatosGoogle(accessToken);
                        const criado = contatosAtualizados.find(c => c.norm_name === normalizarNome(nomeExibicao));
                        if (criado?.resourceName) {
                            await googleContactsService.atualizarFotoContato(accessToken, criado.resourceName, avatarUrl);
                        }
                    }
                    catch (errFoto) {
                        console.error('Erro ao atualizar foto individual no VV:', errFoto);
                    }
                }
            }
            toast.success(`"${nomeExibicao}" criado no Google com sucesso!`, { id: toastId });
            carregarDados(accessToken);
            onSuccess();
        }
        catch (err) {
            console.error(err);
            toast.error(`Falha ao criar "${nomeExibicao}": ${err.message || err}`, { id: toastId });
        }
        finally {
            setSyncingIndividualIdx(null);
        }
    };
    if (!isOpen)
        return null;
    const tabFotosProps = {
        toImportPhotos: allImportPhotos,
        toUploadPhoto: accessToken ? diff.toUploadPhoto : [],
        isSyncing,
        importingPhotoId,
        isGoogleConnected: Boolean(accessToken),
        appName,
        groupName,
        entityLabel,
        onCompararHashes: handleCompararHashes,
        isComparingHashes: isComparingBatch || comparingIds.size > 0,
        wppBridgeUrl,
        onSaveWppBridgeUrl: handleSaveWppBridgeUrl,
        wppProfile,
        onChangeWppProfile: handleChangeWppProfile,
        wppStatus,
        isCheckingWppStatus,
        isConnectingWpp,
        isShuttingDownWpp,
        onRefreshWppStatus: handleRefreshWppStatus,
        onConnectWpp: handleConnectWpp,
        onDisconnectWpp: handleDisconnectWpp,
        onLogoutWpp: handleLogoutWpp,
        onShutdownWpp: handleShutdownWpp,
        wppScanState,
        wppBatchSize,
        onChangeWppBatchSize: handleChangeWppBatchSize,
        wppRitmo,
        onChangeWppRitmo: handleChangeWppRitmo,
        apenasSemFotoNoWpp,
        onToggleApenasSemFotoNoWpp: setApenasSemFotoNoWpp,
        pularJaPesquisados,
        onTogglePularJaPesquisados: setPularJaPesquisados,
        wppPesquisadosCount,
        isAutorizandoNovaRodada,
        onAutorizarNovaRodadaWpp: handleAutorizarNovaRodadaWpp,
        totalComTelefone,
        totalSemFotoComTelefone,
        totalElegiveisWpp: candidatosWhatsApp.length,
        opcoesBuscaWpp,
        onBuscarWhatsApp: handleBuscarWhatsApp,
        onCancelarBuscaWhatsApp: handleCancelarBuscaWhatsApp,
        onImportarFotoUnitaria: handleImportarFotoUnitaria,
        onImportarFotosEmLote: handleImportarFotosEmLote,
        onDescartarFoto: handleDescartarFoto,
        onExportarFotosGoogle: handleExportarFotosGoogle,
    };
    const renderLogsPanel = () => (_jsx("div", { className: "space-y-4", children: syncLogs.length === 0 ? (_jsx("div", { className: "text-center py-16 border border-dashed border-cosmic-light/10 rounded-3xl text-cosmic-light text-sm bg-cosmic-void/10", children: "O painel de monitoramento aguarda comandos. Inicie uma a\u00E7\u00E3o para ver a telemetria." })) : (_jsxs("div", { className: "bg-black/90 border border-cosmic-light/20 rounded-3xl p-6 space-y-4 font-mono shadow-inner shadow-black", children: [_jsxs("div", { className: "flex justify-between items-center text-xs shrink-0 text-cosmic-light border-b border-cosmic-light/10 pb-3", children: [_jsxs("span", { className: "flex items-center gap-2", children: [isSyncing ? _jsx(Loader2, { className: "w-4 h-4 text-blue-400 animate-spin" }) : _jsx(CheckCircle2, { className: "w-4 h-4 text-et-green" }), isSyncing ? "Transmissão ativa..." : "Transmissão finalizada."] }), _jsxs("span", { className: "font-bold text-green-400", children: [syncProgress.current, " / ", syncProgress.total, " Opera\u00E7\u00F5es"] })] }), _jsx("div", { className: "w-full bg-surface-dark rounded-full h-2 overflow-hidden border border-cosmic-light/5 shrink-0", children: _jsx("div", { className: "bg-gradient-to-r from-blue-500 via-yellow-500 to-et-green h-full transition-all duration-300 shadow-[0_0_12px_rgba(59,170,81,0.4)]", style: { width: `${syncProgress.total > 0 ? (syncProgress.current / syncProgress.total) * 100 : 0}%` } }) }), _jsx("div", { className: "h-80 overflow-y-auto text-[11px] text-green-400 space-y-1.5 scrollbar-thin scrollbar-thumb-cosmic-light/10 pr-2", children: syncLogs.map((log, index) => (_jsx("div", { className: "leading-relaxed whitespace-pre-wrap break-all", children: log }, index))) })] })) }));
    const drawerContent = (_jsxs(_Fragment, { children: [_jsx("div", { onClick: !isSyncing ? onClose : undefined, className: "fixed inset-0 z-[9998] bg-cosmic-void/85 backdrop-blur-md" }), _jsxs(motion.div, { initial: { x: '100%' }, animate: { x: 0 }, exit: { x: '100%' }, transition: { type: 'spring', damping: 28, stiffness: 180 }, className: clsx("fixed inset-y-0 right-0 z-[9999] bg-surface-dark border-l border-cosmic-light/20 shadow-[-15px_0_35px_rgba(0,0,0,0.6)] flex flex-col font-sans transition-all duration-300", isMaximized
                    ? "w-full inset-0 max-w-full"
                    : "w-full max-w-[98vw] 2xl:max-w-[95vw] lg:max-w-[94vw]"), children: [_jsxs("div", { className: "flex items-center justify-between px-5 py-4 md:px-6 md:py-4 border-b border-cosmic-light/10 bg-surface-dark/95 backdrop-blur-xl shrink-0", children: [_jsxs("div", { className: "flex items-center gap-3 md:gap-4", children: [_jsx("div", { className: clsx("w-10 h-10 rounded-2xl border flex items-center justify-center", !accessToken && modoApenasWhatsApp
                                            ? "bg-emerald-500/10 border-emerald-500/30 shadow-[0_0_15px_rgba(16,185,129,0.15)]"
                                            : "bg-blue-500/10 border-blue-500/30 shadow-[0_0_15px_rgba(59,130,246,0.15)]"), children: !accessToken && modoApenasWhatsApp ? (_jsx(MessageCircle, { className: clsx("w-5 h-5 text-emerald-400", (isLoadingPessoasWpp || wppScanState.isScanning) && "animate-pulse") })) : (_jsx(RefreshCw, { className: clsx("w-5 h-5 text-blue-400", (isConnecting || isLoadingData) && "animate-spin") })) }), _jsxs("div", { children: [_jsx("h2", { className: "text-lg md:text-xl font-heading font-bold text-surface-light tracking-tight", children: !accessToken && modoApenasWhatsApp ? 'Central de Fotos — WhatsApp' : 'Sincronização Cósmica' }), _jsx("p", { className: "text-xs text-cosmic-light", children: !accessToken && modoApenasWhatsApp
                                                    ? 'Busca moderada de fotos de perfil via WhatsApp Web (sem login Google)'
                                                    : 'Central de espelhamento e manutenção de contatos com o Google API' })] })] }), _jsxs("div", { className: "flex items-center gap-1.5", children: [_jsx("button", { type: "button", onClick: () => setIsMaximized(prev => !prev), className: "p-2 rounded-xl text-cosmic-light hover:text-surface-light hover:bg-cosmic-light/10 transition-all cursor-pointer", title: isMaximized ? "Restaurar tamanho padrão" : "Maximizar gaveta", children: isMaximized ? _jsx(Minimize2, { className: "w-5 h-5" }) : _jsx(Maximize2, { className: "w-5 h-5" }) }), _jsx("button", { type: "button", disabled: isSyncing, onClick: onClose, className: "p-2 rounded-xl text-cosmic-light hover:text-red-400 hover:bg-red-400/10 transition-all disabled:opacity-50 cursor-pointer", title: "Fechar gaveta", children: _jsx(X, { className: "w-6 h-6" }) })] })] }), !isConfiguringClient && accessToken && (_jsxs("div", { className: "flex-1 flex flex-col md:flex-row overflow-hidden min-h-0", children: [_jsxs("div", { className: "w-full md:w-80 bg-cosmic-void/45 border-r border-cosmic-light/10 p-6 flex flex-col justify-between shrink-0 overflow-y-auto space-y-6", children: [_jsxs("div", { className: "space-y-6", children: [_jsxs("div", { className: "bg-blue-500/10 border border-blue-500/25 rounded-2xl p-4 flex items-center gap-3", children: [_jsx("div", { className: "w-2.5 h-2.5 bg-blue-500 rounded-full animate-pulse" }), _jsxs("div", { className: "text-xs", children: [_jsx("p", { className: "font-bold text-surface-light", children: "Conectado ao Google" }), _jsxs("p", { className: "text-cosmic-light mt-0.5 truncate max-w-[200px]", children: [googleContacts.length, " contatos encontrados"] })] })] }), _jsxs("div", { className: "space-y-3", children: [_jsxs(Button, { variant: "primary", onClick: handleSyncToGoogle, disabled: isSyncing || (selecionadosCreate.size === 0 && selecionadosUpdate.size === 0 && diff.toUploadPhoto.length === 0), className: "w-full py-3.5 shadow-neon-blue font-bold flex items-center justify-center gap-2 text-sm rounded-xl", children: [_jsx(Play, { className: "w-4 h-4 fill-current" }), " Enviar para o Google (", selecionadosCreate.size + selecionadosUpdate.size, ")"] }), _jsxs(Button, { variant: "secondary", onClick: handleImportToVV, disabled: isSyncing || selecionadosImport.size === 0, className: "w-full py-3.5 bg-et-green/10 text-et-green border-et-green/20 hover:bg-et-green/20 font-bold flex items-center justify-center gap-2 text-sm rounded-xl", children: [_jsx(Download, { className: "w-4 h-4" }), " Importar para Nave (", selecionadosImport.size, ")"] }), _jsxs("button", { onClick: () => carregarDados(accessToken), disabled: isSyncing, className: "w-full py-2 border border-cosmic-light/10 text-cosmic-light hover:text-surface-light text-xs font-bold rounded-xl flex items-center justify-center gap-2 bg-surface-dark/50 hover:bg-surface-dark/80 transition-colors disabled:opacity-50", children: [_jsx(RefreshCw, { className: "w-3.5 h-3.5" }), " Atualizar Leitura"] })] }), _jsxs("div", { className: "space-y-4 pt-4 border-t border-cosmic-light/10", children: [_jsx("h4", { className: "text-xs font-bold text-surface-light tracking-wider uppercase opacity-85", children: "Filtros & Op\u00E7\u00F5es" }), _jsxs("div", { className: "space-y-3.5", children: [_jsxs("label", { className: "flex gap-3 items-start cursor-pointer text-xs", onClick: () => setUsarIconesStatus(!usarIconesStatus), children: [_jsx("input", { type: "checkbox", checked: usarIconesStatus, onChange: (e) => setUsarIconesStatus(e.target.checked), className: "w-4 h-4 rounded bg-surface-dark border-cosmic-light/30 text-blue-500 focus:ring-blue-500 mt-0.5 shrink-0 cursor-pointer" }), _jsx("span", { className: "text-cosmic-light select-none", children: "Injetar \u00EDcones de Status (\u2705 / \u274C)" })] }), _jsxs("label", { className: "flex gap-3 items-start cursor-pointer text-xs", onClick: () => setAplicarEmojis(!aplicarEmojis), children: [_jsx("input", { type: "checkbox", checked: aplicarEmojis, onChange: (e) => setAplicarEmojis(e.target.checked), className: "w-4 h-4 rounded bg-surface-dark border-cosmic-light/30 text-blue-500 focus:ring-blue-500 mt-0.5 shrink-0 cursor-pointer" }), _jsx("span", { className: "text-cosmic-light select-none", children: "Injetar emojis das Etiquetas" })] }), _jsxs("label", { className: "flex gap-3 items-start cursor-pointer text-xs", onClick: () => setForcarFoto(!forcarFoto), children: [_jsx("input", { type: "checkbox", checked: forcarFoto, onChange: (e) => setForcarFoto(e.target.checked), className: "w-4 h-4 rounded bg-surface-dark border-cosmic-light/30 text-blue-500 focus:ring-blue-500 mt-0.5 shrink-0 cursor-pointer" }), _jsx("span", { className: "text-cosmic-light select-none", children: "Sobrescrever fotos existentes" })] }), _jsxs("label", { className: "flex gap-3 items-start cursor-pointer text-xs", onClick: () => setRemoverOrfaosGoogle(!removerOrfaosGoogle), children: [_jsx("input", { type: "checkbox", checked: removerOrfaosGoogle, onChange: (e) => setRemoverOrfaosGoogle(e.target.checked), className: "w-4 h-4 rounded bg-surface-dark border-cosmic-light/30 text-blue-500 focus:ring-blue-500 mt-0.5 shrink-0 cursor-pointer" }), _jsx("span", { className: "text-cosmic-light select-none text-red-400", children: "Excluir \u00F3rf\u00E3os do Google" })] }), _jsxs("label", { className: "flex gap-3 items-start cursor-pointer text-xs", onClick: () => handleToggleSincronizarSemTelefone(!sincronizarSemTelefone), children: [_jsx("input", { type: "checkbox", checked: sincronizarSemTelefone, onChange: (e) => handleToggleSincronizarSemTelefone(e.target.checked), className: "w-4 h-4 rounded bg-surface-dark border-cosmic-light/30 text-blue-500 focus:ring-blue-500 mt-0.5 shrink-0 cursor-pointer" }), _jsx("span", { className: "text-cosmic-light select-none", children: "Enviar cadastros sem telefone (com v\u00EDnculos)" })] }), _jsxs("label", { className: "flex gap-3 items-start cursor-pointer text-xs", onClick: () => handleToggleSincronizarPessoasBase(!sincronizarPessoasBase), children: [_jsx("input", { type: "checkbox", checked: sincronizarPessoasBase, onChange: (e) => handleToggleSincronizarPessoasBase(e.target.checked), className: "w-4 h-4 rounded bg-surface-dark border-cosmic-light/30 text-blue-500 focus:ring-blue-500 mt-0.5 shrink-0 cursor-pointer" }), _jsx("span", { className: "text-cosmic-light select-none", children: "Enviar pessoas base (\u00E1rvore geneal\u00F3gica)" })] })] })] }), _jsxs("div", { className: "space-y-4 pt-4 border-t border-cosmic-light/10", children: [_jsx("h4", { className: "text-xs font-bold text-surface-light tracking-wider uppercase opacity-85", children: "Emojis por Etiqueta (Tags)" }), _jsx("p", { className: "text-[10px] text-cosmic-light leading-relaxed", children: "Associe emojis \u00E0s tags. Eles ser\u00E3o injetados nos nomes dos contatos sincronizados no Google." }), _jsx("div", { className: "space-y-2 max-h-48 overflow-y-auto border border-cosmic-light/10 rounded-2xl p-3 bg-cosmic-void/25 scrollbar-thin scrollbar-thumb-cosmic-light/10", children: todasTags.length === 0 ? (_jsx("p", { className: "text-[10px] text-cosmic-light/50 italic text-center", children: "Nenhuma tag cadastrada." })) : (todasTags.map(tag => (_jsxs("div", { className: "flex justify-between items-center gap-2 py-0.5", children: [_jsx("span", { className: "px-2 py-0.5 rounded text-[10px] font-bold text-surface-dark truncate max-w-[120px]", style: { backgroundColor: tag.cor || '#3BAA51' }, title: tag.nome, children: tag.nome }), _jsx("input", { type: "text", maxLength: 4, value: tagEmojis[tag.nome] || '', onChange: (e) => salvarEmojiTag(tag.nome, e.target.value), placeholder: "vazio", className: "w-12 bg-cosmic-void border border-cosmic-light/30 rounded-lg py-0.5 text-[10px] text-center text-surface-light focus:outline-none focus:border-blue-500 font-bold" })] }, tag.id)))) })] })] }), _jsx("div", { className: "pt-4 border-t border-cosmic-light/10 shrink-0", children: _jsxs("button", { onClick: () => setIsConfiguringClient(true), className: "text-xs text-cosmic-light hover:text-surface-light flex items-center gap-1.5 underline", children: [_jsx(Settings, { className: "w-4 h-4" }), " Alterar Client ID da API"] }) })] }), _jsxs("div", { className: "flex-1 flex flex-col overflow-hidden min-h-0 bg-surface-dark/20", children: [_jsxs("div", { className: "flex bg-cosmic-void/80 border-b border-cosmic-light/10 px-6 py-3 gap-2 shrink-0", children: [_jsxs("button", { onClick: () => setAbaAtiva('update'), className: clsx("px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2", abaAtiva === 'update'
                                                    ? "bg-yellow-500/15 border border-yellow-500/25 text-yellow-300"
                                                    : "text-cosmic-light hover:bg-cosmic-void/60"), children: ["Divergentes (", diff.toUpdateGoogle.length, ")"] }), _jsxs("button", { onClick: () => setAbaAtiva('create'), className: clsx("px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2", abaAtiva === 'create'
                                                    ? "bg-blue-500/15 border border-blue-500/25 text-blue-300"
                                                    : "text-cosmic-light hover:bg-cosmic-void/60"), children: ["Novos na Nave (", diff.toCreateGoogle.length, ")"] }), _jsxs("button", { onClick: () => setAbaAtiva('import'), className: clsx("px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2", abaAtiva === 'import'
                                                    ? "bg-et-green/15 border border-et-green/25 text-et-green"
                                                    : "text-cosmic-light hover:bg-cosmic-void/60"), children: ["Novos no Google (", contatosImportExibidos.length, ")"] }), _jsxs("button", { onClick: () => setAbaAtiva('photos'), className: clsx("px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2", abaAtiva === 'photos'
                                                    ? "bg-purple-500/15 border border-purple-500/25 text-purple-300"
                                                    : "text-cosmic-light hover:bg-cosmic-void/60"), children: [_jsx(Camera, { className: "w-3.5 h-3.5" }), "Fotos (", allImportPhotos.length, ")"] }), _jsxs("button", { onClick: () => setAbaAtiva('family'), className: clsx("px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2", abaAtiva === 'family'
                                                    ? "bg-cyan-500/15 border border-cyan-500/25 text-cyan-300"
                                                    : "text-cosmic-light hover:bg-cosmic-void/60"), children: [_jsx(Users, { className: "w-3.5 h-3.5" }), "Fam\u00EDlia (", diff.familyRelations.length, ")"] }), _jsx("button", { onClick: () => setAbaAtiva('logs'), className: clsx("px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ml-auto", abaAtiva === 'logs'
                                                    ? "bg-cosmic-light/20 border border-cosmic-light/30 text-surface-light"
                                                    : "text-cosmic-light hover:bg-cosmic-void/60"), children: "Console de Logs" })] }), _jsxs("div", { className: "flex-1 overflow-y-auto p-6 min-h-0", children: [abaAtiva === 'update' && (_jsx("div", { className: "space-y-4", children: diff.toUpdateGoogle.length === 0 ? (_jsx("div", { className: "text-center py-16 border border-dashed border-cosmic-light/10 rounded-3xl text-cosmic-light text-sm bg-cosmic-void/10", children: "Nenhum contato divergente encontrado. Os dados da Nave e do Google est\u00E3o em harmonia c\u00F3smica!" })) : (_jsxs(_Fragment, { children: [_jsxs("div", { className: "flex flex-wrap justify-between items-center gap-3 text-xs text-cosmic-light bg-surface-dark/40 border border-cosmic-light/10 p-3 rounded-2xl shrink-0", children: [_jsxs("div", { className: "flex items-center gap-4", children: [_jsx("button", { onClick: () => {
                                                                                if (selecionadosUpdate.size === diff.toUpdateGoogle.length)
                                                                                    setSelecionadosUpdate(new Set());
                                                                                else
                                                                                    setSelecionadosUpdate(new Set(diff.toUpdateGoogle.map(c => c.existing.resourceName)));
                                                                            }, className: "underline hover:text-surface-light font-bold", children: selecionadosUpdate.size === diff.toUpdateGoogle.length ? 'Desmarcar Todos' : 'Marcar Todos' }), _jsxs("span", { children: [selecionadosUpdate.size, " de ", diff.toUpdateGoogle.length, " selecionados"] })] }), _jsxs("div", { className: "flex items-center gap-2", children: [_jsxs("button", { onClick: expandAllDiffs, className: "px-2.5 py-1 bg-white/5 hover:bg-white/10 text-cosmic-light hover:text-white rounded-lg transition-colors flex items-center gap-1 font-semibold text-[11px]", children: [_jsx(Eye, { className: "w-3.5 h-3.5" }), " Expandir Todos"] }), _jsxs("button", { onClick: collapseAllDiffs, className: "px-2.5 py-1 bg-white/5 hover:bg-white/10 text-cosmic-light hover:text-white rounded-lg transition-colors flex items-center gap-1 font-semibold text-[11px]", children: [_jsx(EyeOff, { className: "w-3.5 h-3.5" }), " Colapsar Todos"] })] })] }), _jsx("div", { className: "grid grid-cols-1 gap-3.5", children: diff.toUpdateGoogle.map((item) => {
                                                                const estaSel = selecionadosUpdate.has(item.existing.resourceName);
                                                                const isExpanded = expandedCardIds.has(item.existing.resourceName);
                                                                const avatarUrl = item.pessoa?.avatar_path ? resolveAvatar(item.pessoa.avatar_path) : undefined;
                                                                return (_jsxs("div", { className: clsx("border rounded-2xl transition-all overflow-hidden", estaSel
                                                                        ? "bg-surface-dark border-yellow-500/30 shadow-[0_0_15px_rgba(245,158,11,0.05)]"
                                                                        : "bg-surface-dark/40 border-cosmic-light/10 opacity-70"), children: [_jsxs("div", { className: "p-4 flex items-center justify-between gap-3 cursor-pointer select-none hover:bg-white/5 transition-colors", onClick: () => toggleExpandCard(item.existing.resourceName), children: [_jsxs("div", { className: "flex items-center gap-3.5 min-w-0", children: [_jsx("input", { type: "checkbox", checked: estaSel, onChange: (e) => {
                                                                                                e.stopPropagation();
                                                                                                toggleSelectUpdate(item.existing.resourceName);
                                                                                            }, className: "w-4 h-4 rounded bg-surface-dark border-cosmic-light/30 text-yellow-500 focus:ring-yellow-500 cursor-pointer shrink-0" }), _jsx(Avatar, { url: avatarUrl, fallback: item.pessoa.nome, size: "sm", variant: !item.pessoa.ativo ? 'inativo' : item.pessoa.tipo_pessoa === 'dependente' ? 'dependente' : 'tripulante' }), _jsxs("div", { className: "min-w-0", children: [_jsxs("h4", { className: "text-sm font-bold text-surface-light truncate flex items-center gap-2", children: [limparCheckmark(item.pessoa.nome), item.pessoa.apelido && (_jsxs("span", { className: "text-xs text-cosmic-light font-normal", children: ["(", item.pessoa.apelido, ")"] }))] }), _jsxs("p", { className: "text-[10px] text-cosmic-light font-mono truncate", children: ["Google: ", _jsx("span", { className: "text-white", children: item.existing.name || '(Sem nome)' })] })] })] }), _jsxs("div", { className: "flex items-center gap-2.5 shrink-0", children: [_jsxs("span", { className: "text-[10px] uppercase font-bold tracking-wider bg-yellow-500/10 border border-yellow-500/20 text-yellow-400 px-2.5 py-0.5 rounded-full", children: [item.differences.length, " ", item.differences.length === 1 ? 'mismatch' : 'mismatches'] }), _jsx("div", { className: "text-cosmic-light p-1", children: isExpanded ? _jsx(ChevronUp, { className: "w-4 h-4" }) : _jsx(ChevronDown, { className: "w-4 h-4" }) })] })] }), isExpanded && (_jsx("div", { className: "px-4 pb-4 pt-1 border-t border-cosmic-light/10", children: _jsxs("div", { className: "border border-cosmic-light/10 rounded-xl overflow-hidden divide-y divide-cosmic-light/10 bg-cosmic-void/40 mt-2", children: [_jsxs("div", { className: "grid grid-cols-12 bg-cosmic-void/80 p-2.5 text-[10px] font-bold text-cosmic-light/70 uppercase tracking-wider", children: [_jsx("div", { className: "col-span-3", children: "Campo" }), _jsx("div", { className: "col-span-4 border-l border-cosmic-light/10 pl-3", children: "No Google Contacts" }), _jsx("div", { className: "col-span-5 border-l border-cosmic-light/10 pl-3", children: "Na Nave (V&V)" })] }), item.differences.map((diffItem, dIdx) => (_jsxs("div", { className: "grid grid-cols-12 p-3 text-xs leading-relaxed items-center", children: [_jsx("div", { className: "col-span-3 font-bold text-cosmic-light", children: diffItem.field }), _jsx("div", { className: "col-span-4 border-l border-cosmic-light/10 pl-3 text-red-400/80 break-words whitespace-pre-wrap pr-2 font-mono text-[11px]", title: diffItem.googleVal, children: diffItem.googleVal }), _jsx("div", { className: "col-span-5 border-l border-cosmic-light/10 pl-3 text-et-green font-bold break-words whitespace-pre-wrap pr-2 font-mono text-[11px]", title: diffItem.vvVal, children: diffItem.vvVal })] }, dIdx)))] }) }))] }, item.existing.resourceName));
                                                            }) })] })) })), abaAtiva === 'create' && (_jsx("div", { className: "space-y-4", children: diff.toCreateGoogle.length === 0 ? (_jsx("div", { className: "text-center py-16 border border-dashed border-cosmic-light/10 rounded-3xl text-cosmic-light text-sm bg-cosmic-void/10", children: "Nenhum contato novo para ser criado no Google. A base est\u00E1 completamente espelhada!" })) : (_jsxs(_Fragment, { children: [_jsxs("div", { className: "flex justify-between items-center text-xs text-cosmic-light px-2 shrink-0", children: [_jsx("button", { onClick: () => {
                                                                        if (selecionadosCreate.size === diff.toCreateGoogle.length)
                                                                            setSelecionadosCreate(new Set());
                                                                        else
                                                                            setSelecionadosCreate(new Set(diff.toCreateGoogle.map((_, idx) => idx)));
                                                                    }, className: "underline hover:text-surface-light font-bold", children: selecionadosCreate.size === diff.toCreateGoogle.length ? 'Desmarcar Todos' : 'Marcar Todos' }), _jsxs("span", { children: [selecionadosCreate.size, " de ", diff.toCreateGoogle.length, " selecionados"] })] }), _jsx("div", { className: "grid grid-cols-1 md:grid-cols-2 gap-4", children: diff.toCreateGoogle.map((c, idx) => {
                                                                const estaSel = selecionadosCreate.has(idx);
                                                                const isIndividualSyncing = syncingIndividualIdx === idx;
                                                                const name = c.names?.[0]?.displayName || c.names?.[0]?.givenName || 'Sem nome';
                                                                const phone = c.phoneNumbers?.[0]?.value;
                                                                const email = c.emailAddresses?.[0]?.value;
                                                                const pessoa = c._pessoa;
                                                                const avatarUrl = pessoa?.avatar_path ? resolveAvatar(pessoa.avatar_path) : undefined;
                                                                return (_jsxs("div", { className: clsx("border rounded-2xl p-4 flex flex-col justify-between gap-3.5 transition-all", estaSel
                                                                        ? "bg-surface-dark border-blue-500/30 shadow-[0_0_15px_rgba(59,130,246,0.05)]"
                                                                        : "bg-surface-dark/40 border-cosmic-light/10 opacity-80"), children: [_jsxs("div", { className: "flex items-start gap-3", children: [_jsx("input", { type: "checkbox", checked: estaSel, onChange: () => toggleSelectCreate(idx), className: "w-4 h-4 rounded bg-surface-dark border-blue-500/30 text-blue-500 focus:ring-blue-500 mt-1 cursor-pointer shrink-0" }), _jsx(Avatar, { url: avatarUrl, fallback: name, size: "sm", variant: pessoa && !pessoa.ativo ? 'inativo' : pessoa?.tipo_pessoa === 'dependente' ? 'dependente' : 'tripulante' }), _jsxs("div", { className: "text-xs min-w-0 flex-1", children: [_jsxs("h4", { className: "font-bold text-surface-light truncate flex items-center gap-2", children: [name, pessoa?.apelido && (_jsxs("span", { className: "text-[11px] text-cosmic-light font-normal", children: ["(", pessoa.apelido, ")"] }))] }), pessoa?.tags && pessoa.tags.length > 0 && (_jsx("div", { className: "flex flex-wrap gap-1 mt-1", children: pessoa.tags.map((t) => (_jsx("span", { className: "px-1.5 py-0.5 rounded text-[9px] font-bold text-surface-dark truncate max-w-[100px]", style: { backgroundColor: t.cor || '#3BAA51' }, children: t.nome }, t.id || t.nome))) })), phone && (_jsx("p", { className: "text-xs text-et-green font-mono truncate flex items-center gap-1.5 mt-1.5 font-semibold", children: phone })), email && (_jsx("p", { className: "text-cosmic-light/60 truncate flex items-center gap-1.5 mt-0.5", children: email }))] })] }), _jsx("div", { className: "pt-2.5 border-t border-cosmic-light/10 flex justify-end", children: _jsx("button", { type: "button", onClick: (e) => {
                                                                                    e.stopPropagation();
                                                                                    handleCriarContatoIndividual(idx);
                                                                                }, disabled: isSyncing, className: "px-3 py-1.5 bg-blue-500/15 hover:bg-blue-500/25 text-blue-400 hover:text-white border border-blue-500/30 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 disabled:opacity-50 active:scale-95 shadow-sm", title: "Criar apenas este contato no Google Contacts", children: isIndividualSyncing ? (_jsxs(_Fragment, { children: [_jsx(Loader2, { size: 12, className: "animate-spin" }), _jsx("span", { children: "Criando..." })] })) : (_jsxs(_Fragment, { children: [_jsx(Play, { size: 11, className: "fill-current" }), _jsx("span", { children: "Criar no Google" })] })) }) })] }, idx));
                                                            }) })] })) })), abaAtiva === 'import' && (_jsx("div", { className: "space-y-4", children: contatosImportExibidos.length === 0 ? (_jsxs("div", { className: "text-center py-16 border border-dashed border-cosmic-light/10 rounded-3xl text-cosmic-light text-sm bg-cosmic-void/10 flex flex-col items-center justify-center gap-3", children: [_jsx("span", { children: "Nenhum contato qualificado para importa\u00E7\u00E3o encontrado." }), apenasRotuladosVV && (_jsx("button", { onClick: () => setApenasRotuladosVV(false), className: "text-xs text-blue-400 hover:text-blue-300 font-bold underline", children: "Exibir TODOS os contatos da conta Google (desativar filtro de etiqueta)" }))] })) : (_jsxs(_Fragment, { children: [_jsxs("div", { className: "bg-yellow-500/10 border border-yellow-500/20 rounded-2xl p-4 space-y-3 text-xs leading-relaxed text-yellow-300", children: [_jsxs("div", { className: "flex gap-3", children: [_jsx(AlertTriangle, { className: "w-5 h-5 shrink-0 text-yellow-400" }), _jsxs("div", { children: [_jsx("span", { className: "font-bold", children: "Novos contatos no Google:" }), " Contatos que est\u00E3o salvos na sua conta do Google, mas ainda n\u00E3o existem no banco de dados da Nave. Selecione-os para traz\u00EA-los para o sistema."] })] }), _jsxs("div", { className: "flex items-center gap-2 pt-2 border-t border-yellow-500/10 cursor-pointer", onClick: () => setApenasRotuladosVV(!apenasRotuladosVV), children: [_jsx("input", { type: "checkbox", checked: apenasRotuladosVV, onChange: (e) => setApenasRotuladosVV(e.target.checked), className: "w-4 h-4 rounded bg-surface-dark border-yellow-500/30 text-yellow-500 focus:ring-yellow-500 cursor-pointer shrink-0" }), _jsxs("span", { className: "text-cosmic-light select-none", children: ["Mostrar apenas contatos com o marcador/etiqueta ", _jsx("strong", { children: "\"V&V\"" })] })] })] }), _jsxs("div", { className: "flex justify-between items-center text-xs text-cosmic-light px-2 shrink-0", children: [_jsx("button", { onClick: () => {
                                                                        if (selecionadosImport.size === contatosImportExibidos.length)
                                                                            setSelecionadosImport(new Set());
                                                                        else
                                                                            setSelecionadosImport(new Set(contatosImportExibidos.map(c => c.resourceName)));
                                                                    }, className: "underline hover:text-surface-light font-bold", children: selecionadosImport.size === contatosImportExibidos.length ? 'Desmarcar Todos' : 'Marcar Todos' }), _jsxs("div", { className: "flex items-center gap-3", children: [selecionadosImport.size > 0 && (_jsxs("button", { onClick: () => setConfirmarExclusaoLoteOpen(true), disabled: isSyncing || isDeletingBulk, className: "flex items-center gap-1.5 px-3 py-1 bg-red-500/10 hover:bg-red-500/20 text-red-400 hover:text-red-300 border border-red-500/20 hover:border-red-500/30 rounded-xl transition-all font-bold text-xs disabled:opacity-50 disabled:cursor-not-allowed", children: [_jsx(Trash2, { className: "w-3.5 h-3.5" }), "Excluir selecionados do Google (", selecionadosImport.size, ")"] })), _jsxs("span", { children: [selecionadosImport.size, " de ", contatosImportExibidos.length, " exibidos"] })] })] }), _jsx("div", { className: "grid grid-cols-1 md:grid-cols-2 gap-4", children: contatosImportExibidos.map(c => {
                                                                const estaSel = selecionadosImport.has(c.resourceName);
                                                                // Carrega dados mapeados do contato do Google
                                                                const currentData = mapGoogleToPessoaPayload(c);
                                                                const phoneText = currentData.contatos.filter((co) => co.tipo === 'telefone').map((co) => normalizarTelefoneParaGoogle(co.valor)).join(', ') || 'Sem telefone';
                                                                const emailText = currentData.contatos.filter((co) => co.tipo === 'email').map((co) => co.valor).join(', ') || 'Sem e-mail';
                                                                return (_jsxs("div", { className: clsx("border rounded-2xl p-4 flex items-start gap-3 transition-all relative overflow-hidden", estaSel
                                                                        ? "bg-surface-dark border-et-green/30 shadow-[0_0_15px_rgba(59,170,81,0.05)]"
                                                                        : "bg-cosmic-void/10 border-cosmic-light/10 opacity-70"), children: [_jsx("input", { type: "checkbox", checked: estaSel, onChange: () => toggleSelectImport(c.resourceName), className: "w-4 h-4 rounded bg-surface-dark border-cosmic-light/30 text-et-green focus:ring-et-green mt-1 cursor-pointer" }), _jsxs("div", { className: "text-xs min-w-0 flex-1", children: [_jsxs("div", { className: "flex justify-between items-center gap-2 pr-1", children: [_jsx("h4", { className: "font-bold text-surface-light truncate", children: currentData.nome }), _jsxs("div", { className: "flex gap-1.5 shrink-0", children: [_jsxs("button", { onClick: () => handleStartEditImport(c), className: "p-1 px-1.5 rounded bg-cosmic-light/10 hover:bg-cosmic-light/20 text-cosmic-light hover:text-surface-light transition-all flex items-center gap-1", title: "Editar cadastro no formul\u00E1rio completo da Nave", children: [_jsx(Edit, { className: "w-3.5 h-3.5" }), _jsx("span", { className: "text-[10px] font-bold", children: "Editar" })] }), _jsxs("button", { onClick: () => handleDeletarContatoGoogleUnico(c.resourceName, c.name), className: "p-1 px-1.5 rounded bg-red-500/10 hover:bg-red-500/20 text-red-400 hover:text-red-300 transition-all flex items-center gap-1", title: "Excluir contato permanentemente do Google", children: [_jsx(Trash2, { className: "w-3.5 h-3.5" }), _jsx("span", { className: "text-[10px] font-bold", children: "Excluir" })] })] })] }), _jsx("p", { className: "text-cosmic-light/80 mt-2.5 break-words font-mono", children: phoneText }), emailText !== 'Sem e-mail' && _jsx("p", { className: "text-cosmic-light/50 mt-1 break-words", children: emailText })] })] }, c.resourceName));
                                                            }) })] })) })), abaAtiva === 'photos' && (_jsx(TabFotos, { ...tabFotosProps })), abaAtiva === 'family' && (_jsx(TabFamilia, { relations: diff.familyRelations, isSyncing: isSyncing, appName: appName, entityLabel: entityLabel, getAvatarUrl: resolveAvatar, onVincularFamiliar: handleVincularFamiliarNoVV, onEnviarRelacaoAoGoogle: handleEnviarRelacaoAoGoogle, onEnviarTodasRelacoesAoGoogle: handleEnviarTodasRelacoesAoGoogle })), abaAtiva === 'logs' && renderLogsPanel()] })] })] })), !accessToken && modoApenasWhatsApp && !isConfiguringClient && (_jsxs("div", { className: "flex-1 flex flex-col overflow-hidden min-h-0 bg-surface-dark/20", children: [_jsxs("div", { className: "flex bg-cosmic-void/80 border-b border-cosmic-light/10 px-6 py-3 gap-2 shrink-0 overflow-x-auto", children: [_jsxs("button", { type: "button", onClick: () => setAbaAtiva('photos'), className: clsx("px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 whitespace-nowrap cursor-pointer", abaAtiva !== 'logs'
                                            ? "bg-emerald-500/15 border border-emerald-500/25 text-emerald-300 shadow-md"
                                            : "text-cosmic-light hover:bg-cosmic-void/60"), children: [_jsx(Camera, { className: "w-3.5 h-3.5" }), "Fotos (", allImportPhotos.length, ")"] }), _jsx("button", { type: "button", onClick: () => setAbaAtiva('logs'), className: clsx("px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ml-auto whitespace-nowrap cursor-pointer", abaAtiva === 'logs'
                                            ? "bg-cosmic-light/20 border border-cosmic-light/30 text-surface-light shadow-md"
                                            : "text-cosmic-light hover:bg-cosmic-void/60"), children: "Console de Logs" }), _jsx(Button, { variant: "outline", size: "sm", disabled: isSyncing || wppScanState.isScanning, onClick: () => setModoApenasWhatsApp(false), className: "text-xs shrink-0", children: "Voltar / Conectar Google" })] }), _jsx("div", { className: "flex-1 overflow-y-auto p-6 min-h-0", children: isLoadingPessoasWpp ? (_jsxs("div", { className: "flex flex-col items-center justify-center py-16 gap-3 text-cosmic-light", children: [_jsx(Loader2, { className: "w-8 h-8 animate-spin text-emerald-400" }), _jsx("p", { className: "text-xs font-medium", children: "Carregando tripulantes para busca no WhatsApp..." })] })) : abaAtiva === 'logs' ? (renderLogsPanel()) : (_jsx(TabFotos, { ...tabFotosProps })) })] })), (isConfiguringClient || (!accessToken && !modoApenasWhatsApp)) && (_jsx("div", { className: "flex-1 overflow-y-auto p-8 flex items-center justify-center", children: _jsxs("div", { className: "w-full max-w-md bg-cosmic-void/30 border border-cosmic-light/10 rounded-3xl p-8 space-y-6 shadow-neon", children: [_jsx("div", { className: "w-16 h-16 bg-blue-500/10 rounded-3xl border border-blue-500/20 flex items-center justify-center mx-auto shadow-[0_0_20px_rgba(59,130,246,0.1)]", children: _jsx(Key, { className: "w-8 h-8 text-blue-400" }) }), _jsxs("div", { className: "text-center space-y-2", children: [_jsx("h3", { className: "text-lg font-bold text-surface-light", children: "Conectar Conta Google" }), _jsxs("p", { className: "text-xs text-cosmic-light leading-relaxed", children: ["Para fazer chamadas ao ecossistema Google, precisamos configurar seu ", _jsx("strong", { children: "OAuth Client ID" }), " da People API."] })] }), isConfiguringClient ? (_jsxs("div", { className: "space-y-4", children: [_jsxs("div", { className: "space-y-2", children: [_jsx("label", { className: "text-xs font-bold text-cosmic-light", children: "Google OAuth Client ID" }), _jsx("input", { type: "text", value: clientId, onChange: (e) => setClientId(e.target.value), placeholder: "ex: 123456789-abc.apps.googleusercontent.com", className: "w-full bg-cosmic-void/80 border border-cosmic-light/30 rounded-xl p-4 text-xs text-surface-light focus:outline-none focus:border-blue-500 font-mono" })] }), _jsxs("div", { className: "flex gap-2", children: [_jsx(Button, { variant: "outline", onClick: () => setIsConfiguringClient(false), className: "flex-1", children: "Voltar" }), _jsx(Button, { variant: "primary", onClick: handleSaveClientId, className: "flex-1 shadow-neon-green", children: "Salvar" })] })] })) : (_jsxs("div", { className: "flex flex-col gap-3", children: [_jsx(Button, { variant: "primary", onClick: handleConnectGoogle, isLoading: isConnecting, className: "w-full shadow-neon-blue py-3.5 font-bold", children: isConnecting ? 'Carregando conexão...' : 'Conectar com o Google' }), _jsxs(Button, { variant: "secondary", onClick: handleAbrirModoWhatsApp, disabled: isConnecting, className: "w-full py-3 text-xs font-bold flex items-center justify-center gap-2 border-emerald-500/30 text-emerald-300 hover:bg-emerald-500/15", children: [_jsx(MessageCircle, { className: "w-4 h-4" }), "Buscar Fotos no WhatsApp (sem login Google)"] }), _jsxs("button", { onClick: () => setIsConfiguringClient(true), className: "text-xs text-cosmic-light hover:text-surface-light flex items-center gap-1 justify-center mt-2 underline", children: [_jsx(Settings, { className: "w-3.5 h-3.5" }), " Configurar Client ID"] })] }))] }) }))] }), renderFormDrawer && renderFormDrawer({
                isOpen: isPessoaFormOpen,
                initialData: pessoaFormInitialData,
                onClose: () => {
                    setIsPessoaFormOpen(false);
                    setPessoaFormInitialData(null);
                },
                onSuccess: handlePessoaFormSuccess,
            }), _jsx(ConfirmModal, { isOpen: !!contatoParaExcluirGoogle, onClose: () => setContatoParaExcluirGoogle(null), onConfirm: async () => {
                    if (!contatoParaExcluirGoogle)
                        return;
                    const { resourceName, name } = contatoParaExcluirGoogle;
                    setContatoParaExcluirGoogle(null);
                    await executarDelecaoContatoGoogle(resourceName, name);
                }, title: "Excluir Contato do Google", message: _jsxs("span", { children: ["Tem certeza que deseja excluir o contato ", _jsx("strong", { children: contatoParaExcluirGoogle?.name }), " permanentemente do Google Contacts? Esta a\u00E7\u00E3o n\u00E3o pode ser desfeita."] }), confirmText: "Excluir Permanentemente", cancelText: "Cancelar", variant: "danger" }), _jsx(ConfirmModal, { isOpen: confirmarExclusaoLoteOpen, onClose: () => setConfirmarExclusaoLoteOpen(false), onConfirm: async () => {
                    setConfirmarExclusaoLoteOpen(false);
                    await executarDelecaoContatosGoogleEmLote();
                }, title: "Excluir Contatos em Lote", message: _jsxs("span", { children: ["Tem certeza que deseja excluir os ", _jsxs("strong", { children: [selecionadosImport.size, " contatos selecionados"] }), " permanentemente do Google Contacts? Esta a\u00E7\u00E3o n\u00E3o pode ser desfeita e remover\u00E1 os contatos selecionados de sua conta do Google."] }), confirmText: "Excluir Selecionados", cancelText: "Cancelar", variant: "danger" })] }));
    if (typeof document !== 'undefined') {
        return createPortal(drawerContent, document.body);
    }
    return drawerContent;
}
//# sourceMappingURL=GoogleContactsSyncDrawer.js.map