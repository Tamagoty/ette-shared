// src/utils/relacionamentosUtils.ts
export const TIPOS_RELACIONAMENTO = [
    // Pais & Filhos
    {
        value: 'pai_mae',
        label: 'Pai / Mãe',
        reciprocalValue: 'filho_filha',
        reciprocalLabel: 'Filho / Filha',
        icon: '👨‍👩‍👧',
        category: 'Pais & Filhos',
    },
    {
        value: 'filho_filha',
        label: 'Filho / Filha',
        reciprocalValue: 'pai_mae',
        reciprocalLabel: 'Pai / Mãe',
        icon: '👶',
        category: 'Pais & Filhos',
    },
    // Padrasto & Enteados
    {
        value: 'padrasto_madrasta',
        label: 'Padrasto / Madrasta',
        reciprocalValue: 'enteado_enteada',
        reciprocalLabel: 'Enteado / Enteada',
        icon: '🧑‍🍼',
        category: 'Padrasto & Enteados',
    },
    {
        value: 'enteado_enteada',
        label: 'Enteado / Enteada',
        reciprocalValue: 'padrasto_madrasta',
        reciprocalLabel: 'Padrasto / Madrasta',
        icon: '🧒',
        category: 'Padrasto & Enteados',
    },
    // Cônjuge & Compromissos
    {
        value: 'conjuge',
        label: 'Cônjuge / Esposo(a)',
        reciprocalValue: 'conjuge',
        reciprocalLabel: 'Cônjuge / Esposo(a)',
        icon: '💍',
        category: 'Cônjuge & Compromissos',
    },
    {
        value: 'noivo_noiva',
        label: 'Noivo / Noiva',
        reciprocalValue: 'noivo_noiva',
        reciprocalLabel: 'Noivo / Noiva',
        icon: '💎',
        category: 'Cônjuge & Compromissos',
    },
    {
        value: 'namorado_namorada',
        label: 'Namorado / Namorada',
        reciprocalValue: 'namorado_namorada',
        reciprocalLabel: 'Namorado / Namorada',
        icon: '❤️',
        category: 'Cônjuge & Compromissos',
    },
    // Irmãos & Cunhados
    {
        value: 'irmao_irma',
        label: 'Irmão / Irmã',
        reciprocalValue: 'irmao_irma',
        reciprocalLabel: 'Irmão / Irmã',
        icon: '👥',
        category: 'Irmãos & Cunhados',
    },
    {
        value: 'cunhado_cunhada',
        label: 'Cunhado / Cunhada',
        reciprocalValue: 'cunhado_cunhada',
        reciprocalLabel: 'Cunhado / Cunhada',
        icon: '🤝',
        category: 'Irmãos & Cunhados',
    },
    // Tios & Sobrinhos
    {
        value: 'tio_tia',
        label: 'Tio / Tia',
        reciprocalValue: 'sobrinho_sobrinha',
        reciprocalLabel: 'Sobrinho / Sobrinha',
        icon: '🏡',
        category: 'Tios & Sobrinhos',
    },
    {
        value: 'sobrinho_sobrinha',
        label: 'Sobrinho / Sobrinha',
        reciprocalValue: 'tio_tia',
        reciprocalLabel: 'Tio / Tia',
        icon: '🏡',
        category: 'Tios & Sobrinhos',
    },
    // Avós & Netos
    {
        value: 'avo_avoa',
        label: 'Avô / Avó',
        reciprocalValue: 'neto_neta',
        reciprocalLabel: 'Neto / Neta',
        icon: '👴',
        category: 'Avós & Netos',
    },
    {
        value: 'neto_neta',
        label: 'Neto / Neta',
        reciprocalValue: 'avo_avoa',
        reciprocalLabel: 'Avô / Avó',
        icon: '🧒',
        category: 'Avós & Netos',
    },
    // Bisavós & Bisnetos
    {
        value: 'bisavo_bisavoa',
        label: 'Bisavô / Bisavó',
        reciprocalValue: 'bisneto_bisneta',
        reciprocalLabel: 'Bisneto / Bisneta',
        icon: '👵',
        category: 'Bisavós & Bisnetos',
    },
    {
        value: 'bisneto_bisneta',
        label: 'Bisneto / Bisneta',
        reciprocalValue: 'bisavo_bisavoa',
        reciprocalLabel: 'Bisavô / Bisavó',
        icon: '👶',
        category: 'Bisavós & Bisnetos',
    },
    // Tios-Avós & Sobrinhos-Netos
    {
        value: 'tio_avo_tia_avoa',
        label: 'Tio-Avô / Tia-Avó',
        reciprocalValue: 'sobrinho_neto_sobrinha_neta',
        reciprocalLabel: 'Sobrinho-Neto / Sobrinha-Neta',
        icon: '🌾',
        category: 'Tios-Avós & Sobrinhos-Netos',
    },
    {
        value: 'sobrinho_neto_sobrinha_neta',
        label: 'Sobrinho-Neto / Sobrinha-Neta',
        reciprocalValue: 'tio_avo_tia_avoa',
        reciprocalLabel: 'Tio-Avô / Tia-Avó',
        icon: '🌱',
        category: 'Tios-Avós & Sobrinhos-Netos',
    },
    // Primos
    {
        value: 'primo_prima',
        label: 'Primo / Prima',
        reciprocalValue: 'primo_prima',
        reciprocalLabel: 'Primo / Prima',
        icon: '🤝',
        category: 'Primos',
    },
    // Sogros & Genros
    {
        value: 'sogro_sogra',
        label: 'Sogro / Sogra',
        reciprocalValue: 'genro_nora',
        reciprocalLabel: 'Genro / Nora',
        icon: '🏠',
        category: 'Sogros & Genros',
    },
    {
        value: 'genro_nora',
        label: 'Genro / Nora',
        reciprocalValue: 'sogro_sogra',
        reciprocalLabel: 'Sogro / Sogra',
        icon: '🏠',
        category: 'Sogros & Genros',
    },
    // Padrinhos & Afilhados
    {
        value: 'padrinho_madrinha',
        label: 'Padrinho / Madrinha',
        reciprocalValue: 'afilhado_afilhada',
        reciprocalLabel: 'Afilhado / Afilhada',
        icon: '✨',
        category: 'Padrinhos & Afilhados',
    },
    {
        value: 'afilhado_afilhada',
        label: 'Afilhado / Afilhada',
        reciprocalValue: 'padrinho_madrinha',
        reciprocalLabel: 'Padrinho / Madrinha',
        icon: '⭐',
        category: 'Padrinhos & Afilhados',
    },
    // Guarda & Tutela
    {
        value: 'tutor_guardiao',
        label: 'Tutor / Guardião',
        reciprocalValue: 'tutelado_dependente',
        reciprocalLabel: 'Tutelado / Dependente',
        icon: '🛡️',
        category: 'Guarda & Tutela',
    },
    {
        value: 'tutelado_dependente',
        label: 'Tutelado / Dependente',
        reciprocalValue: 'tutor_guardiao',
        reciprocalLabel: 'Tutor / Guardião',
        icon: '🐣',
        category: 'Guarda & Tutela',
    },
    {
        value: 'responsavel',
        label: 'Responsável',
        reciprocalValue: 'associado',
        reciprocalLabel: 'Associado',
        icon: '👤',
        category: 'Guarda & Tutela',
    },
    {
        value: 'associado',
        label: 'Associado',
        reciprocalValue: 'responsavel',
        reciprocalLabel: 'Responsável',
        icon: '👥',
        category: 'Guarda & Tutela',
    },
    // Profissional / PJ
    {
        value: 'empresa',
        label: 'Empresa / Empregador',
        reciprocalValue: 'colaborador',
        reciprocalLabel: 'Colaborador / Funcionário',
        icon: '🏢',
        category: 'Profissional / PJ',
    },
    {
        value: 'colaborador',
        label: 'Colaborador / Funcionário',
        reciprocalValue: 'empresa',
        reciprocalLabel: 'Empresa / Empregador',
        icon: '💼',
        category: 'Profissional / PJ',
    },
    {
        value: 'socio_socia',
        label: 'Sócio(a) / Parceiro(a)',
        reciprocalValue: 'socio_socia',
        reciprocalLabel: 'Sócio(a) / Parceiro(a)',
        icon: '🤝',
        category: 'Profissional / PJ',
    },
    {
        value: 'representante_legal',
        label: 'Representante Legal',
        reciprocalValue: 'empresa_representada',
        reciprocalLabel: 'Empresa Representada',
        icon: '📋',
        category: 'Profissional / PJ',
    },
    {
        value: 'empresa_representada',
        label: 'Empresa Representada',
        reciprocalValue: 'representante_legal',
        reciprocalLabel: 'Representante Legal',
        icon: '🏢',
        category: 'Profissional / PJ',
    },
    // Amigos & Outros
    {
        value: 'amigo_amiga',
        label: 'Amigo(a) / Aliado(a)',
        reciprocalValue: 'amigo_amiga',
        reciprocalLabel: 'Amigo(a) / Aliado(a)',
        icon: '🫂',
        category: 'Amigos & Outros',
    },
    {
        value: 'outro',
        label: 'Outro Vínculo / Familiar',
        reciprocalValue: 'outro',
        reciprocalLabel: 'Outro Vínculo / Familiar',
        icon: '🔗',
        category: 'Amigos & Outros',
    },
];
export const CATEGORIAS_ORDENADAS = [
    'Pais & Filhos',
    'Padrasto & Enteados',
    'Cônjuge & Compromissos',
    'Irmãos & Cunhados',
    'Tios & Sobrinhos',
    'Avós & Netos',
    'Bisavós & Bisnetos',
    'Tios-Avós & Sobrinhos-Netos',
    'Primos',
    'Sogros & Genros',
    'Padrinhos & Afilhados',
    'Guarda & Tutela',
    'Profissional / PJ',
    'Amigos & Outros'
];
/** Normaliza strings antigas gravadas como "Pai/Mãe", "Filho(a)", etc. para as chaves padrão */
export const normalizarChaveRelacionamento = (tipo) => {
    if (!tipo)
        return 'outro';
    const clean = tipo.toLowerCase().trim();
    // Mapeamentos de compatibilidade com valores legados
    if (clean === 'pai_mae' || clean === 'pai/mãe' || clean === 'pai/mae' || clean === 'pai' || clean === 'mãe' || clean === 'mae')
        return 'pai_mae';
    if (clean === 'filho_filha' || clean === 'filho(a)' || clean === 'filho' || clean === 'filha')
        return 'filho_filha';
    if (clean === 'padrasto_madrasta' || clean === 'padrasto/madrasta' || clean === 'padrasto' || clean === 'madrasta')
        return 'padrasto_madrasta';
    if (clean === 'enteado_enteada' || clean === 'enteado(a)' || clean === 'enteado' || clean === 'enteada')
        return 'enteado_enteada';
    if (clean === 'conjuge' || clean === 'cônjuge' || clean.includes('espos') || clean.includes('marido') || clean.includes('companheir'))
        return 'conjuge';
    if (clean === 'noivo_noiva' || clean === 'noivo(a)' || clean === 'noivo' || clean === 'noiva')
        return 'noivo_noiva';
    if (clean === 'namorado_namorada' || clean === 'namorado(a)' || clean === 'namorado' || clean === 'namorada')
        return 'namorado_namorada';
    if (clean === 'irmao_irma' || clean === 'irmão/irmã' || clean === 'irmao/irma' || clean === 'irmão' || clean === 'irma' || clean.includes('meio-irm'))
        return 'irmao_irma';
    if (clean === 'cunhado_cunhada' || clean === 'cunhado/cunhada' || clean === 'cunhado(a)' || clean === 'cunhado' || clean === 'cunhada')
        return 'cunhado_cunhada';
    if (clean === 'tio_tia' || clean === 'tio(a)' || clean === 'tio' || clean === 'tia')
        return 'tio_tia';
    if (clean === 'sobrinho_sobrinha' || clean === 'sobrinho(a)' || clean === 'sobrinho' || clean === 'sobrinha')
        return 'sobrinho_sobrinha';
    if (clean === 'avo_avoa' || clean === 'avô/avó' || clean === 'avo/avo' || clean === 'avô' || clean === 'avó')
        return 'avo_avoa';
    if (clean === 'neto_neta' || clean === 'neto(a)' || clean === 'neto' || clean === 'neta')
        return 'neto_neta';
    if (clean === 'bisavo_bisavoa' || clean === 'bisavô/bisavó' || clean === 'bisavo/bisavo' || clean === 'bisavô' || clean === 'bisavó')
        return 'bisavo_bisavoa';
    if (clean === 'bisneto_bisneta' || clean === 'bisneto(a)' || clean === 'bisneto' || clean === 'bisneta')
        return 'bisneto_bisneta';
    if (clean === 'tio_avo_tia_avoa' || clean === 'tio-avô/tia-avó' || clean === 'tio-avo/tia-avo' || clean === 'tio-avô' || clean === 'tia-avó')
        return 'tio_avo_tia_avoa';
    if (clean === 'sobrinho_neto_sobrinha_neta' || clean === 'sobrinho-neto(a)' || clean === 'sobrinho-neto' || clean === 'sobrinha-neta')
        return 'sobrinho_neto_sobrinha_neta';
    if (clean === 'primo_prima' || clean === 'primo(a)' || clean === 'primo' || clean === 'prima')
        return 'primo_prima';
    if (clean === 'sogro_sogra' || clean === 'sogro(a)' || clean === 'sogro' || clean === 'sogra')
        return 'sogro_sogra';
    if (clean === 'genro_nora' || clean === 'genro/nora' || clean === 'genro' || clean === 'nora')
        return 'genro_nora';
    if (clean === 'padrinho_madrinha' || clean === 'padrinho/madrinha' || clean === 'padrinho' || clean === 'madrinha')
        return 'padrinho_madrinha';
    if (clean === 'afilhado_afilhada' || clean === 'afilhado(a)' || clean === 'afilhado' || clean === 'afilhada')
        return 'afilhado_afilhada';
    if (clean === 'tutor_guardiao' || clean === 'tutor(a)' || clean === 'tutor' || clean === 'tutora' || clean.includes('guardi'))
        return 'tutor_guardiao';
    if (clean === 'tutelado_dependente' || clean === 'tutelado(a)' || clean === 'tutelado' || clean === 'tutelada')
        return 'tutelado_dependente';
    if (clean === 'responsavel' || clean === 'responsável')
        return 'responsavel';
    if (clean === 'associado' || clean === 'associada')
        return 'associado';
    if (clean === 'empresa' || clean === 'empregador')
        return 'empresa';
    if (clean === 'colaborador' || clean === 'funcionário' || clean === 'funcionario')
        return 'colaborador';
    if (clean === 'socio_socia' || clean === 'sócio(a)' || clean === 'socio(a)' || clean === 'sócio' || clean === 'socia')
        return 'socio_socia';
    if (clean === 'representante_legal' || clean === 'representante')
        return 'representante_legal';
    if (clean === 'empresa_representada')
        return 'empresa_representada';
    if (clean === 'amigo_amiga' || clean === 'amigo(a)' || clean === 'amigo' || clean === 'amiga')
        return 'amigo_amiga';
    const found = TIPOS_RELACIONAMENTO.find(t => t.value === clean);
    return found ? found.value : 'outro';
};
export const getRelationshipLabel = (tipo) => {
    if (!tipo)
        return 'Vínculo';
    const key = normalizarChaveRelacionamento(tipo);
    const found = TIPOS_RELACIONAMENTO.find(t => t.value === key);
    return found ? found.label : tipo;
};
export const getRelationshipIcon = (tipo) => {
    if (!tipo)
        return '🔗';
    const key = normalizarChaveRelacionamento(tipo);
    const found = TIPOS_RELACIONAMENTO.find(t => t.value === key);
    return found ? found.icon : '🔗';
};
export const getReciprocalType = (tipo) => {
    const key = normalizarChaveRelacionamento(tipo);
    const found = TIPOS_RELACIONAMENTO.find(t => t.value === key);
    return found ? found.reciprocalValue : 'outro';
};
export const getRelationshipCategory = (tipo) => {
    const key = normalizarChaveRelacionamento(tipo);
    const found = TIPOS_RELACIONAMENTO.find(t => t.value === key);
    return found ? found.category : 'Amigos & Outros';
};
//# sourceMappingURL=relacionamentosUtils.js.map