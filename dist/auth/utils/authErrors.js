/**
 * Traduz mensagens de erro comuns do Supabase Auth para PT-BR amigável.
 */
export function translateAuthError(error, fallback = 'Ocorreu um erro inesperado. Tente novamente.') {
    const raw = typeof error === 'string'
        ? error
        : error?.message || '';
    if (!raw)
        return fallback;
    const msg = raw.toLowerCase();
    if (msg.includes('invalid login credentials')) {
        return 'E-mail ou senha incorretos.';
    }
    if (msg.includes('email not confirmed')) {
        return 'Seu e-mail ainda não foi confirmado. Verifique sua caixa de entrada.';
    }
    if (msg.includes('user already registered') || msg.includes('already been registered')) {
        return 'Este e-mail já está cadastrado.';
    }
    if (msg.includes('email rate limit exceeded') || msg.includes('rate limit') || msg.includes('over_email_send_rate_limit')) {
        return 'Muitas solicitações em pouco tempo. Aguarde alguns instantes e tente novamente.';
    }
    if (msg.includes('for security purposes, you can only request this after')) {
        return 'Por segurança, aguarde alguns segundos antes de solicitar novamente.';
    }
    if (msg.includes('token has expired') || msg.includes('otp_expired') || msg.includes('invalid or has expired')) {
        return 'Este link expirou ou já foi utilizado. Solicite um novo.';
    }
    if (msg.includes('new password should be different from the old password')) {
        return 'A nova senha deve ser diferente da senha atual.';
    }
    if (msg.includes('password should be at least')) {
        return 'A senha é muito curta. Use pelo menos 6 caracteres.';
    }
    if (msg.includes('unable to validate email address') || msg.includes('invalid email')) {
        return 'Informe um endereço de e-mail válido.';
    }
    if (msg.includes('signup is disabled') || msg.includes('signups not allowed')) {
        return 'Novos cadastros estão desativados. Entre em contato com o administrador.';
    }
    if (msg.includes('email address cannot be used') || msg.includes('email_exists')) {
        return 'Este endereço de e-mail já está em uso por outra conta.';
    }
    if (msg.includes('same_email') || msg.includes('same as the current')) {
        return 'O novo e-mail precisa ser diferente do e-mail atual.';
    }
    if (msg.includes('network') || msg.includes('failed to fetch')) {
        return 'Falha de conexão com o servidor. Verifique sua internet e tente novamente.';
    }
    return raw;
}
//# sourceMappingURL=authErrors.js.map