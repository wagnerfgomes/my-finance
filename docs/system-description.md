# My Finance - Descricao completa do sistema

## Visao geral

My Finance e um app desktop de controle financeiro construído com Next.js (App Router) e Tauri 2. A UI roda em React 19 e o shell desktop e fornecido pelo Tauri. Os dados sao persistidos localmente em SQLite via `tauri-plugin-sql`. O app nao possui backend remoto: toda a leitura e escrita acontece localmente no dispositivo do usuario.

Principais fluxos de usuario:

- Login local (credenciais armazenadas em SQLite).
- Dashboard com totais financeiros e grafico por intervalo.
- Historico de transacoes com CRUD.
- Wish list com prioridades, data alvo e conversao opcional em transacao quando o item e marcado como comprado.

## Stack e dependencias

- Next.js 16 (App Router) com output export para uso no Tauri.
- React 19.
- Tauri 2.11.x com plugin SQL e log.
- SQLite (banco local embutido).
- Radix UI Themes para componentes base.
- Tailwind CSS 4 (via `@tailwindcss/postcss`).
- Recharts para grafico de linha.
- Zod para validacao do login.
- Sonner para toasts.

## Estrutura do projeto

Raiz:

- `README.md`: instrucoes de build, scripts e requisitos.
- `next.config.ts`: output `export`, `images.unoptimized` e `assetPrefix` no dev para Tauri.
- `tsconfig.json`: strict mode, `moduleResolution: bundler`, paths `@/*`.
- `eslint.config.mjs`: config do Next com ignores para output.
- `components.json`: schema da shadcn UI e alias de paths.
- `postcss.config.mjs`: plugins do Tailwind.

Front-end (App Router):

- `app/layout.tsx`: layout raiz com `Theme` do Radix, `AuthContextProvider`, `Toaster` e `TitleBar` (cliente).
- `app/page.tsx`: redireciona sempre para `/login`.
- `app/login/page.tsx`: tela de login.
- `app/dashboard/page.tsx`: tela principal com dados e widgets.
- `app/components/*`: componentes visuais.
- `app/contexts/AuthContext.tsx`: estado simples de autenticacao em memoria.
- `app/libs/*`: utilitarios de DB e tipos.
- `app/repository/*`: acesso a SQLite.
- `app/service/*`: validacao e regras de negocio.
- `app/utils/*`: helpers de data e formato.

Back-end local (Tauri/Rust):

- `src-tauri/src/main.rs`: entrypoint nativo.
- `src-tauri/src/lib.rs`: inicializacao do app, plugin SQL e migrations.
- `src-tauri/migrations/*.sql`: schema e seed local.
- `src-tauri/tauri.conf.json`: configuracao da janela e build.
- `src-tauri/capabilities/default.json`: permissoes liberadas.

## Front-end: layout e fluxo geral

### Layout raiz

Arquivo: `app/layout.tsx`

- Executa no cliente (`'use client'`).
- Carrega fontes `Geist` e `Geist_Mono` do Google Fonts via `next/font`.
- Aplica `Theme` do Radix com `appearance="dark"` e `accentColor="indigo"`.
- Inclui `Toaster` (Sonner) para notificacoes.
- Envolve toda a app com `AuthContextProvider`.
- Renderiza `TitleBar` via `dynamic` com `ssr: false` (necessario pelo uso de APIs do Tauri no cliente).

### Home (redirect)

Arquivo: `app/page.tsx`

- Ao montar, usa `router.push('/login')` para forcar login como entrada padrao.

## Front-end: contexto de autenticacao

Arquivo: `app/contexts/AuthContext.tsx`

- Estado local com `useState` para `user`.
- `setLogin` atualiza usuario em memoria.
- Nao existe persistencia de sessao no disco. Ao recarregar a app, o usuario volta a estar deslogado.

## Front-end: pagina de login

Arquivo: `app/login/page.tsx`

Funcionalidade:

- Formulario com `login` e `password`.
- Validacao com Zod:
    - login: minimo 5 caracteres.
    - senha: minimo 6 caracteres.
- Toggle de visibilidade da senha com icones `Eye` / `EyeClosed`.
- Em caso de sucesso:
    - Faz `userService.login`.
    - Seta usuario no contexto.
    - Exibe toast de sucesso.
    - Redireciona para `/dashboard`.
- Em caso de falha:
    - Toast de erro: `Login ou senha invalidos`.

Observacoes:

- Valida erros e exibe a mensagem sob o campo correspondente.
- Campos nao fazem trim antes de enviar, o que permite espacos se o usuario digitar.

## Front-end: dashboard

Arquivo: `app/dashboard/page.tsx`

Estado local:

- `dataDashboard`: stats e dados do grafico.
- `historyData`: transacoes da tabela.
- `historyQuantity`: quantidade de itens (default `75`).
- `wishListData`: itens da wish list.
- `intervalDashboard`: intervalo (`day`, `week`, `month`).

Fluxo de dados:

- `fetchDashboardData`: busca stats e chart pelo intervalo atual.
- `fetchTransactionHistory`: busca transacoes por quantidade.
- `fetchWishList`: lista wish list.

Acoes:

- Alterar intervalo atualiza stats e chart.
- Criar/editar/excluir transacao atualiza historico e stats.
- CRUD da wish list atualiza a lista.

Erros:

- Usa `toast.error` com mensagem generica quando servicos falham.

Autenticacao:

- Importa `useAuth()` e `useRouter()`, mas nao bloqueia acesso quando `user` e `null`. Isso significa que o dashboard e acessivel mesmo sem login se o usuario navegar direto (a rota nao protege por guard).

## Componentes visuais

### Header

Arquivo: `app/components/header.tsx`

- Titulo "Dashboard" com icone.
- Botao "sair" que limpa `setLogin(null)` e redireciona para `/login`.

### TitleBar (Tauri window controls)

Arquivo: `app/components/titleBar.tsx`

- Usa `@tauri-apps/api/window` para controlar a janela.
- Botoes: minimizar, maximizar/restaurar e fechar.
- `data-tauri-drag-region` permite arrastar a janela.
- `title` e exibido mas atualmente renderiza `teste` (texto fixo no `h1`).

### WrapperStats

Arquivo: `app/components/wrapperStats.tsx`

- Mostra cards de resumo com valores formatados.
- Usa `SelectInterval` para trocar intervalo.
- Cada card usa `STATUSSTYLE` para cor e borda.

### LineChartDashboard

Arquivo: `app/components/lineChart.tsx`

- Grafico de linhas com Recharts.
- Linhas: `entrada`, `gastos`, `poupado`.
- Tooltip formata valores com `currencyFormatter`.
- Exibe `SelectInterval` quando `onIntervalChange` esta presente.

### SelectInterval

Arquivo: `app/components/selectInterval.tsx`

- Select Radix com `day`, `week`, `month`.
- Mantem estado interno e repassa a mudanca.

### TransactionHistory

Arquivo: `app/components/transactionHistory.tsx`

Features:

- Tabela rolavel com colunas: data, valor, tipo, acoes.
- Select para escolher quantidade (75/125/250/500).
- Dialog de criar transacao:
    - Campos: valor e tipo (entrada/saida/poupado).
    - Data fixada no dia atual (`new Date().toISOString().split('T')[0]`).
- Dialog de editar transacao:
    - Campos: valor e tipo.
    - Data novamente fixa no dia atual no save.
- Exclusao via botao com icone.

Observacoes:

- O componente nao valida datas ou valores alem de `amount > 0` localmente.
- A data sempre vira "hoje" em create/edit, ignorando a data original da transacao. Isso gera perda de historico se o usuario edita uma transacao antiga.

### WishList

Arquivo: `app/components/wichlist.tsx`

Features:

- Lista itens separados em "A comprar" e "Comprado".
- Cada item exibe nome, custo, prioridade e data alvo.
- Dialogs:
    - Adicionar item (nome, custo, prioridade, data alvo).
    - Editar item (mesmos campos).
    - Confirmar compra: opcao de registrar transacao ou apenas marcar como comprado.
    - Confirmar delete.
- Ao marcar como comprado:
    - Se o usuario confirma, cria transacao de `saida` com a data de hoje e marca o item como `isChecked`.

Observacoes:

- Ao clicar para marcar como comprado, o checkbox esta desabilitado quando `isChecked` ja e true.
- O checkbox usa `onChange` como gatilho para abrir o dialog de confirmacao, nao muda diretamente o estado.

### Sonner Toaster

Arquivo: `app/components/ui/sonner.tsx`

- Customiza icones por status.
- Ajusta cores usando variaveis CSS do tema.

## Camada de dados (TS)

### DB loader

Arquivo: `app/libs/db.ts`

- Singleton para `Database` via `@tauri-apps/plugin-sql`.
- Abre `sqlite:db.db`.

### Tipos e constantes

Arquivo: `app/libs/types.ts`

- Define tipos de status, stats, linhas do grafico, transacao e wish list.
- `STATUSSTYLE` mapeia cores e estilos conforme status.
- `valueItem` converte o select de quantidade para numeros reais.

### Repositories

- `dashboardRepository.ts`: queries agregadas para stats e grafico por intervalo.
- `transactionHistoryRepository.ts`: CRUD de transacoes.
- `userRepository.ts`: login direto na tabela `user`.
- `wishListRepository.ts`: CRUD de `items_interest` com ordenacao por status/priority.

### Services

- `dashboardStatsService.ts`: calcula datas de intervalo e monta retorno para UI.
- `transactionHistoryService.ts`:
    - Normaliza data para `YYYY-MM-DD`.
    - Valida valor > 0.
- `wishListService.ts`:
    - Normaliza `targetDate` se existir.
    - Valida custo > 0.
- `userService.ts`: retorna usuario unico ou `null`.

### Utils

- `addDays.ts`: subtrai dias (usa milissegundos fixos).
- `currencyFormatter.ts`: formata em `pt-BR` como BRL.
- `dateSqliteFormatter.ts`: converte ISO para `YYYY-MM-DD HH:MM:SS.mmm` sem `Z`.
- `utils.ts`: helper `cn` (clsx + tailwind-merge).

## Banco de dados (SQLite)

Migrations (Tauri):

- `0001_create_models.sql`:
    - `user`:
        - `id` autoincrement.
        - `login` unico.
    - `transactions`:
        - `amount` (REAL), `date` (TEXT), `type` com CHECK.
    - `items_interest`:
        - `cost` (REAL), `is_checked` (INTEGER 0/1), `priority` com CHECK, `target_date` (TEXT).
- `002_create_adimin.sql`:
    - Insere usuario Admin com `login=admin`, `password=123456`.

O `src-tauri/src/lib.rs` registra as duas migrations, entao ambas sao aplicadas no runtime atual.

## Tauri: configuracao e capacidades

### tauri.conf.json

- `frontendDist`: `../out` (compatibilidade com output export do Next).
- `devUrl`: `http://localhost:3000`.
- Hooks:
    - `beforeDevCommand`: `pnpm dev`.
    - `beforeBuildCommand`: `pnpm build`.
- Janela:
    - `decorations: false` (usa TitleBar custom).
    - `maximized: true` no start.
    - `resizable: true`, `fullscreen: false`.
- `csp: null` (sem CSP ativa).
- Bundles e icones configurados.

### capabilities/default.json

Permissoes liberadas:

- `core:window:*` (fechar, minimizar, maximizar, arrastar).
- `sql:allow-load`, `sql:allow-select`, `sql:allow-execute`.

### Rust

- `src-tauri/src/main.rs` chama `app_lib::run()`.
- `src-tauri/src/lib.rs`:
    - Define migrations.
    - Registra `tauri-plugin-sql` com as migrations.
    - Ativa `tauri-plugin-log` apenas em debug.

## CSS e tema

Arquivo: `app/globals.css`

- Importa Radix Themes, Tailwind e shadcn.
- Define variaveis CSS para cores e radius.
- Define tokens custom `abyss-*`.
- Define classes utilitarias custom:
    - `.titlecard`, `.card`, `.toolbar-btn`.

## Build e scripts

Scripts em `package.json`:

- `pnpm dev`: remove `.next` e sobe `next dev`.
- `pnpm build`: `next build`.
- `pnpm start`: `next start`.
- `pnpm lint`: lint.
- `pnpm tauri`: CLI do Tauri.
- `pnpm tauri:clean`: `cargo clean` em `src-tauri`.

Build desktop:

- `pnpm tauri build` gera bundle e binarios no `src-tauri/target`.

## Observacoes e riscos atuais

- Autenticacao e apenas em memoria; qualquer refresh perde sessao.
- Dashboard nao tem guard de rota, entao a rota pode ser aberta sem login.
- Editar transacao sobrescreve a data original com a data atual.
- `csp` esta desabilitado, o que e comum em dev mas e um risco se distribuido sem restricoes.
- O seed do admin e aplicado por migration; a senha e plaintext.

## Detalhamento arquivo a arquivo

### Raiz do projeto

- `README.md`: documento de onboarding. Descreve objetivo, stack, dependencias nativas do Tauri, comandos de dev/build e observacoes sobre AppImage vs .deb.
- `package.json`: scripts e dependencias front-end/Tauri. Forca Next 16.2.6 e React 19.2.4. Configura `tauri` e `tauri:clean`.
- `pnpm-lock.yaml`: trava versoes de pacotes (nao detalhado aqui).
- `next.config.ts`: usa `output: 'export'` para build estatico e define `assetPrefix` no dev via `TAURI_DEV_HOST`.
- `tsconfig.json`: TypeScript strict + bundler module resolution, paths `@/*`, sem emit.
- `eslint.config.mjs`: base do Next com core web vitals + TS, e ignores.
- `postcss.config.mjs`: habilita `@tailwindcss/postcss`.
- `components.json`: configuracao shadcn com Radix, alias de paths, CSS em `app/globals.css`.
- `next-env.d.ts`: declaracoes do Next, nao deve ser editado.

### Front-end (app/)

- `app/globals.css`: tokens de cor (OKLCH) e `@layer components` com classes utilitarias custom.
- `app/layout.tsx`: layout raiz, injeta fontes, `Theme`, `Toaster` e `AuthContextProvider`.
- `app/page.tsx`: redireciona sempre para `/login` no client.
- `app/login/page.tsx`: formulario de login com Zod, toasts e redirecionamento.
- `app/dashboard/page.tsx`: orquestra chamadas para stats, grafico, historico e wish list.

#### Componentes (app/components)

- `header.tsx`: titulo e botao de logout.
- `titleBar.tsx`: botoes nativos (min/max/close) via `@tauri-apps/api/window`.
- `wrapperStats.tsx`: cards de resumo e seletor de intervalo.
- `lineChart.tsx`: grafico de linha com Recharts e tooltip formatado.
- `selectInterval.tsx`: select controlado para `day/week/month`.
- `transactionHistory.tsx`: tabela, dialog de create/edit e botoes de delete.
- `wichlist.tsx`: lista de itens com CRUD, confirmacao e opcao de registrar compra.
- `ui/sonner.tsx`: customizacao do Sonner para toasts com icones.

#### Contexto (app/contexts)

- `AuthContext.tsx`: estado `user` e setter em memoria, sem persistencia.

#### Libs (app/libs)

- `db.ts`: singleton para conexao SQLite via `tauri-plugin-sql`.
- `types.ts`: tipos de dominio (stats, transacao, wish list), status e helpers.

#### Repositories (app/repository)

- `dashboardRepository.ts`: queries agregadas por intervalo.
- `transactionHistoryRepository.ts`: CRUD de `transactions`.
- `userRepository.ts`: login por `login/password`.
- `wishListRepository.ts`: CRUD de `items_interest`, com ordenacao por status e prioridade.

#### Services (app/service)

- `dashboardStatsService.ts`: calcula `from/to` e monta dados para UI.
- `transactionHistoryService.ts`: valida valor e normaliza data.
- `userService.ts`: retorna o primeiro usuario valido ou `null`.
- `wishListService.ts`: valida custo e normaliza data alvo.

#### Utils (app/utils)

- `addDays.ts`: helper simples para subtrair dias.
- `currencyFormatter.ts`: formata em BRL.
- `dateSqliteFormatter.ts`: formata para SQLite sem timezone.
- `utils.ts`: `cn` (clsx + tailwind-merge).

### Tauri (src-tauri/)

- `Cargo.toml`: dependencias Rust, plugins Tauri SQL e log.
- `build.rs`: chama `tauri_build::build()`.
- `tauri.conf.json`: define build, janela e bundles.
- `capabilities/default.json`: permissoes de window e SQL.
- `migrations/0001_create_models.sql`: cria tabelas.
- `migrations/002_create_adimin.sql`: cria admin default.
- `src/lib.rs`: registra migrations, plugin SQL e log em debug.
- `src/main.rs`: entrypoint que chama `app_lib::run()`.

## Fluxos completos por feature

### Login

1) Usuario abre app (rota base redireciona para `/login`).
2) Usuario preenche login/senha.
3) Zod valida tamanho minimo dos campos.
4) `userService.login` chama `userRepository.login`.
5) `userRepository` faz SELECT na tabela `user` filtrando login/senha.
6) Se houver resultado, `AuthContext.setLogin` armazena usuario em memoria.
7) App redireciona para `/dashboard`.
8) Se nao houver resultado, mostra toast de erro.

Estado persistente: nenhum (sessao e somente RAM). Em refresh, usuario e perdido.

### Dashboard (stats + grafico)

1) Ao montar, `dashboard/page.tsx` chama `DashboardStatsService.getDataDashboard(interval)`.
2) Service calcula `from/to` usando `subDays` e `dateSqliteFormatter`.
3) Repository executa:
    - SUM por tipo de transacao (entrada, saida, poupado).
    - GROUP BY `date` para o grafico.
4) UI recebe `stats` e `dataChart` e renderiza `WrapperStats` + `LineChartDashboard`.
5) Alterar intervalo dispara nova consulta e re-render.

### Historico de transacoes

1) Dashboard carrega historico via `TransactionHistoryService.getTransactionByQuantity`.
2) Repository retorna `id, date, amount, type` ordenado por data desc.
3) UI exibe tabela em `TransactionHistory`.
4) Criar transacao:
    - Dialog coleta `amount` e `type`.
    - Data sempre e o dia atual.
    - Service valida valor e normaliza data.
    - Repository insere em `transactions`.
    - Dashboard recarrega historico e stats.
5) Editar transacao:
    - Dialog altera `amount` e `type`.
    - Data e atualizada para hoje (perde data original).
    - Repository atualiza a linha.
6) Excluir transacao:
    - Repository remove a linha.
    - Dashboard recarrega historico e stats.

### Wish list

1) Dashboard carrega lista via `WishListService.list`.
2) Repository retorna itens ordenados: nao comprados primeiro, prioridade alta/baixa.
3) UI separa em "A comprar" e "Comprado".
4) Criar item:
    - Dialog coleta nome, custo, prioridade e data alvo.
    - Service valida custo e normaliza data.
    - Repository insere em `items_interest`.
5) Editar item:
    - Dialog altera campos.
    - Service valida e atualiza.
6) Excluir item:
    - Repository remove a linha.
7) Marcar como comprado:
    - UI abre dialog de confirmacao.
    - Se confirmar, cria transacao de `saida` e marca `is_checked`.
    - Se nao registrar, apenas marca `is_checked`.

## Diagrama textual de camadas e fluxo

Camadas:

UI (React/Next)
  -> Services (validacao e normalizacao)
     -> Repositories (queries SQLite)
        -> DB (tauri-plugin-sql)
          -> SQLite local (db.db)

Fluxo de leitura (ex.: dashboard stats):

UI (Dashboard)
  -> DashboardStatsService.getDataDashboard(interval)
     -> DashboardRepository.getSummaryByInterval(from, to)
     -> DashboardRepository.getChartDataByInterval(from, to)
        -> getDb() (carrega sqlite:db.db)
          -> SELECT/AGGREGATE
  <- retorna stats e series
UI renderiza cards + grafico

Fluxo de escrita (ex.: nova transacao):

UI (TransactionHistory dialog)
  -> TransactionHistoryService.createTransaction(payload)
     -> valida valor
     -> normaliza data
     -> TransactionHistoryRepository.createTransaction(payload)
        -> getDb()
          -> INSERT
  <- sucesso
UI recarrega historico + stats
