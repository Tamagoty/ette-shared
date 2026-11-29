export type CategoriaRelacionamento = 'Pais & Filhos' | 'Padrasto & Enteados' | 'Cônjuge & Compromissos' | 'Irmãos & Cunhados' | 'Tios & Sobrinhos' | 'Avós & Netos' | 'Bisavós & Bisnetos' | 'Tios-Avós & Sobrinhos-Netos' | 'Primos' | 'Sogros & Genros' | 'Padrinhos & Afilhados' | 'Guarda & Tutela' | 'Profissional / PJ' | 'Amigos & Outros';
export interface TipoRelacionamento {
    value: string;
    label: string;
    reciprocalValue: string;
    reciprocalLabel: string;
    icon: string;
    category: CategoriaRelacionamento;
}
export declare const TIPOS_RELACIONAMENTO: TipoRelacionamento[];
export declare const CATEGORIAS_ORDENADAS: CategoriaRelacionamento[];
/** Normaliza strings antigas gravadas como "Pai/Mãe", "Filho(a)", etc. para as chaves padrão */
export declare const normalizarChaveRelacionamento: (tipo?: string | null) => string;
export declare const getRelationshipLabel: (tipo?: string | null) => string;
export declare const getRelationshipIcon: (tipo?: string | null) => string;
export declare const getReciprocalType: (tipo?: string | null) => string;
export declare const getRelationshipCategory: (tipo?: string | null) => CategoriaRelacionamento;
//# sourceMappingURL=relacionamentosUtils.d.ts.map