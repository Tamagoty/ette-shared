import React from 'react';
import type { ContatoCanonico, PessoaCanonica } from '../types.js';
export interface PessoaCardProps {
    pessoa: PessoaCanonica;
    /** Clique em qualquer parte do card abre os detalhes */
    onClickDetalhes?: (pessoa: PessoaCanonica) => void;
    onEditar?: (pessoa: PessoaCanonica) => void;
    onToggleStatus?: (pessoa: PessoaCanonica, novoAtivo: boolean) => void | Promise<void>;
    /** Ativa/desativa rapidamente o telefone principal direto no card */
    onToggleTelefone?: (pessoa: PessoaCanonica, contato: ContatoCanonico, novoAtivo: boolean) => void | Promise<void>;
    onExcluir?: (pessoa: PessoaCanonica) => void;
    /** Quando passado, o Avatar funciona como checkbox de seleção */
    selected?: boolean;
    onToggleSelect?: (pessoa: PessoaCanonica) => void;
    /** Exibe badge PF/PJ à frente do nome */
    mostrarBadgeTipo?: boolean;
    /** Destaca card esmaecido/vermelho quando não há telefone próprio nem familiar ativo */
    destacarSemContatoAtivo?: boolean;
    /** Slot para badges antes do nome (ex: patente Admin, Capitão, Tripulante) */
    renderBeforeName?: (pessoa: PessoaCanonica) => React.ReactNode;
    /** Slot para badges extras específicos de cada app */
    renderExtraBadges?: (pessoa: PessoaCanonica) => React.ReactNode;
    /** Slot para conteúdo logo abaixo do Avatar (ex: badge de perfil/cargo) */
    renderAfterAvatar?: (pessoa: PessoaCanonica) => React.ReactNode;
    /** Permite customizar a borda/glow do card por patente ou tag */
    getCardBorderClass?: (pessoa: PessoaCanonica) => string | undefined;
    /** Permite customizar a variante do Avatar por patente ou tag */
    getAvatarVariant?: (pessoa: PessoaCanonica) => 'tripulante' | 'comandante' | 'dependente' | 'inativo' | 'bloqueado' | 'default' | undefined;
    /** Slot para botões extras na barra lateral direita (ex: marcar cadastro Ok) */
    renderExtraActions?: (pessoa: PessoaCanonica) => React.ReactNode;
    className?: string;
}
export declare const PessoaCard: React.FC<PessoaCardProps>;
export default PessoaCard;
//# sourceMappingURL=PessoaCard.d.ts.map