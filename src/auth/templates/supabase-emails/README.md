# Templates de E-mail do Supabase Auth

Estes templates HTML responsivos (com CSS inline compatível com Gmail, Outlook e Apple Mail) devem ser colados no painel do Supabase de cada aplicativo do ecossistema Ettê.

## Onde configurar no Supabase Dashboard
1. Acesse **Authentication → Email Templates**.
2. Para cada tipo de e-mail, cole o HTML correspondente:
   - **Confirm signup** → `confirm-signup.html`
   - **Invite user** → `invite-user.html`
   - **Magic Link** → `magic-link.html`
   - **Change Email Address** → `change-email.html`
   - **Reset Password** → `reset-password.html`
3. (Opcional) Personalize a cor `#3BAA51` (primária) e `#052A36` (superfície) caso o app use outra paleta.

## Redirect URLs recomendadas
Em **Authentication → URL Configuration → Redirect URLs**, adicione:
- `https://SEU_DOMINIO/auth/callback`
- `https://SEU_DOMINIO/redefinir-senha`
- `http://localhost:5173/auth/callback`
- `http://localhost:5173/redefinir-senha`
