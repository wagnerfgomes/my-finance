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

## Requisitos do Sistema

- Node.js 20+
- pnpm
- Rust (rustup)
- Cargo
- Dependencias nativas do Tauri conforme sua distro

Para Linux, veja as dependencias abaixo e a doc oficial do Tauri:
https://tauri.app/v1/guides/getting-started/prerequisites#linux

### Linux (Debian/Ubuntu)

```bash
sudo apt update && sudo apt install libwebkit2gtk-4.1-dev build-essential curl wget file libssl-dev libgtk-3-dev libayatana-appindicator3-dev librsvg2-dev
```

## Instalacao e desenvolvimento local

### 1) Instalar dependencias

```bash
pnpm install
```

### 2) Rodar apenas o web UI

```bash
pnpm dev
```

### 3) Rodar o app desktop (Tauri)

```bash
pnpm tauri dev
```

## Build desktop

```bash
pnpm tauri build
```

## Distribuicao no Linux (Ubuntu/Debian e Arch Linux)

Em distros bleeding-edge, AppImage costuma dar conflito com GTK/Wayland. A recomendacao aqui e gerar o pacote .deb nativo e, no Arch, converter para pacote do sistema.

### 1) Gerar o .deb

```bash
pnpm tauri build --bundles deb
```

O pacote gerado fica em (use a versao definida em src-tauri/tauri.conf.json):
`src-tauri/target/release/bundle/deb/my-finance_<versao>_amd64.deb`

### 2) Instalar o aplicativo

#### Ubuntu / Debian / Mint

```bash
sudo apt install ./src-tauri/target/release/bundle/deb/my-finance_<versao>_amd64.deb
```

#### Arch Linux / Manjaro (via debtap)

```bash
yay -S debtap
sudo debtap -u
cd src-tauri/target/release/bundle/deb/
debtap my-finance_<versao>_amd64.deb
sudo pacman -U --assume-installed gtk my-finance-<versao>-1-x86_64.pkg.tar.zst
```

Ao rodar o debtap, voce pode aceitar os valores padrao apertando Enter.

### Problemas comuns no Linux

- Erro ao abrir AppImage (GTK/Wayland): prefira o fluxo .deb acima.
- Falta de WebKitGTK: revise as dependencias do Tauri para sua distro.
- Arch com Wayland: use o pacote convertido via debtap para evitar incompatibilidades.

## Windows e macOS

Para instrucoes de empacotamento e distribuicao, siga a documentacao oficial do Tauri:
https://tauri.app/v1/guides/building/

## Banco de Dados

O app usa SQLite com migrations em src-tauri/migrations.

- 0001_create_models.sql: cria as tabelas user, transactions, items_interest
- 002_create_adimin.sql: insere um usuario admin padrao

Por padrao, o runtime do Tauri aplica apenas a migration 0001 no entrypoint Rust. Se quiser o seed do admin, adicione a migration 002 em [src-tauri/src/lib.rs](src-tauri/src/lib.rs).

## Credenciais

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
