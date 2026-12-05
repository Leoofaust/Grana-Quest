# Segurança

## O que é público e o que é secreto
- **Pode ficar no repositório:** URL do projeto e chave `publishable` (ou `anon`) em `config.js`. Ela vai para o navegador de qualquer jeito.
- **Nunca versionar:** chave `secret` / `service_role`, senha do banco, tokens do GitHub. Se alguma vazar, gere uma nova em Project Settings > API Keys e revogue a antiga.

## O que protege os dados
- **RLS** em `profiles`, `bills` e `transactions`: cada usuário só lê e altera as próprias linhas.
- `anon` (visitante sem login) não tem permissão nas tabelas.
- Todo texto vindo do usuário ou de extratos é escapado antes de ir para a tela.
- Bibliotecas ficam em `vendor/` (sem CDN) e o `index.html` tem uma Content-Security-Policy que só permite scripts do próprio site e conexões com o seu Supabase.

## Conferir no Supabase
1. **Table Editor:** as 3 tabelas devem mostrar RLS ativado (sem o aviso "RLS disabled").
2. **Authentication > Providers > Email:** deixe *Confirm email* ligado em produção.
3. **Authentication > Sign In / Providers:** aumente o tamanho mínimo da senha para 8 ou mais.
4. **Authentication > URL Configuration:** Site URL e Redirect URLs só com o seu endereço (`https://leoofaust.github.io/Grana-Quest/**`).
5. Opcional: ative CAPTCHA em Authentication > Attack Protection para evitar cadastros em massa.
6. Teste: com duas contas, confira que uma não vê os dados da outra.

## Se mudar o domínio ou o projeto
Atualize a `connect-src` da Content-Security-Policy no `index.html` com a nova URL do Supabase.

## Mentor
A análise roda localmente no navegador: nenhum dado financeiro é enviado para fora para gerar as respostas.
