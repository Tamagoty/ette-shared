export const patrimonioService = {
    /**
     * Lista todos os bens patrimoniais aplicando filtros e relacionamentos
     */
    async listarBens(supabase, filtros = {}) {
        let query = supabase
            .from('patrimonio_bens')
            .select(`
        *,
        categoria:patrimonio_categorias(*),
        local:patrimonio_locais(*)
      `)
            .order('codigo_patrimonio', { ascending: true });
        if (filtros.empresa_id) {
            query = query.eq('empresa_id', filtros.empresa_id);
        }
        if (filtros.categoria_id && filtros.categoria_id !== 'todos') {
            query = query.eq('categoria_id', filtros.categoria_id);
        }
        if (filtros.status && filtros.status !== 'todos') {
            query = query.eq('status', filtros.status);
        }
        if (filtros.local_id && filtros.local_id !== 'todos') {
            query = query.eq('local_id', filtros.local_id);
        }
        if (filtros.busca && filtros.busca.trim() !== '') {
            const term = `%${filtros.busca.trim()}%`;
            query = query.or(`codigo_patrimonio.ilike.${term},nome.ilike.${term},marca.ilike.${term},modelo.ilike.${term},numero_serie.ilike.${term},responsavel_nome.ilike.${term}`);
        }
        const { data, error } = await query;
        if (error) {
            console.error('Erro ao listar bens patrimoniais:', error);
            throw error;
        }
        return (data || []);
    },
    /**
     * Obtém detalhes completos de um bem com manutenções e histórico de movimentações
     */
    async obterBemPorId(supabase, id) {
        const { data, error } = await supabase
            .from('patrimonio_bens')
            .select(`
        *,
        categoria:patrimonio_categorias(*),
        local:patrimonio_locais(*),
        manutencoes:patrimonio_manutencoes(*),
        movimentacoes:patrimonio_movimentacoes(*, local_origem:patrimonio_locais!patrimonio_movimentacoes_local_origem_id_fkey(*), local_destino:patrimonio_locais!patrimonio_movimentacoes_local_destino_id_fkey(*))
      `)
            .eq('id', id)
            .maybeSingle();
        if (error) {
            console.error('Erro ao obter bem patrimonial por id:', error);
            throw error;
        }
        return data;
    },
    /**
     * Obtém um bem patrimonial buscando pelo código de tombamento (usado no leitor de QR Code)
     */
    async obterBemPorCodigo(supabase, codigo) {
        const { data, error } = await supabase
            .from('patrimonio_bens')
            .select(`
        *,
        categoria:patrimonio_categorias(*),
        local:patrimonio_locais(*)
      `)
            .eq('codigo_patrimonio', codigo.trim())
            .maybeSingle();
        if (error) {
            console.error('Erro ao obter bem por código de patrimônio:', error);
            throw error;
        }
        return data;
    },
    /**
     * Cadastra ou atualiza um bem patrimonial
     */
    async salvarBem(supabase, bem) {
        const dados = { ...bem };
        delete dados.categoria;
        delete dados.local;
        delete dados.manutencoes;
        delete dados.movimentacoes;
        if (dados.id) {
            const { data, error } = await supabase
                .from('patrimonio_bens')
                .update(dados)
                .eq('id', dados.id)
                .select()
                .single();
            if (error)
                throw error;
            return data;
        }
        else {
            const { data, error } = await supabase
                .from('patrimonio_bens')
                .insert(dados)
                .select()
                .single();
            if (error)
                throw error;
            return data;
        }
    },
    /**
     * Helper para extrair o caminho/nome do arquivo salvo no Supabase Storage a partir de sua URL pública
     */
    extrairNomeArquivoStorage(url, bucket = 'avatars') {
        if (!url)
            return null;
        try {
            const marcador = `/storage/v1/object/public/${bucket}/`;
            if (url.includes(marcador)) {
                const partes = url.split(marcador);
                return partes[1] ? decodeURIComponent(partes[1].split('?')[0]) : null;
            }
        }
        catch (e) {
            console.error('Erro ao extrair nome do arquivo de storage:', e);
        }
        return null;
    },
    /**
     * Remove uma foto do Supabase Storage se ela pertencer ao bucket configurado
     */
    async removerFotoStorage(supabase, url, bucket = 'avatars') {
        if (!url || !supabase?.storage)
            return;
        const nomeArquivo = this.extrairNomeArquivoStorage(url, bucket);
        if (!nomeArquivo)
            return;
        try {
            const { error } = await supabase.storage.from(bucket).remove([nomeArquivo]);
            if (error) {
                console.warn(`Aviso ao remover foto "${nomeArquivo}" do bucket "${bucket}":`, error.message);
            }
        }
        catch (err) {
            console.warn(`Erro ao excluir arquivo do storage (${bucket}):`, err);
        }
    },
    /**
     * Faz upload de uma foto para o Supabase Storage e retorna a URL pública gerada
     */
    async uploadFotoStorage(supabase, file, prefixo = 'patrimonio', bucket = 'avatars') {
        if (!supabase?.storage) {
            throw new Error('Cliente Supabase sem módulo de storage inicializado.');
        }
        const ext = file instanceof File && file.name.includes('.')
            ? file.name.split('.').pop() || 'jpg'
            : 'jpg';
        const fileName = `${prefixo}_${Date.now()}_${Math.random().toString(36).substring(2, 7)}.${ext}`;
        const { error: uploadError } = await supabase.storage
            .from(bucket)
            .upload(fileName, file, { contentType: file.type || 'image/jpeg', upsert: true });
        if (uploadError) {
            throw new Error(`Falha no upload da foto para o bucket "${bucket}": ${uploadError.message}`);
        }
        const { data: urlData } = supabase.storage.from(bucket).getPublicUrl(fileName);
        return urlData.publicUrl;
    },
    /**
     * Exclui um bem patrimonial e remove sua foto do bucket caso exista
     */
    async excluirBem(supabase, id, fotoUrl, bucket = 'avatars') {
        // Se fotoUrl não foi passada, busca a URL antes de deletar o registro do banco
        let urlParaExcluir = fotoUrl;
        if (!urlParaExcluir) {
            try {
                const { data } = await supabase
                    .from('patrimonio_bens')
                    .select('foto_url')
                    .eq('id', id)
                    .maybeSingle();
                urlParaExcluir = data?.foto_url;
            }
            catch (e) {
                console.warn('Não foi possível verificar foto anterior antes de excluir bem:', e);
            }
        }
        const { error } = await supabase
            .from('patrimonio_bens')
            .delete()
            .eq('id', id);
        if (error)
            throw error;
        // Se o bem foi deletado do banco com sucesso, limpa a foto órfã do bucket
        if (urlParaExcluir) {
            await this.removerFotoStorage(supabase, urlParaExcluir, bucket);
        }
    },
    /**
     * Gera o próximo código patrimonial sequencial formatado (ex: PAT-2026-0001)
     */
    async gerarProximoCodigoPatrimonio(supabase, prefixo = 'PAT') {
        const anoAtual = new Date().getFullYear();
        const prefixoAno = `${prefixo}-${anoAtual}-`;
        const { data, error } = await supabase
            .from('patrimonio_bens')
            .select('codigo_patrimonio')
            .ilike('codigo_patrimonio', `${prefixoAno}%`)
            .order('codigo_patrimonio', { ascending: false })
            .limit(1);
        if (error) {
            console.error('Erro ao gerar código patrimonial sequencial:', error);
            return `${prefixoAno}0001`;
        }
        if (!data || data.length === 0) {
            return `${prefixoAno}0001`;
        }
        const ultimoCodigo = data[0].codigo_patrimonio;
        const partes = ultimoCodigo.split('-');
        const ultimoSeq = parseInt(partes[partes.length - 1], 10);
        const proximoSeq = isNaN(ultimoSeq) ? 1 : ultimoSeq + 1;
        return `${prefixoAno}${String(proximoSeq).padStart(4, '0')}`;
    },
    /**
     * Lista todas as categorias cadastradas
     */
    async listarCategorias(supabase) {
        const { data, error } = await supabase
            .from('patrimonio_categorias')
            .select('*')
            .order('nome', { ascending: true });
        if (error)
            throw error;
        return (data || []);
    },
    /**
     * Lista todos os locais de alocação de patrimônio
     */
    async listarLocais(supabase, empresa_id) {
        let query = supabase
            .from('patrimonio_locais')
            .select('*')
            .eq('ativo', true)
            .order('nome', { ascending: true });
        if (empresa_id) {
            query = query.eq('empresa_id', empresa_id);
        }
        const { data, error } = await query;
        if (error)
            throw error;
        return (data || []);
    },
    /**
     * Salva um local físico
     */
    async salvarLocal(supabase, local) {
        if (local.id) {
            const { data, error } = await supabase
                .from('patrimonio_locais')
                .update(local)
                .eq('id', local.id)
                .select()
                .single();
            if (error)
                throw error;
            return data;
        }
        else {
            const { data, error } = await supabase
                .from('patrimonio_locais')
                .insert(local)
                .select()
                .single();
            if (error)
                throw error;
            return data;
        }
    },
    /**
     * Registra uma movimentação (transferência de local, troca de responsável, mudança de status ou baixa)
     */
    async registrarMovimentacao(supabase, movimentacao, atualizarBem = true) {
        const { data: movCriada, error: erroMov } = await supabase
            .from('patrimonio_movimentacoes')
            .insert(movimentacao)
            .select()
            .single();
        if (erroMov)
            throw erroMov;
        if (atualizarBem && movimentacao.bem_id) {
            const updatesBem = {};
            if (movimentacao.local_destino_id) {
                updatesBem.local_id = movimentacao.local_destino_id;
            }
            if (movimentacao.responsavel_novo_nome) {
                updatesBem.responsavel_nome = movimentacao.responsavel_novo_nome;
            }
            if (movimentacao.status_novo) {
                updatesBem.status = movimentacao.status_novo;
            }
            if (Object.keys(updatesBem).length > 0) {
                await supabase
                    .from('patrimonio_bens')
                    .update(updatesBem)
                    .eq('id', movimentacao.bem_id);
            }
        }
        return movCriada;
    },
    /**
     * Registra uma manutenção ou melhoria capitalizável
     */
    async registrarManutencao(supabase, manutencao) {
        if (manutencao.id) {
            const { data, error } = await supabase
                .from('patrimonio_manutencoes')
                .update(manutencao)
                .eq('id', manutencao.id)
                .select()
                .single();
            if (error)
                throw error;
            return data;
        }
        else {
            const { data, error } = await supabase
                .from('patrimonio_manutencoes')
                .insert(manutencao)
                .select()
                .single();
            if (error)
                throw error;
            return data;
        }
    },
    /**
     * Lista as manutenções de um determinado bem
     */
    async listarManutencoes(supabase, bem_id) {
        const { data, error } = await supabase
            .from('patrimonio_manutencoes')
            .select('*')
            .eq('bem_id', bem_id)
            .order('data_manutencao', { ascending: false });
        if (error)
            throw error;
        return (data || []);
    },
    /**
     * Lista histórico de movimentações de um determinado bem
     */
    async listarMovimentacoes(supabase, bem_id) {
        const { data, error } = await supabase
            .from('patrimonio_movimentacoes')
            .select(`
        *,
        local_origem:patrimonio_locais!patrimonio_movimentacoes_local_origem_id_fkey(*),
        local_destino:patrimonio_locais!patrimonio_movimentacoes_local_destino_id_fkey(*)
      `)
            .eq('bem_id', bem_id)
            .order('data_movimentacao', { ascending: false });
        if (error)
            throw error;
        return (data || []);
    },
    /**
     * Cria ou atualiza uma campanha de auditoria/inventário físico
     */
    async salvarInventario(supabase, inventario) {
        if (inventario.id) {
            const { data, error } = await supabase
                .from('patrimonio_inventarios')
                .update(inventario)
                .eq('id', inventario.id)
                .select()
                .single();
            if (error)
                throw error;
            return data;
        }
        else {
            const { data, error } = await supabase
                .from('patrimonio_inventarios')
                .insert(inventario)
                .select()
                .single();
            if (error)
                throw error;
            return data;
        }
    },
    /**
     * Registra a conferência de um bem durante auditoria de inventário
     */
    async conferirItemInventario(supabase, inventario_id, bem_id, dadosConferencia) {
        const { data, error } = await supabase
            .from('patrimonio_inventario_itens')
            .upsert({
            inventario_id,
            bem_id,
            conferido: true,
            data_conferencia: new Date().toISOString(),
            ...dadosConferencia,
        })
            .select()
            .single();
        if (error)
            throw error;
        return data;
    }
};
//# sourceMappingURL=patrimonioService.js.map