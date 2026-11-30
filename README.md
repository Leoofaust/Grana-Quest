# Grana Quest

App de finanças gamificado com login e dados na nuvem (Supabase).

## Configuração (uma vez)
1. No Supabase (projeto `exhjenpianzmmzhkfonp`), abra **SQL Editor**, cole o conteúdo de `schema.sql` e clique em **Run**.
2. Em **Project Settings > API Keys**, copie a chave **anon public** e cole em `config.js`. Nunca use a `service_role`.
3. Em **Authentication > URL Configuration**, ponha em *Site URL* e *Redirect URLs* o endereço onde o app vai rodar (por exemplo `http://localhost:5500` ou o seu domínio). Isso vale para os links de confirmação e de recuperação de senha.
4. Opcional, para testar mais rápido: em **Authentication > Providers > Email**, desligue *Confirm email*. Em produção, deixe ligado.

## Rodar
Sirva a pasta por HTTP, por exemplo `npx serve .` ou a extensão Live Server do VS Code. Abrir o `index.html` direto (file://) não funciona bem com os links de e-mail do Supabase.

## Arquivos
- `index.html`: telas de login/cadastro/recuperação e o app
- `style.css`, `app.js`: visual e lógica
- `config.js`: URL e chave do Supabase
- `schema.sql`: tabelas `profiles`, `bills`, `transactions`, segurança por linha (RLS) e trigger de perfil

## Como os dados são salvos
`save()` (em `app.js`) envia o estado para o Supabase 0,5 s depois da última ação. `loadAll()` carrega tudo ao entrar. A segurança está nas políticas RLS: mesmo com a chave anon pública, cada usuário só acessa as próprias linhas.

## Segurança e arquivos
Veja `SECURITY.md`. As bibliotecas (supabase-js 2.45.4 e pdf.js 3.11.174) ficam em `vendor/`. Use `config.example.js` como modelo se for criar outro projeto.
