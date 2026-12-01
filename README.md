<div align="center">

<img src="docs/screenshots/banner.png" alt="Cavaleiro em pixel art arranca a espada do chão, a ergue e recebe um raio" width="100%">

# ⚔️ Grana Quest

**Transforme suas finanças em uma aventura de RPG.**
Guarde moedas, derrote contas, suba de nível e converse com o seu Mentor financeiro.

[🎮 Jogar agora](https://leoofaust.github.io/Grana-Quest/) · [📸 Telas](#-telas) · [🎲 Como o jogo funciona](#-como-o-jogo-funciona) · [🚀 Como rodar](#-como-rodar)

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![Supabase](https://img.shields.io/badge/Supabase-3ECF8E?style=for-the-badge&logo=supabase&logoColor=white)
![GitHub Pages](https://img.shields.io/badge/GitHub_Pages-222222?style=for-the-badge&logo=github&logoColor=white)

</div>

---

## 💡 Sobre o projeto

O **Grana Quest** é um app de finanças pessoais que une organização financeira e programação em um visual de jogo de RPG. Cada boa decisão com o dinheiro rende **XP**: guardar, pagar contas e registrar gastos fazem o seu herói subir de nível, ganhar equipamentos e abrir o baú de tesouro.

Por trás do jogo existe um controle financeiro de verdade: entradas e saídas, categorias automáticas, importação de extrato bancário, gráficos mensais e login com os dados salvos na nuvem.

## ✨ Funcionalidades

- 🔐 **Login e cadastro** com Supabase Auth, incluindo recuperação de senha
- 🧙 **Herói em pixel art** que evolui com o seu nível (capa, armadura dourada, coroa e aura)
- 💰 **Cofre** com baú de tesouro que enche conforme você guarda dinheiro
- 👾 **Contas viram monstros:** cada conta pendente é um monstro, e pagar é derrotá-lo
- 📒 **Entradas e saídas** com categoria detectada automaticamente pela descrição (Alimentação, Combustível, Moradia...)
- 🏦 **Importação de extrato** em **OFX, CSV ou PDF**, com prévia antes de importar e detecção de duplicados
- ✏️ **Edição e exclusão** de contas, lançamentos e do saldo do cofre
- 📊 **Resumo do mês** com entradas, saídas, contas a pagar, saldo previsto e **saldo atual**
- 📈 **Aba de gráficos** em que o herói "fala" sobre os dados de cada gráfico
- 🤖 **Mentor financeiro** em um chat lateral: analisa o mês, sugere quanto guardar e onde economizar
- 🏆 **Conquistas** e diário de aventura
- 🌗 **Tema claro e escuro** automáticos e layout pensado para o celular

## 📸 Telas

> Os dados mostrados nas imagens são fictícios.

<div align="center">

### Tela de login

<img src="docs/screenshots/login.png" alt="Tela de login com a animação do cavaleiro e o raio na espada" width="100%">

<br>

### Aventura, resumo e Mentor

<table>
  <tr>
    <td align="center"><img src="docs/screenshots/aventura.png" alt="Tela principal com o herói, o baú e os monstros" width="260"><br><sub><b>Aventura</b></sub></td>
    <td align="center"><img src="docs/screenshots/resumo.png" alt="Resumo do mês com saldo atual e gastos por categoria" width="260"><br><sub><b>Resumo do mês</b></sub></td>
    <td align="center"><img src="docs/screenshots/chat.png" alt="Chat com o Mentor financeiro" width="260"><br><sub><b>Mentor</b></sub></td>
  </tr>
</table>

### Gráficos com o herói comentando

<img src="docs/screenshots/graficos.png" alt="Quatro gráficos, cada um com o herói em um balão de fala" width="100%">

<br>

### Tema claro

<img src="docs/screenshots/aventura-claro.png" alt="Tela principal no tema claro" width="260">

</div>

## 🎲 Como o jogo funciona

### Ganhando XP

| Ação | XP |
|---|---|
| Guardar dinheiro no cofre | 1 XP a cada R$ 10 (mínimo de 5 XP) |
| Pagar uma conta (derrotar o monstro) | 30 XP |
| Registrar uma entrada ou saída | 5 XP |
| Importar um extrato | 2 XP por lançamento (até 60 XP) |

### Níveis e equipamentos

Cada nível pede 50 XP a mais que o anterior (100, 150, 200...). O herói ganha:

| Nível | Recompensa |
|---|---|
| 2 | 🧣 Capa vermelha |
| 3 | 🛡️ Armadura dourada |
| 4 | 👑 Coroa |
| 5 | ✨ Aura dourada |

O baú do cofre abre assim que você guarda o primeiro real e ganha mais moedas ao passar de **R$ 100**, **R$ 500** e **R$ 1.000**.

### Conquistas

*Primeira moeda* · *Pagador em dia* (5 contas pagas) · *Cofre de mil* · *Contador atento* (10 saídas registradas) · *Herói nível 5*

## 🤖 Mentor financeiro

O botão de chat na lateral direita abre o Mentor. Ele calcula tudo **no seu navegador**, sem custo, sem chave de API e sem enviar seus dados para terceiros. Ele sabe:

- **Analisar o mês:** entradas, saídas, sobra, maiores gastos, comparação com o mês anterior e referência 50/30/20
- **Quanto guardar:** meta mínima (10%), ideal (20%) e realista, além da reserva de emergência
- **Onde economizar:** estimativa de economia por categoria com dicas práticas
- **Contas pendentes**, **saldo atual** e perguntas como *"posso gastar 200?"*

> É uma análise automática por regras, não uma IA de conversa livre, e serve como orientação geral, não como consultoria financeira.

## 🛠️ Tecnologias

- **Front-end:** HTML, CSS e JavaScript puro, sem framework e sem etapa de build
- **Gráficos e pixel art:** SVG desenhado à mão
- **Back-end:** [Supabase](https://supabase.com) (Auth, PostgreSQL e Row Level Security)
- **Leitura de PDF:** [pdf.js](https://mozilla.github.io/pdf.js/) (incluído em `vendor/`)
- **Hospedagem:** GitHub Pages

## 📁 Estrutura do projeto

```text
Grana-Quest/
├── index.html          # telas de login e do app
├── style.css           # visual, temas e animações
├── app.js              # toda a lógica (XP, gráficos, Mentor, Supabase)
├── config.js           # URL e chave pública do Supabase
├── config.example.js   # modelo do config.js
├── schema.sql          # tabelas, segurança (RLS) e gatilhos do banco
├── SECURITY.md         # boas práticas de segurança
├── vendor/             # bibliotecas locais (supabase-js e pdf.js)
└── docs/screenshots/   # imagens deste README
```

## 🚀 Como rodar

### 1. Banco de dados
No painel do Supabase, abra **SQL Editor**, cole o conteúdo do `schema.sql` e clique em **Run**. Isso cria as tabelas `profiles`, `bills` e `transactions` com segurança por usuário.

### 2. Chave pública
Em **Project Settings > API Keys**, copie a chave **publishable** (ou **anon public**) e cole no `config.js`:

```js
window.SUPABASE_URL = "https://SEU-PROJETO.supabase.co";
window.SUPABASE_ANON_KEY = "sb_publishable_...";
```

> Use **somente** a chave pública. Nunca coloque a `secret` ou a `service_role` no código.

### 3. Autenticação
Em **Authentication > URL Configuration**, informe o endereço onde o app vai rodar em *Site URL* e *Redirect URLs* (por exemplo, `https://SEU-USUARIO.github.io/Grana-Quest/**`). Em produção, deixe a confirmação de e-mail ligada.

### 4. Executar
Sirva a pasta por HTTP, por exemplo com `npx serve .` ou com a extensão Live Server do VS Code, ou publique no **GitHub Pages** (*Settings > Pages > Deploy from a branch > `main` / root*).

## 🔒 Segurança

- Cada usuário só lê e altera as próprias linhas (**Row Level Security**), e visitantes sem login não têm acesso às tabelas.
- As bibliotecas ficam em `vendor/`, sem CDN, e o `index.html` tem uma **Content-Security-Policy**.
- Todo texto vindo do usuário ou de extratos é escapado antes de ir para a tela.
- Mais detalhes e uma lista de conferência no [`SECURITY.md`](SECURITY.md).

## 🗺️ Próximos passos

- [ ] Histórico de depósitos do cofre
- [ ] Metas de poupança com chefe final
- [ ] Limite de gasto por categoria
- [ ] Exportar o mês em CSV
- [ ] Login com Google
- [ ] Instalar como app no celular (PWA)

---

<div align="center">

Feito com ☕ e pixels por **[@Leoofaust](https://github.com/Leoofaust)**

</div>
