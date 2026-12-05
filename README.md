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

- 📱 **Feito para o celular:** navegação por abas inferiores (Início, Extrato, Contas, Gráficos e Herói) e um botão **+** que abre folhas de lançamento, nova conta, cofre e importação
- 🔐 **Login e cadastro** com Supabase Auth, incluindo recuperação de senha
- 🧙 **Herói personalizável** com 39 itens (capacetes, armaduras, capas, armas, escudos, botas, auras e companheiros) que se desbloqueiam a cada nível, em uma aba só para o personagem
- 🎯 **Objetivos do mês personalizados:** metas calculadas a partir das suas finanças (por exemplo, guardar R$ 30 a mais que no mês passado) que rendem XP
- 🧰 **Baús:** crie os seus próprios objetivos financeiros (um carro, uma viagem...) e ganhe mais XP guardando neles
- 💰 **Cofre** com baú de tesouro que enche conforme você guarda dinheiro
- 👾 **Contas viram monstros:** cada conta pendente é um monstro, e pagar é derrotá-lo
- 📒 **Entradas e saídas** com categoria reconhecida automaticamente por marcas e palavras-chave, que também **aprende com as suas correções**
- 🏦 **Importação de extrato** em **OFX, CSV ou PDF**, com prévia, categoria editável por linha e detecção de duplicados
- ✏️ **Edição e exclusão** de contas, lançamentos e do saldo do cofre
- 🗓️ **Navegação por mês:** o seletor de mês no topo filtra o app inteiro (contas, monstros, lançamentos, diário, gráficos) pelo mês escolhido, com setas, calendário e botão **Hoje**
- 📊 **Resumo do mês** com entradas, saídas, contas a pagar, saldo previsto e **saldo atual**
- 📈 **Aba de gráficos** em que o herói "fala" sobre os dados de cada gráfico
- 🤖 **Mentor financeiro** em um chat lateral: analisa o mês, sugere quanto guardar e onde economizar
- 🏆 **Conquistas** e diário de aventura
- 🌗 **Tema claro e escuro** automáticos e layout pensado para o celular
- 📲 **Instalável como app** no celular (PWA), com ícone próprio e abertura em tela cheia

## 📸 Telas

> Os dados mostrados nas imagens são fictícios. O app é pensado primeiro para o celular.

<div align="center">

### Navegação pensada para o celular

<img src="docs/screenshots/telas.png" alt="Telas Início, Extrato, Contas e Herói" width="100%">

<sub>Início, Extrato, Contas e Herói, com a barra de navegação inferior e o botão <b>+</b> para lançar rápido.</sub>

<br><br>

### Lançar em poucos toques

<table>
  <tr>
    <td align="center"><img src="docs/screenshots/novo-lancamento.png" alt="Folha de novo lançamento com categoria sugerida" width="260"><br><sub><b>Novo lançamento</b><br>categoria sugerida</sub></td>
    <td align="center"><img src="docs/screenshots/baus.png" alt="Aba Baús com objetivos financeiros" width="260"><br><sub><b>Baús</b><br>seus objetivos</sub></td>
    <td align="center"><img src="docs/screenshots/chat.png" alt="Chat com o Mentor financeiro" width="260"><br><sub><b>Mentor</b><br>análise do mês</sub></td>
  </tr>
</table>

### Gráficos com o herói comentando

<img src="docs/screenshots/graficos.png" alt="Quatro gráficos, cada um com o herói em um balão de fala" width="100%">

<br>

### Tema escuro e tela de login

<table>
  <tr>
    <td align="center"><img src="docs/screenshots/home-escuro.png" alt="Tela inicial no tema escuro" width="260"></td>
    <td align="center"><img src="docs/screenshots/login.png" alt="Tela de login com a animação do cavaleiro e o raio na espada" width="560"></td>
  </tr>
</table>

</div>

## 🎲 Como o jogo funciona

### Ganhando XP

| Ação | XP |
|---|---|
| Guardar dinheiro no cofre | 1 XP a cada R$ 10 (mínimo de 5 XP) |
| Pagar uma conta (derrotar o monstro) | 30 XP |
| Registrar uma entrada ou saída | 5 XP |
| Importar um extrato | 2 XP por lançamento (até 60 XP) |

### Níveis e itens do personagem

Cada nível pede 50 XP a mais que o anterior (100, 150, 200...). A cada nível novos itens ficam disponíveis no **aba **Herói > Personagem****, e um ponto vermelho avisa quando há novidades.

| Nível | Itens desbloqueados |
|---|---|
| 2 | Capuz Verde, Couraça de Aço, Capa Vermelha |
| 3 | Armadura Esmeralda, Capa Azul, Espada Longa, Botas de Aço, Slime |
| 4 | Elmo Cornudo, Escudo Dourado |
| 5 | Armadura Dourada, Espada de Fogo, Brilho Dourado |
| 6 | Elmo Dourado, Capa Real, Gatinho |
| 7 | Armadura Rubi, Machado de Batalha, Escudo Rubi |
| 8 | Coroa Real, Botas Douradas, Chama Azul |
| 9 | Capa Dourada, Cajado Arcano, Dragãozinho |
| 10 | Armadura Real, Escudo Real, Energia Roxa |
| 12 | Elmo Lendário, Espada Lendária |

O baú do cofre abre assim que você guarda o primeiro real e ganha mais moedas ao passar de **R$ 100**, **R$ 500** e **R$ 1.000**.

### Objetivos do mês

Todo mês o app monta metas para você a partir do seu histórico, por exemplo:

- **Guardar mais:** R$ 30 a mais do que você guardou no mês passado (ou cerca de 10% da renda, se for o primeiro mês)
- **Gastar menos** na categoria em que você mais gastou por impulso, 10% abaixo do mês passado
- **Quitar as contas vencidas** ou pagar todas as contas do mês
- **Registrar a renda** e um número mínimo de lançamentos
- **Encher um baú** com um valor proporcional à meta dele

Quando uma meta é cumprida, é só tocar em **Resgatar** para ganhar o XP. As metas de limite de gasto são resgatadas nos últimos 3 dias do mês.

### Baús

Na aba **Herói > Baús** você cria objetivos como "Comprar um carro" com uma meta em reais. Guardar em um baú rende mais XP que no cofre (1 XP a cada R$ 5, mínimo de 8) e completar o baú dá um bônus de 150 XP. O dinheiro guardado nos baús é descontado do **saldo atual**.

### Navegando pelos meses

A barra do mês, fixa no topo, controla tudo o que aparece na tela:

- **Contas e monstros, lançamentos e diário** mostram só o mês escolhido. Listas longas mostram os 10 primeiros itens, com o botão **Mostrar todos**.
- **Contas vencidas e ainda não pagas** de meses anteriores continuam aparecendo no mês atual, marcadas como "mês anterior", para ninguém esquecer.
- Em um mês sem contas, o botão **Copiar as contas do mês anterior** cria as mesmas contas com o vencimento no novo mês.
- Os **objetivos** valem só para o mês atual, e as **Conquistas** e o **Diário** ficam na aba Herói.

### Conquistas

*Primeira moeda* · *Pagador em dia* · *Cofre de mil* · *Contador atento* · *Herói nível 5* · *Dono de baú* · *Baú conquistado* · *Colecionador* · *Mestre do cofre* · *Herói nível 10*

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
├── manifest.webmanifest # dados do app instalável (PWA)
├── sw.js               # service worker (cache do app)
├── icons/              # ícones do app
├── schema.sql          # tabelas, segurança (RLS) e gatilhos do banco
├── SECURITY.md         # boas práticas de segurança
├── vendor/             # bibliotecas locais (supabase-js e pdf.js)
└── docs/screenshots/   # imagens deste README
```

## 🚀 Como rodar

### 1. Banco de dados
No painel do Supabase, abra **SQL Editor**, cole o conteúdo do `schema.sql` e clique em **Run**. Isso cria as tabelas `profiles`, `bills`, `transactions`, `chests` e `game_extra` com segurança por usuário.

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

## 📲 Instalar no celular

O Grana Quest é um **PWA**: dá para instalar direto do navegador, sem loja de aplicativos. Ele só pode ser instalado quando aberto por **HTTPS** (como no GitHub Pages).

- **Android (Chrome):** toque em **Instalar** na faixa que aparece no topo do app, ou abra o menu ⋮ e escolha **Instalar app** / **Adicionar à tela inicial**.
- **iPhone (Safari):** toque em **Compartilhar** e depois em **Adicionar à Tela de Início**.
- **Computador (Chrome ou Edge):** clique no ícone de instalação na barra de endereço.

O app instalado abre em tela cheia e carrega a interface mesmo sem internet. Os dados continuam vindos do Supabase, então para ver e salvar lançamentos é preciso estar online.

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
