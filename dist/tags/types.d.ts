export interface TagItem {
    id: string;
    nome: string;
    cor: string;
    icone?: string | null;
}
export interface TagPayload {
    nome: string;
    cor: string;
    icone?: string | null;
}
export interface TagsDataProvider {
    listarTags: () => Promise<TagItem[]>;
    criarTag: (payload: TagPayload) => Promise<void>;
    atualizarTag: (id: string, payload: TagPayload) => Promise<void>;
    excluirTag: (id: string) => Promise<void>;
}
//# sourceMappingURL=types.d.ts.map