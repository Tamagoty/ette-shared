export interface ModeloMensagemBase {
    id: string;
    user_id?: string;
    name: string;
    content: string;
    is_public?: boolean;
    [key: string]: unknown;
}
export interface VariavelMensagem {
    /** Código inserido no texto, ex: "{{NOME_CLIENTE}}" */
    cod: string;
    /** Descrição curta exibida no botão */
    desc: string;
}
export interface BlocoEspecialMensagem {
    /** Rótulo do botão de atalho */
    label: string;
    /** Trecho inserido na posição do cursor */
    snippet: string;
    /** Classes Tailwind opcionais para estilizar o botão */
    colorClass?: string;
}
export interface MensagensAdapter<T extends ModeloMensagemBase = ModeloMensagemBase> {
    listarModelos: () => Promise<T[]>;
    salvarModelo: (modelo: Partial<T>) => Promise<T | void>;
    excluirModelo: (id: string) => Promise<void>;
}
//# sourceMappingURL=types.d.ts.map