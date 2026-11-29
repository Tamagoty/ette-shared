export interface ImageCompressionOptions {
    maxWidth?: number;
    maxHeight?: number;
    quality?: number;
    fileName?: string;
}
export declare const COMPRESSION_DEFAULTS: {
    AVATAR: {
        maxWidth: number;
        maxHeight: number;
        quality: number;
    };
    RECIBO: {
        maxWidth: number;
        maxHeight: number;
        quality: number;
    };
    DOCUMENTO: {
        maxWidth: number;
        maxHeight: number;
        quality: number;
    };
};
/**
 * Redimensiona e comprime uma imagem no navegador via HTML Canvas.
 */
export declare const comprimirImagem: (file: File | Blob, options?: ImageCompressionOptions) => Promise<File>;
export type PhotoDiffStatus = 'new' | 'checking' | 'identical' | 'different' | 'unknown' | 'not_checked';
export interface PhotoHashComparison {
    status: PhotoDiffStatus;
    similarity?: number;
}
/**
 * Calcula um dHash perceptual de 64 bits (string binária de 64 caracteres) a partir de um Blob.
 * Resistente a redimensionamento e recompressão JPEG.
 */
export declare function calcularDHashBlob(blob: Blob): Promise<string | null>;
/**
 * Calcula um dHash a partir de uma URL de imagem (com cache em memória).
 */
export declare function calcularDHashPorUrl(url: string, customFetcher?: () => Promise<Blob | null>): Promise<string | null>;
/**
 * Compara dois dHashes e retorna status ('identical' | 'different') e similaridade percentual.
 */
export declare function compararDHashes(hashA: string | null, hashB: string | null): PhotoHashComparison;
//# sourceMappingURL=imageUtils.d.ts.map