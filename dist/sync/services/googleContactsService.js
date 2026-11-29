// src/services/googleContactsService.ts
export const normalizarNome = (txt) => {
    if (!txt)
        return "";
    return txt
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "") // Remove acentos
        .replace(/[^a-zA-Z0-9]/g, "") // Remove caracteres não alfanuméricos e emojis
        .toLowerCase();
};
export const limparCheckmark = (txt) => {
    if (!txt)
        return "";
    return txt.replace(/✅/g, "").replace(/❌/g, "").replace(/⚠️/g, "").trim();
};
// Normalização inteligente de telefone para V&V (DDD + número com 9 dígitos se celular, sem 0 e sem +55)
export const normalizarTelefoneParaVV = (phone) => {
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
    // Se tem 10 dígitos (DDD + 8 dígitos) e começa com dígito de celular (9, 8, 7, 6)
    if (limpo.length === 10) {
        const ddd = limpo.substring(0, 2);
        const num = limpo.substring(2);
        const primeiroDigito = num.charAt(0);
        if (['9', '8', '7', '6'].includes(primeiroDigito)) {
            return `${ddd}9${num}`;
        }
    }
    return limpo;
};
// Normalização inteligente de telefone para o Google (0 + DDD + número com 9 dígitos se celular, sem +55)
export const normalizarTelefoneParaGoogle = (phone) => {
    const vvPhone = normalizarTelefoneParaVV(phone);
    if (!vvPhone)
        return "";
    if (!vvPhone.startsWith('0')) {
        return `0${vvPhone}`;
    }
    return vvPhone;
};
// Conversão do tipo/rótulo do contato no Supabase para o tipo aceito no Google Contacts
export const obterGoogleContactType = (rotulo, defaultType) => {
    if (!rotulo)
        return defaultType;
    const clean = rotulo.toLowerCase().trim();
    if (clean.includes('trabalho') || clean.includes('work') || clean.includes('empresa') || clean.includes('faturamento'))
        return 'work';
    if (clean.includes('casa') || clean.includes('home') || clean.includes('pessoal') || clean.includes('residência') || clean.includes('recado'))
        return 'home';
    if (clean.includes('celular') || clean.includes('mobile') || clean.includes('whats') || clean.includes('principal'))
        return 'mobile';
    return defaultType;
};
/**
 * Mapeia o tipo de vínculo familiar do V&V para o formato aceito pelo Google Contacts (relations)
 */
export const mapearVinculoParaGoogleRelation = (tipoVinculo, nomeParente, observacao) => {
    const cleanTipo = (tipoVinculo || '').toLowerCase().trim();
    const cleanObs = (observacao || '').trim();
    switch (cleanTipo) {
        // Pais & Filhos
        case 'pai_mae':
        case 'pai/mãe':
        case 'pai':
        case 'mãe':
            return { person: nomeParente, type: 'parent', formattedType: 'Pai/Mãe' };
        case 'filho_filha':
        case 'filho(a)':
        case 'filho':
        case 'filha':
            return { person: nomeParente, type: 'child', formattedType: 'Filho(a)' };
        // Padrasto / Madrasta & Enteados
        case 'padrasto_madrasta':
        case 'padrasto/madrasta':
        case 'padrasto':
        case 'madrasta':
            return { person: nomeParente, type: 'Padrasto/Madrasta', formattedType: 'Padrasto/Madrasta' };
        case 'enteado_enteada':
        case 'enteado(a)':
        case 'enteado':
        case 'enteada':
            return { person: nomeParente, type: 'Enteado(a)', formattedType: 'Enteado(a)' };
        // Cônjuge & Compromissos
        case 'conjuge':
        case 'cônjuge':
        case 'cônjuge / esposo(a)':
        case 'esposo':
        case 'esposa':
        case 'marido':
            return { person: nomeParente, type: 'spouse', formattedType: 'Cônjuge' };
        case 'noivo_noiva':
        case 'noivo(a)':
        case 'noivo':
        case 'noiva':
            return { person: nomeParente, type: 'Noivo(a)', formattedType: 'Noivo(a)' };
        case 'namorado_namorada':
        case 'namorado(a)':
        case 'namorado':
        case 'namorada':
            return { person: nomeParente, type: 'Namorado(a)', formattedType: 'Namorado(a)' };
        // Irmãos & Cunhados
        case 'irmao_irma':
        case 'irmão/irmã':
        case 'irmão':
        case 'irmã':
            return { person: nomeParente, type: 'brother', formattedType: 'Irmão/Irmã' };
        case 'cunhado_cunhada':
        case 'cunhado/cunhada':
        case 'cunhado(a)':
        case 'cunhado':
        case 'cunhada':
            return { person: nomeParente, type: 'Cunhado(a)', formattedType: 'Cunhado(a)' };
        // Tios & Sobrinhos
        case 'tio_tia':
        case 'tio(a)':
        case 'tio':
        case 'tia':
            return { person: nomeParente, type: 'Tio(a)', formattedType: 'Tio(a)' };
        case 'sobrinho_sobrinha':
        case 'sobrinho(a)':
        case 'sobrinho':
        case 'sobrinha':
            return { person: nomeParente, type: 'Sobrinho(a)', formattedType: 'Sobrinho(a)' };
        // Avós & Netos
        case 'avo_avoa':
        case 'avô/avó':
        case 'avô':
        case 'avó':
            return { person: nomeParente, type: 'Avô/Avó', formattedType: 'Avô/Avó' };
        case 'neto_neta':
        case 'neto(a)':
        case 'neto':
        case 'neta':
            return { person: nomeParente, type: 'Neto(a)', formattedType: 'Neto(a)' };
        // Bisavós & Bisnetos
        case 'bisavo_bisavoa':
        case 'bisavô/bisavó':
        case 'bisavô':
        case 'bisavó':
            return { person: nomeParente, type: 'Bisavô/Bisavó', formattedType: 'Bisavô/Bisavó' };
        case 'bisneto_bisneta':
        case 'bisneto(a)':
        case 'bisneto':
        case 'bisneta':
            return { person: nomeParente, type: 'Bisneto(a)', formattedType: 'Bisneto(a)' };
        // Tios-Avós & Sobrinhos-Netos
        case 'tio_avo_tia_avoa':
        case 'tio-avô/tia-avó':
        case 'tio-avô':
        case 'tia-avó':
            return { person: nomeParente, type: 'Tio-Avô/Tia-Avó', formattedType: 'Tio-Avô/Tia-Avó' };
        case 'sobrinho_neto_sobrinha_neta':
        case 'sobrinho-neto(a)':
        case 'sobrinho-neto':
        case 'sobrinha-neta':
            return { person: nomeParente, type: 'Sobrinho-Neto(a)', formattedType: 'Sobrinho-Neto(a)' };
        // Primos
        case 'primo_prima':
        case 'primo(a)':
        case 'primo':
        case 'prima':
            return { person: nomeParente, type: 'Primo(a)', formattedType: 'Primo(a)' };
        // Sogros & Genros/Noras
        case 'sogro_sogra':
        case 'sogro(a)':
        case 'sogro':
        case 'sogra':
            return { person: nomeParente, type: 'Sogro(a)', formattedType: 'Sogro(a)' };
        case 'genro_nora':
        case 'genro/nora':
        case 'genro':
        case 'nora':
            return { person: nomeParente, type: 'Genro/Nora', formattedType: 'Genro/Nora' };
        // Padrinhos & Afilhados
        case 'padrinho_madrinha':
        case 'padrinho/madrinha':
        case 'padrinho':
        case 'madrinha':
            return { person: nomeParente, type: 'Padrinho/Madrinha', formattedType: 'Padrinho/Madrinha' };
        case 'afilhado_afilhada':
        case 'afilhado(a)':
        case 'afilhado':
        case 'afilhada':
            return { person: nomeParente, type: 'Afilhado(a)', formattedType: 'Afilhado(a)' };
        // Guarda & Tutela
        case 'tutor_guardiao':
        case 'tutor(a)':
        case 'tutor':
        case 'tutora':
        case 'guardião':
            return { person: nomeParente, type: 'Tutor(a)', formattedType: 'Tutor(a)' };
        case 'tutelado_dependente':
        case 'tutelado(a)':
        case 'tutelado':
        case 'tutelada':
            return { person: nomeParente, type: 'Tutelado(a)', formattedType: 'Tutelado(a)' };
        // Responsável & Associado
        case 'responsavel':
        case 'responsável':
            return { person: nomeParente, type: 'Responsável', formattedType: 'Responsável' };
        case 'associado':
        case 'associada':
            return { person: nomeParente, type: 'Associado', formattedType: 'Associado' };
        // Profissional / PJ
        case 'empresa':
        case 'empregador':
            return { person: nomeParente, type: 'Empresa / Empregador', formattedType: 'Empresa / Empregador' };
        case 'colaborador':
        case 'colaboradora':
        case 'funcionario':
        case 'funcionaria':
            return { person: nomeParente, type: 'Colaborador', formattedType: 'Colaborador' };
        case 'socio_socia':
        case 'sócio(a)':
        case 'socio':
        case 'socia':
            return { person: nomeParente, type: 'partner', formattedType: 'Sócio(a)' };
        case 'representante_legal':
            return { person: nomeParente, type: 'Representante Legal', formattedType: 'Representante Legal' };
        case 'empresa_representada':
            return { person: nomeParente, type: 'Empresa Representada', formattedType: 'Empresa Representada' };
        // Amigos & Outros
        case 'amigo_amiga':
        case 'amigo(a)':
        case 'amigo':
        case 'amiga':
            return { person: nomeParente, type: 'friend', formattedType: 'Amigo(a)' };
        case 'outro':
        default:
            if (cleanObs) {
                return { person: nomeParente, type: cleanObs, formattedType: cleanObs };
            }
            return { person: nomeParente, type: 'relative', formattedType: 'Familiar' };
    }
};
/**
 * Converte um relation do Google Contacts para o tipo de vínculo do V&V
 */
export const mapearGoogleRelationParaTipoVinculo = (type, formattedType) => {
    const cleanType = (type || '').toLowerCase().trim();
    const cleanFormatted = (formattedType || '').toLowerCase().trim();
    // Pais & Filhos
    if (cleanType === 'father' ||
        cleanType === 'mother' ||
        cleanType === 'parent' ||
        cleanType.includes('pai') ||
        cleanType.includes('mãe') ||
        cleanType.includes('mae') ||
        cleanFormatted.includes('pai') ||
        cleanFormatted.includes('mãe') ||
        cleanFormatted.includes('mae')) {
        return { relationship_type: 'pai_mae' };
    }
    if (cleanType === 'child' || cleanType.includes('filh') || cleanFormatted.includes('filh')) {
        return { relationship_type: 'filho_filha' };
    }
    // Padrasto / Madrasta & Enteados
    if (cleanType.includes('padrast') || cleanType.includes('madrast') || cleanFormatted.includes('padrast') || cleanFormatted.includes('madrast')) {
        return { relationship_type: 'padrasto_madrasta' };
    }
    if (cleanType.includes('entead') || cleanFormatted.includes('entead')) {
        return { relationship_type: 'enteado_enteada' };
    }
    // Cônjuge & Compromissos
    if (cleanType === 'spouse' ||
        cleanType === 'domesticpartner' ||
        cleanType.includes('cônjuge') ||
        cleanType.includes('conjuge') ||
        cleanType.includes('espos') ||
        cleanType.includes('marido') ||
        cleanFormatted.includes('cônjuge') ||
        cleanFormatted.includes('conjuge') ||
        cleanFormatted.includes('espos') ||
        cleanFormatted.includes('marido')) {
        return { relationship_type: 'conjuge' };
    }
    if (cleanType.includes('noiv') || cleanFormatted.includes('noiv')) {
        return { relationship_type: 'noivo_noiva' };
    }
    if (cleanType.includes('namorad') || cleanFormatted.includes('namorad')) {
        return { relationship_type: 'namorado_namorada' };
    }
    // Irmãos & Cunhados
    if (cleanType === 'brother' ||
        cleanType === 'sister' ||
        cleanType.includes('irmã') ||
        cleanType.includes('irmao') ||
        cleanType.includes('irmão') ||
        cleanFormatted.includes('irmã') ||
        cleanFormatted.includes('irmao') ||
        cleanFormatted.includes('irmão')) {
        return { relationship_type: 'irmao_irma' };
    }
    if (cleanType.includes('cunhad') || cleanFormatted.includes('cunhad')) {
        return { relationship_type: 'cunhado_cunhada' };
    }
    // Tios-Avós & Sobrinhos-Netos (verificados antes de Tios e Sobrinhos para evitar match parcial)
    if (cleanType.includes('tio-avô') || cleanType.includes('tia-avó') || cleanType.includes('tio-avo') || cleanFormatted.includes('tio-avô') || cleanFormatted.includes('tia-avó')) {
        return { relationship_type: 'tio_avo_tia_avoa' };
    }
    if (cleanType.includes('sobrinho-neto') || cleanType.includes('sobrinha-neta') || cleanFormatted.includes('sobrinho-neto') || cleanFormatted.includes('sobrinha-neta')) {
        return { relationship_type: 'sobrinho_neto_sobrinha_neta' };
    }
    // Bisavós & Bisnetos (verificados antes de Avós e Netos)
    if (cleanType.includes('bisav') || cleanFormatted.includes('bisav')) {
        return { relationship_type: 'bisavo_bisavoa' };
    }
    if (cleanType.includes('bisnet') || cleanFormatted.includes('bisnet')) {
        return { relationship_type: 'bisneto_bisneta' };
    }
    // Tios & Sobrinhos
    if (cleanType.includes('tio') ||
        cleanType.includes('tia') ||
        cleanFormatted.includes('tio') ||
        cleanFormatted.includes('tia')) {
        return { relationship_type: 'tio_tia' };
    }
    if (cleanType.includes('sobrinh') || cleanFormatted.includes('sobrinh')) {
        return { relationship_type: 'sobrinho_sobrinha' };
    }
    // Primos
    if (cleanType.includes('prim') || cleanFormatted.includes('prim')) {
        return { relationship_type: 'primo_prima' };
    }
    // Avós & Netos
    if (cleanType.includes('avô') ||
        cleanType.includes('avó') ||
        cleanType.includes('avo') ||
        cleanFormatted.includes('avô') ||
        cleanFormatted.includes('avó') ||
        cleanFormatted.includes('avo')) {
        return { relationship_type: 'avo_avoa' };
    }
    if (cleanType.includes('net') || cleanFormatted.includes('net')) {
        return { relationship_type: 'neto_neta' };
    }
    // Sogros & Genros/Noras
    if (cleanType.includes('sogr') || cleanFormatted.includes('sogr')) {
        return { relationship_type: 'sogro_sogra' };
    }
    if (cleanType.includes('genr') ||
        cleanType.includes('nora') ||
        cleanFormatted.includes('genr') ||
        cleanFormatted.includes('nora')) {
        return { relationship_type: 'genro_nora' };
    }
    // Padrinhos & Afilhados
    if (cleanType.includes('padrinh') || cleanType.includes('madrinh') || cleanFormatted.includes('padrinh') || cleanFormatted.includes('madrinh')) {
        return { relationship_type: 'padrinho_madrinha' };
    }
    if (cleanType.includes('afilhad') || cleanFormatted.includes('afilhad')) {
        return { relationship_type: 'afilhado_afilhada' };
    }
    // Tutores & Tutelados
    if (cleanType.includes('tutor') || cleanType.includes('guardi') || cleanFormatted.includes('tutor') || cleanFormatted.includes('guardi')) {
        return { relationship_type: 'tutor_guardiao' };
    }
    if (cleanType.includes('tutelad') || cleanFormatted.includes('tutelad')) {
        return { relationship_type: 'tutelado_dependente' };
    }
    // Responsável & Associado
    if (cleanType.includes('respons') || cleanFormatted.includes('respons')) {
        return { relationship_type: 'responsavel' };
    }
    if (cleanType.includes('associad') || cleanFormatted.includes('associad')) {
        return { relationship_type: 'associado' };
    }
    // Amigos & Sócios
    if (cleanType.includes('amig') || cleanFormatted.includes('amig')) {
        return { relationship_type: 'amigo_amiga' };
    }
    if (cleanType === 'partner' || cleanType.includes('sóci') || cleanType.includes('soci') || cleanFormatted.includes('soci')) {
        return { relationship_type: 'socio_socia' };
    }
    // Profissional / PJ
    if (cleanType.includes('colaborador') || cleanFormatted.includes('colaborador') || cleanType.includes('funcion') || cleanFormatted.includes('funcion')) {
        return { relationship_type: 'colaborador' };
    }
    if (cleanType.includes('empregador') || cleanFormatted.includes('empregador') || cleanType.includes('empresa') || cleanFormatted.includes('empresa')) {
        return { relationship_type: 'empresa' };
    }
    if (cleanType.includes('representante') || cleanFormatted.includes('representante')) {
        return { relationship_type: 'representante_legal' };
    }
    return { relationship_type: 'outro', notes: formattedType || type };
};
/**
 * Separa de forma inteligente a rua/logradouro, número e complemento de um endereço vindo do Google Contacts
 */
export const extrairLogradouroNumeroComplemento = (rawStreet) => {
    if (!rawStreet) {
        return { logradouro: '', numero: '', complemento: '' };
    }
    const text = rawStreet.trim();
    // 1. Padrão: "123, Rua X" ou "123 Rua X" ou "S/N, Rua X" ou "SN Rua X" (Número no início)
    const padraoNumeroNoInicio = /^(\d+[A-Za-z]?|S\/N|SN|KM\s*\d+)\s*[,-\s]\s*(.+)$/i;
    const matchInicio = text.match(padraoNumeroNoInicio);
    if (matchInicio) {
        let num = matchInicio[1].toUpperCase().trim();
        if (num === 'SN')
            num = 'S/N';
        const resto = matchInicio[2].trim();
        const partes = resto.split(/\s*[-–—,]\s*/);
        const logradouro = partes[0] ? partes[0].trim() : resto;
        const complemento = partes.length > 1 ? partes.slice(1).join(', ').trim() : '';
        return { logradouro, numero: num, complemento };
    }
    // 2. Padrão clássico: "Rua X, 123" ou "Rua X, nº 123" ou "Rua X, S/N" ou "Rua X, 123 - Apto 4"
    const partesVirgula = text.split(/\s*[,]\s*/);
    if (partesVirgula.length >= 2) {
        const primeiraParte = partesVirgula[0].trim();
        const segundaParte = partesVirgula[1].trim();
        const matchSegunda = segundaParte.match(/^(?:n[ºo°.]?\s*|num\.?\s*|n\s+)?(\d+[A-Za-z]?|s\/n|sn|km\s*\d+|lote\s*\d+|qd\.?\s*\d+)(.*)$/i);
        if (matchSegunda) {
            const logradouro = primeiraParte;
            let num = matchSegunda[1].trim().toUpperCase();
            if (num === 'SN')
                num = 'S/N';
            const sobra = matchSegunda[2].trim();
            const outrasPartes = partesVirgula.slice(2);
            if (sobra)
                outrasPartes.unshift(sobra.replace(/^[\s,-]+/, ''));
            const complemento = outrasPartes.filter(Boolean).join(', ').trim();
            return { logradouro, numero: num, complemento };
        }
    }
    // 3. Padrão: "Rua das Flores 123" ou "Rua das Flores 123 - Bloco B" (Número no final sem vírgula)
    const padraoNumeroNoFim = /^(.+?)\s+(?:n[ºo°.]?\s*)?(\d+[A-Za-z]?|S\/N|SN)(?:\s*[-–—,]\s*(.*))?$/i;
    const matchFim = text.match(padraoNumeroNoFim);
    if (matchFim) {
        const parteNome = matchFim[1].trim();
        let num = matchFim[2].trim().toUpperCase();
        if (num === 'SN')
            num = 'S/N';
        const comp = matchFim[3] ? matchFim[3].trim() : '';
        const ehTipoLogradouroSimples = /^(rua|av|avenida|alameda|travessa|rodovia|pra[cç]a|estrada|sitio|chacara|fazenda)$/i.test(parteNome);
        if (!ehTipoLogradouroSimples) {
            return { logradouro: parteNome, numero: num, complemento: comp };
        }
    }
    // 4. Se houver hífen: "Rua X - 123" ou "Rua X - S/N"
    const partesHifen = text.split(/\s*[-–—]\s*/);
    if (partesHifen.length >= 2) {
        const primeira = partesHifen[0].trim();
        const segunda = partesHifen[1].trim();
        const matchNum = segunda.match(/^(?:n[ºo°.]?\s*)?(\d+[A-Za-z]?|s\/n|sn)(.*)$/i);
        if (matchNum) {
            let num = matchNum[1].trim().toUpperCase();
            if (num === 'SN')
                num = 'S/N';
            const restoComp = (matchNum[2] ? matchNum[2].trim() + ' ' : '') + partesHifen.slice(2).join(' - ');
            return { logradouro: primeira, numero: num, complemento: restoComp.trim() };
        }
    }
    return { logradouro: text, numero: '', complemento: '' };
};
/**
 * Extrai o caminho relativo no bucket de storage a partir de URL pública ou path
 */
export const extrairCaminhoArquivoStorage = (urlOuPath) => {
    if (!urlOuPath)
        return null;
    if (urlOuPath.startsWith('http')) {
        const marker = '/avatars/';
        const idx = urlOuPath.indexOf(marker);
        if (idx !== -1) {
            return urlOuPath.substring(idx + marker.length).split('?')[0];
        }
        return null;
    }
    return urlOuPath;
};
/**
 * Helper para baixar foto do Google com tripla camada de fallback (CORS / Referer / Canvas)
 */
export const baixarFotoGoogleBlob = async (photoUrl, token) => {
    // 1. Tenta fetch simples com referrerPolicy: 'no-referrer' (evita bloqueio 403 por referer e preflight)
    try {
        const res = await fetch(photoUrl, {
            referrerPolicy: 'no-referrer',
        });
        if (res.ok) {
            const blob = await res.blob();
            if (blob && blob.size > 0) {
                return blob;
            }
        }
    }
    catch (e) {
        console.warn('Fetch direto sem referer falhou, tentando com token...', e);
    }
    // 2. Tenta fetch com access_token como parâmetro de URL e sem referer
    if (token) {
        try {
            const sep = photoUrl.includes('?') ? '&' : '?';
            const urlComToken = `${photoUrl}${sep}access_token=${token}`;
            const resToken = await fetch(urlComToken, {
                referrerPolicy: 'no-referrer',
            });
            if (resToken.ok) {
                const blobToken = await resToken.blob();
                if (blobToken && blobToken.size > 0) {
                    return blobToken;
                }
            }
        }
        catch (eToken) {
            console.warn('Fetch com token falhou, tentando fallback via Canvas HTML5...', eToken);
        }
    }
    // 3. Fallback via Image element com referrerPolicy no-referrer + Canvas
    try {
        return await new Promise((resolve, reject) => {
            const img = new window.Image();
            img.crossOrigin = 'anonymous';
            img.referrerPolicy = 'no-referrer';
            img.onload = () => {
                try {
                    const canvas = document.createElement('canvas');
                    canvas.width = img.naturalWidth || img.width || 200;
                    canvas.height = img.naturalHeight || img.height || 200;
                    const ctx = canvas.getContext('2d');
                    if (!ctx) {
                        reject(new Error('Falha ao criar contexto 2D do Canvas'));
                        return;
                    }
                    ctx.drawImage(img, 0, 0);
                    canvas.toBlob(blob => {
                        if (blob && blob.size > 0) {
                            resolve(blob);
                        }
                        else {
                            reject(new Error('Canvas retornou blob inválido'));
                        }
                    }, 'image/jpeg', 0.92);
                }
                catch (err) {
                    reject(err);
                }
            };
            img.onerror = () => {
                reject(new Error('Elemento de imagem não pôde carregar o arquivo do Google'));
            };
            img.src = photoUrl;
        });
    }
    catch (errCanvas) {
        console.warn('Fallback via Canvas também falhou:', errCanvas);
        return null;
    }
};
export const googleContactsService = {
    /**
     * Helper para requisições fetch com retry automático em caso de erro 429 (Too Many Requests)
     */
    async fetchWithRetry(url, options, maxRetries = 6, initialDelay = 1000, onRetry) {
        let delay = initialDelay;
        for (let i = 0; i < maxRetries; i++) {
            try {
                const res = await fetch(url, options);
                if (res.status === 429) {
                    const waitSec = Math.round(delay / 1000);
                    const msg = `[Google API Quota] Limite de requisições atingido (429). Aguardando ${waitSec}s antes de tentar novamente (tentativa ${i + 1}/${maxRetries})...`;
                    console.warn(msg);
                    if (onRetry)
                        onRetry(msg);
                    await new Promise(resolve => setTimeout(resolve, delay));
                    delay *= 2; // Backoff exponencial
                    continue;
                }
                return res;
            }
            catch (err) {
                if (i === maxRetries - 1)
                    throw err;
                const waitSec = Math.round(delay / 1000);
                const msg = `[Google API Conexão] Falha de rede: ${err.message}. Retentando em ${waitSec}s...`;
                console.warn(msg);
                if (onRetry)
                    onRetry(msg);
                await new Promise(resolve => setTimeout(resolve, delay));
                delay *= 2;
            }
        }
        return fetch(url, options);
    },
    /**
     * Carrega o script oficial do Google Identity Services (GSI) dinamicamente
     */
    loadGsiScript() {
        return new Promise((resolve, reject) => {
            if (window.google?.accounts?.oauth2) {
                resolve();
                return;
            }
            const scripts = document.getElementsByTagName("script");
            for (let i = 0; i < scripts.length; i++) {
                if (scripts[i].src === "https://accounts.google.com/gsi/client") {
                    resolve();
                    return;
                }
            }
            const script = document.createElement("script");
            script.src = "https://accounts.google.com/gsi/client";
            script.async = true;
            script.defer = true;
            script.onload = () => {
                if (window.google?.accounts?.oauth2) {
                    resolve();
                }
                else {
                    reject(new Error("SDK do Google carregado, mas objeto oauth2 não encontrado."));
                }
            };
            script.onerror = () => {
                reject(new Error("Falha ao carregar o script do Google Identity Services."));
            };
            document.head.appendChild(script);
        });
    },
    /**
     * Inicia o fluxo de obtenção do Access Token do Google via pop-up
     */
    obterAccessToken(clientId) {
        return new Promise((resolve, reject) => {
            try {
                const client = window.google.accounts.oauth2.initTokenClient({
                    client_id: clientId,
                    scope: "https://www.googleapis.com/auth/contacts",
                    callback: (response) => {
                        if (response.error) {
                            reject(response);
                        }
                        else if (response.access_token) {
                            resolve(response.access_token);
                        }
                        else {
                            reject(new Error("Nenhum token de acesso foi retornado."));
                        }
                    },
                    error_callback: (err) => {
                        reject(err);
                    }
                });
                client.requestAccessToken();
            }
            catch (err) {
                reject(err);
            }
        });
    },
    /**
     * Obtém ou cria o grupo de contatos "V&V" no Google Contacts
     */
    async obterOuCriarGrupoVV(accessToken, onRetry) {
        const resList = await googleContactsService.fetchWithRetry("https://people.googleapis.com/v1/contactGroups?pageSize=100", {
            headers: { Authorization: `Bearer ${accessToken}` }
        }, 6, 1000, onRetry);
        if (!resList.ok) {
            throw new Error(`Erro ao listar grupos de contatos: ${resList.statusText}`);
        }
        const dataList = await resList.json();
        const grupos = dataList.contactGroups || [];
        const grupoExistente = grupos.find((g) => g.formattedName === "V&V" || g.name === "V&V" || g.formattedName === "Vai & Volta");
        if (grupoExistente) {
            return grupoExistente.resourceName;
        }
        const resCreate = await googleContactsService.fetchWithRetry("https://people.googleapis.com/v1/contactGroups", {
            method: "POST",
            headers: {
                Authorization: `Bearer ${accessToken}`,
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                contactGroup: { name: "V&V" }
            })
        }, 6, 1000, onRetry);
        if (!resCreate.ok) {
            throw new Error(`Erro ao criar o grupo de contatos V&V: ${resCreate.statusText}`);
        }
        const dataCreate = await resCreate.json();
        return dataCreate.resourceName;
    },
    /**
     * Lista todos os contatos do Google Contacts do usuário com campos corporativos e suporte a syncToken
     */
    async listarContatosGoogle(accessToken, options) {
        const contatos = [];
        let pageToken = null;
        let nextSyncToken = undefined;
        const opts = typeof options === 'function' ? { onRetry: options } : options;
        const onRetry = opts?.onRetry;
        const personFields = "names,photos,emailAddresses,phoneNumbers,memberships,biographies,birthdays,addresses,urls,relations,organizations,userDefined,nicknames";
        do {
            let url = `https://people.googleapis.com/v1/people/me/connections?pageSize=1000&personFields=${personFields}&requestSyncToken=true`;
            if (pageToken) {
                url += `&pageToken=${pageToken}`;
            }
            else if (opts?.syncToken) {
                url += `&syncToken=${encodeURIComponent(opts.syncToken)}`;
            }
            const res = await googleContactsService.fetchWithRetry(url, {
                headers: { Authorization: `Bearer ${accessToken}` }
            }, 6, 1000, onRetry);
            if (!res.ok) {
                // Se syncToken expirou (400 / 410), limpa e tenta full sync
                if ((res.status === 400 || res.status === 410) && opts?.syncToken) {
                    console.warn('SyncToken expirado no Google, realizando sincronização completa...');
                    return googleContactsService.listarContatosGoogle(accessToken, { onRetry });
                }
                throw new Error(`Erro ao baixar contatos do Google: ${res.statusText}`);
            }
            const data = await res.json();
            const connections = data.connections || [];
            nextSyncToken = data.nextSyncToken;
            for (const person of connections) {
                const resourceName = person.resourceName;
                const etag = person.etag;
                const names = person.names || [];
                const displayName = names[0]?.displayName || "";
                const nicknames = person.nicknames || [];
                const nickname = nicknames[0]?.value || "";
                const photos = person.photos || [];
                let hasPhoto = false;
                let photoUrl = undefined;
                if (photos.length > 0) {
                    hasPhoto = !photos[0].default;
                    photoUrl = photos[0].url;
                }
                const emails = (person.emailAddresses || [])
                    .map((e) => e.value)
                    .filter((v) => !!v);
                const phones = (person.phoneNumbers || [])
                    .map((p) => p.value)
                    .filter((v) => !!v);
                const urls = person.urls || [];
                const socialProfiles = [];
                urls.forEach((u) => {
                    const val = u.value || "";
                    if (val.toLowerCase().includes("instagram.com/")) {
                        const parts = val.split("instagram.com/");
                        if (parts.length > 1) {
                            const username = parts[1].split("/")[0].split("?")[0].replace("@", "").trim();
                            if (username) {
                                socialProfiles.push({
                                    value: username,
                                    service: 'Instagram',
                                    type: 'Instagram',
                                    url: val
                                });
                            }
                        }
                    }
                });
                const relations = (person.relations || []).map((r) => ({
                    person: r.person || '',
                    type: r.type || 'relative',
                    formattedType: r.formattedType || r.type
                }));
                const organizations = (person.organizations || []).map((o) => ({
                    name: o.name,
                    title: o.title,
                    department: o.department,
                    jobDescription: o.jobDescription
                }));
                const userDefined = (person.userDefined || []).map((ud) => ({
                    key: ud.key,
                    value: ud.value
                }));
                const group_ids = (person.memberships || [])
                    .filter((m) => !!m.contactGroupMembership)
                    .map((m) => m.contactGroupMembership.contactGroupResourceName);
                contatos.push({
                    resourceName,
                    etag,
                    name: displayName,
                    norm_name: normalizarNome(displayName),
                    nickname,
                    has_photo: hasPhoto,
                    photo_url: photoUrl,
                    emails,
                    phones,
                    group_ids,
                    relations,
                    organizations,
                    userDefined,
                    addresses: person.addresses || [],
                    birthdays: person.birthdays || [],
                    urls,
                    socialProfiles,
                    raw: person
                });
            }
            pageToken = data.nextPageToken || null;
        } while (pageToken);
        contatos.nextSyncToken = nextSyncToken;
        return contatos;
    },
    /**
     * Cria contatos no Google em lote (máximo de 200 por requisição)
     */
    async criarContatosEmLote(accessToken, contatos, onRetry) {
        const batchSize = 200;
        for (let i = 0; i < contatos.length; i += batchSize) {
            const batch = contatos.slice(i, i + batchSize);
            const body = {
                readMask: "names,emailAddresses,phoneNumbers,relations,nicknames,userDefined,memberships,biographies,birthdays,addresses,organizations",
                contacts: batch.map(c => ({ contactPerson: c }))
            };
            const res = await googleContactsService.fetchWithRetry("https://people.googleapis.com/v1/people:batchCreateContacts", {
                method: "POST",
                headers: {
                    Authorization: `Bearer ${accessToken}`,
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(body)
            }, 6, 1000, onRetry);
            if (!res.ok) {
                const errorText = await res.text();
                throw new Error(`Erro ao criar lote de contatos no Google: ${res.statusText} - ${errorText}`);
            }
        }
    },
    /**
     * Atualiza contatos no Google em lote com fallback para atualização unitária em caso de erro 400
     */
    async atualizarContatosEmLote(accessToken, contatos, onRetry) {
        const batchSize = 200;
        const updateMask = "names,emailAddresses,phoneNumbers,biographies,birthdays,addresses,memberships,urls,relations,organizations,userDefined,nicknames";
        for (let i = 0; i < contatos.length; i += batchSize) {
            const batch = contatos.slice(i, i + batchSize);
            const contactsPayload = {};
            batch.forEach(c => {
                const { resourceName, ...copy } = c;
                contactsPayload[resourceName] = copy;
            });
            const body = {
                contacts: contactsPayload,
                updateMask,
                readMask: "names"
            };
            const res = await googleContactsService.fetchWithRetry("https://people.googleapis.com/v1/people:batchUpdateContacts", {
                method: "POST",
                headers: {
                    Authorization: `Bearer ${accessToken}`,
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(body)
            }, 6, 1000, onRetry);
            if (!res.ok) {
                // Se for erro de validação/concorrência (400), tenta individualmente para não perder o lote todo
                if (res.status === 400) {
                    console.warn(`[Google API] Falha no lote de atualização (400). Tentando processar individualmente os ${batch.length} contatos deste lote...`);
                    if (onRetry)
                        onRetry(`[AVISO] Falha no lote de atualização (400). Sincronizando individualmente os contatos deste lote para isolar o erro...`);
                    for (const c of batch) {
                        const singlePayload = {};
                        const { resourceName, ...copy } = c;
                        singlePayload[resourceName] = copy;
                        const singleBody = {
                            contacts: singlePayload,
                            updateMask,
                            readMask: "names"
                        };
                        try {
                            const nameText = copy.names?.[0]?.displayName || "Sem nome";
                            const singleRes = await googleContactsService.fetchWithRetry("https://people.googleapis.com/v1/people:batchUpdateContacts", {
                                method: "POST",
                                headers: {
                                    Authorization: `Bearer ${accessToken}`,
                                    "Content-Type": "application/json"
                                },
                                body: JSON.stringify(singleBody)
                            }, 3, 500, onRetry);
                            if (!singleRes.ok) {
                                const singleErrText = await singleRes.text();
                                console.error(`[Google API] Falha ao atualizar contato individual "${nameText}" (${resourceName}): ${singleRes.statusText} - ${singleErrText}`);
                                if (onRetry)
                                    onRetry(`[ERRO] Falha ao atualizar "${nameText}" (${resourceName}): ${singleRes.statusText}`);
                            }
                        }
                        catch (singleErr) {
                            console.error(`[Google API] Erro ao atualizar contato individual (${resourceName}): ${singleErr.message}`);
                        }
                    }
                    continue;
                }
                const errorText = await res.text();
                throw new Error(`Erro ao atualizar lote de contatos no Google: ${res.statusText} - ${errorText}`);
            }
        }
    },
    /**
     * Remove contatos no Google em lote
     */
    async deletarContatosEmLote(accessToken, resourceNames, onRetry) {
        if (resourceNames.length === 0)
            return;
        const batchSize = 100;
        for (let i = 0; i < resourceNames.length; i += batchSize) {
            const batch = resourceNames.slice(i, i + batchSize);
            const body = { resourceNames: batch };
            const res = await googleContactsService.fetchWithRetry("https://people.googleapis.com/v1/people:batchDeleteContacts", {
                method: "POST",
                headers: {
                    Authorization: `Bearer ${accessToken}`,
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(body)
            }, 6, 1000, onRetry);
            if (!res.ok) {
                const errorText = await res.text();
                throw new Error(`Erro ao excluir lote de contatos no Google: ${res.statusText} - ${errorText}`);
            }
        }
    },
    /**
     * Atualiza a foto de um contato enviando os bytes convertidos em Base64
     */
    async atualizarFotoContato(accessToken, resourceName, avatarUrl, onRetry) {
        try {
            // 1. Baixar a imagem da URL
            const imgRes = await fetch(avatarUrl);
            if (!imgRes.ok)
                return false;
            const blob = await imgRes.blob();
            // 2. Converter Blob em Base64 string
            const base64Data = await new Promise((resolve, reject) => {
                const reader = new FileReader();
                reader.onloadend = () => {
                    const base64 = reader.result.split(",")[1];
                    resolve(base64);
                };
                reader.onerror = reject;
                reader.readAsDataURL(blob);
            });
            // 3. Fazer requisição para a People API do Google
            const url = `https://people.googleapis.com/v1/${resourceName}:updateContactPhoto`;
            const res = await googleContactsService.fetchWithRetry(url, {
                method: "PATCH",
                headers: {
                    Authorization: `Bearer ${accessToken}`,
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    photoBytes: base64Data
                })
            }, 6, 1000, onRetry);
            return res.ok;
        }
        catch (error) {
            console.error(`Erro ao atualizar foto de ${resourceName}:`, error);
            return false;
        }
    },
    /**
     * Remove a foto de um contato no Google
     */
    async deletarFotoContato(accessToken, resourceName, onRetry) {
        try {
            const url = `https://people.googleapis.com/v1/${resourceName}:deleteContactPhoto`;
            const res = await googleContactsService.fetchWithRetry(url, {
                method: "DELETE",
                headers: {
                    Authorization: `Bearer ${accessToken}`
                }
            }, 6, 1000, onRetry);
            return res.ok;
        }
        catch (error) {
            console.error(`Erro ao deletar foto de ${resourceName}:`, error);
            return false;
        }
    },
    /**
     * Obtém a versão mais recente de uma lista de contatos para obter os etags atuais
     */
    async obterEtagsAtuais(accessToken, resourceNames, onRetry) {
        if (resourceNames.length === 0)
            return {};
        const results = {};
        const batchSize = 50;
        const personFields = "names,emailAddresses,phoneNumbers,memberships,biographies,birthdays,addresses,urls,metadata,relations,organizations,userDefined,nicknames";
        for (let i = 0; i < resourceNames.length; i += batchSize) {
            const batch = resourceNames.slice(i, i + batchSize);
            const params = batch.map(rn => `resourceNames=${encodeURIComponent(rn)}`).join('&');
            const url = `https://people.googleapis.com/v1/people:batchGet?${params}&personFields=${personFields}`;
            const res = await googleContactsService.fetchWithRetry(url, {
                headers: { Authorization: `Bearer ${accessToken}` }
            }, 6, 1000, onRetry);
            if (!res.ok) {
                const errorText = await res.text();
                throw new Error(`Erro ao obter etags atuais no Google: ${res.statusText} - ${errorText}`);
            }
            const data = await res.json();
            const responses = data.responses || [];
            responses.forEach((r) => {
                const person = r.person;
                if (person && person.resourceName) {
                    const urls = person.urls || [];
                    const socialProfiles = [];
                    urls.forEach((u) => {
                        const val = u.value || "";
                        if (val.toLowerCase().includes("instagram.com/")) {
                            const parts = val.split("instagram.com/");
                            if (parts.length > 1) {
                                const username = parts[1].split("/")[0].split("?")[0].replace("@", "").trim();
                                if (username) {
                                    socialProfiles.push({
                                        value: username,
                                        service: 'Instagram',
                                        type: 'Instagram',
                                        url: val
                                    });
                                }
                            }
                        }
                    });
                    person.socialProfiles = socialProfiles;
                    results[person.resourceName] = {
                        etag: person.etag,
                        raw: person
                    };
                }
            });
            if (i + batchSize < resourceNames.length) {
                await new Promise(resolve => setTimeout(resolve, 200));
            }
        }
        return results;
    }
};
//# sourceMappingURL=googleContactsService.js.map