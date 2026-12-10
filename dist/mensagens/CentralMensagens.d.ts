import type { ModeloMensagemBase, VariavelMensagem, BlocoEspecialMensagem, MensagensAdapter } from './types.js';
export interface CentralMensagensProps<T extends ModeloMensagemBase = ModeloMensagemBase> {
    adapter: MensagensAdapter<T>;
    variaveis?: VariavelMensagem[];
    blocosEspeciais?: BlocoEspecialMensagem[];
    titulo?: string;
    subtitulo?: string;
    placeholderNome?: string;
    placeholderConteudo?: string;
}
export declare function CentralMensagens<T extends ModeloMensagemBase = ModeloMensagemBase>({ adapter, variaveis, blocosEspeciais, titulo, subtitulo, placeholderNome, placeholderConteudo, }: CentralMensagensProps<T>): import("react").JSX.Element;
//# sourceMappingURL=CentralMensagens.d.ts.map