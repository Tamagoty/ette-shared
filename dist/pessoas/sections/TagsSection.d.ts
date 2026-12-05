import React from 'react';
import type { TagCanonica } from '../types.js';
export interface TagsSectionProps {
    tagsDisponiveis: TagCanonica[];
    tagsSelecionadas: TagCanonica[];
    onChange: (tags: TagCanonica[]) => void;
    titulo?: string;
    disabled?: boolean;
}
export declare const TagsSection: React.FC<TagsSectionProps>;
export default TagsSection;
//# sourceMappingURL=TagsSection.d.ts.map