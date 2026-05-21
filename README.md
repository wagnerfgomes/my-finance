# My Finance

App desktop de controle financeiro feito com Next.js (App Router) e Tauri. Este e um projeto de aprendizagem com foco no Tauri e em colocar em pratica algumas bibliotecas do ecossistema front-end. Os dados ficam locais em SQLite e o app oferece dashboard com totais, graficos, historico de transacoes e wish list.

## Funcionalidades

- Tela de login com validacao local
- Dashboard com totais (entrada, saida, poupado)
- Grafico de linha por intervalo (dia, semana, mes)
- Historico de transacoes com criar/editar/excluir
- Wish list com prioridade, data alvo e fluxo de compra
- Armazenamento local SQLite via plugin do Tauri

## Tech Stack

- Next.js 16 + React 19
- Tauri 2 (desktop shell)
- SQLite (via tauri-plugin-sql)
- Radix UI + Tailwind CSS
- Recharts para graficos

## Estrutura do Projeto

- app/ - rotas do Next.js, componentes, contexto e servicos
- app/repository/ - camada de acesso SQL
- app/service/ - validacao e orquestracao
- app/libs/ - types e helpers compartilhados
- src-tauri/ - configuracao do Tauri, entrada Rust e migrations

## Desenvolvimento Local

Instale as dependencias:

```bash
pnpm install
```

Rode apenas o web UI:

```bash
pnpm dev
```

Rode o app desktop (Tauri):

```bash
pnpm tauri dev
```

Build do app desktop:

```bash
pnpm tauri build
```

## Banco de Dados

O app usa SQLite com migrations em src-tauri/migrations.

- 0001_create_models.sql: cria as tabelas user, transactions, items_interest
- 002_create_adimin.sql: insere um usuario admin padrao

Por padrao, o runtime do Tauri aplica apenas a migration 0001 no entrypoint Rust. Se quiser o seed do admin, adicione a migration 002 em [src-tauri/src/lib.rs](src-tauri/src/lib.rs).

## Credenciais (quando o seed admin estiver habilitado)

- login: admin
- password: 123456

## Scripts

- pnpm dev: Next.js dev server
- pnpm build: Next.js build
- pnpm start: Next.js production server
- pnpm lint: ESLint
- pnpm tauri dev: Tauri dev
- pnpm tauri build: Tauri build
- pnpm tauri:clean: Cargo clean

## Notas

- O build do Next.js usa output export para o Tauri (ver [next.config.ts](next.config.ts)).
- Os dados sao locais; nao existe backend externo.
