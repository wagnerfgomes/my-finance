# Documento de Requisitos — Sistema de Gestão Financeira

> **Stack:** Next.js + Tauri + SQLite
> **Tipo:** Aplicação desktop local (single-user)
> **Versão:** 1.0
> **Data:** 2026-05-11

---

## Sumário

1. [Visão Geral](#visão-geral)
2. [Convenções](#convenções)
3. [Requisitos Funcionais](#requisitos-funcionais)
   - [DB — Banco de Dados e Schema](#db--banco-de-dados-e-schema)
   - [AUT — Autenticação](#aut--autenticação)
   - [DSH — Dashboard](#dsh--dashboard)
   - [GRF — Gráfico de Linhas](#grf--gráfico-de-linhas)
   - [ENT — Entradas](#ent--entradas)
   - [GST — Gastos](#gst--gastos)
   - [GRD — Guardado e Metas](#grd--guardado-e-metas)
   - [WSH — Lista de Desejos](#wsh--lista-de-desejos)
   - [LST — Listas de Recentes](#lst--listas-de-recentes)
   - [BUD — Orçamento por Categoria](#bud--orçamento-por-categoria)
   - [REC — Transações Recorrentes](#rec--transações-recorrentes)
   - [REL — Relatórios e Exportação](#rel--relatórios-e-exportação)
   - [CFG — Configurações](#cfg--configurações)
   - [SYS — Sistema](#sys--sistema)
4. [Requisitos Não-Funcionais](#requisitos-não-funcionais)
5. [Modelagem de Entidades](#modelagem-de-entidades)
6. [Backlog de Desenvolvimento](#backlog-de-desenvolvimento)

---

## Visão Geral

Aplicação desktop para controle financeiro pessoal. Dashboard única, sem navegação entre páginas, com inputs rápidos para registrar movimentações, visualização gráfica do comportamento financeiro e gestão de metas e desejos.

---

## Convenções

- **Prefixos de ID:** cada requisito tem um código no formato `XXX-NNN`, onde `XXX` é a categoria e `NNN` é o número sequencial.
- **Prioridade:** 🔴 Crítica · 🟡 Importante · 🟢 Desejável
- **Valores monetários:** sempre armazenados em centavos (INTEGER) para evitar problemas de precisão de ponto flutuante.
- **Datas:** formato ISO 8601 (`YYYY-MM-DD HH:MM:SS`) em TEXT no SQLite.

---

## Requisitos Funcionais

### DB — Banco de Dados e Schema

**DB-001** 🔴 — Inicialização do banco
O sistema deve criar o arquivo SQLite na primeira execução em um diretório padrão do usuário (via API do Tauri).
*Fluxo:* na inicialização do app, verificar se o arquivo do banco existe; se não, criar e executar as migrations iniciais; se sim, verificar versão atual e aplicar migrations pendentes.

**DB-002** 🔴 — Sistema de migrations
O sistema deve ter um mecanismo de versionamento de schema para suportar evoluções futuras.
*Fluxo:* tabela `schema_migrations` armazena versões já aplicadas; ao subir o app, comparar versões disponíveis com aplicadas e rodar as faltantes em ordem.

**DB-003** 🔴 — Seed inicial de categorias
Ao criar o banco, o sistema deve popular categorias padrão de entrada (Salário, Freelance, Investimento, Outros) e saída (Alimentação, Transporte, Moradia, Lazer, Saúde, Educação, Compras, Outros).
*Fluxo:* migration específica de seed roda uma única vez após a criação das tabelas.

**DB-004** 🟡 — Índices de performance
Criar índices em colunas usadas em consultas frequentes do gráfico e listas.
*Fluxo:* índices em `transactions.transaction_date`, `transactions.type`, `transactions.category_id`.

---

### AUT — Autenticação

**AUT-001** 🔴 — Tela de login
A primeira tela do app deve solicitar credencial para acessar os dados.
*Fluxo:* ao abrir o app, se não houver sessão ativa, exibir a tela de login com input de senha/PIN e botão "Entrar". Após validação, redirecionar para a dashboard.

**AUT-002** 🔴 — Cadastro inicial
Na primeira execução, se não houver usuário cadastrado, exibir tela de cadastro em vez de login.
*Fluxo:* detectar ausência de registro em `users`; mostrar formulário com nome e senha (com confirmação); criar usuário; redirecionar para login ou diretamente para dashboard.

**AUT-003** 🔴 — Hash de senha
A senha nunca deve ser armazenada em texto puro.
*Fluxo:* aplicar algoritmo de hash (bcrypt/argon2) com salt antes de gravar no banco; na validação, comparar hash gerado da senha digitada com o armazenado.

**AUT-004** 🟡 — Sessão local
Após login, manter sessão ativa enquanto o app estiver aberto.
*Fluxo:* armazenar estado de autenticação em memória (não em disco); ao fechar o app, sessão é descartada; próxima abertura exige login novamente.

**AUT-005** 🟢 — Bloqueio por tentativas
Após N tentativas erradas, bloquear login por um período.
*Fluxo:* contador de tentativas falhas em memória; após 5 erros, mostrar contador regressivo de 30 segundos antes de permitir nova tentativa.

**AUT-006** 🟢 — Logout manual
Permitir ao usuário encerrar a sessão sem fechar o app.
*Fluxo:* botão de logout no canto superior da dashboard; ao clicar, limpar sessão e voltar para tela de login.

---

### DSH — Dashboard

**DSH-001** 🔴 — Layout único sem navegação ✅
Toda a aplicação acontece em uma única tela, sem rotas ou menus de navegação.
*Fluxo:* layout em grid dividido em zonas (header, cards de resumo, gráfico, inputs rápidos, listas, wishlist); cada zona é independente e atualizada conforme o usuário interage.

**DSH-002** 🔴 — Cards de resumo do período
Exibir três cards no topo da dashboard: total de entradas, total de gastos e total guardado no período selecionado.
*Fluxo:* ao mudar o filtro de período global, recalcular as três somas via query agregada e atualizar os valores. Cada card mostra o valor em destaque e um rótulo descritivo.

**DSH-003** 🟡 — Comparativo com período anterior
Cada card deve mostrar variação percentual em relação ao período imediatamente anterior.
*Fluxo:* calcular soma do período atual e do anterior; aplicar fórmula `((atual - anterior) / anterior) * 100`; exibir com seta para cima/baixo e cor (verde/vermelho) conforme o tipo de variação seja positiva ou negativa para o contexto.

**DSH-004** 🔴 — Filtro de período global
Header da dashboard deve permitir alternar entre: diário, semanal, mensal, anual.
*Fluxo:* botão segmentado com as 4 opções; ao selecionar, todos os componentes da dashboard (cards, gráfico, listas) são recalculados com base no novo período.

**DSH-005** 🟢 — Saldo total em destaque
Exibir saldo atual (entradas - gastos - guardado) em destaque no header, independente do filtro.
*Fluxo:* soma global de todas as transações; valor sempre visível, independentemente do filtro de período, com cor neutra (ou vermelho se negativo).

**DSH-006** 🟢 — Saudação personalizada
Mostrar saudação com nome do usuário no header.
*Fluxo:* buscar nome do usuário logado; aplicar saudação contextual ("Bom dia, João") baseada no horário do sistema.

---

### GRF — Gráfico de Linhas

**GRF-001** 🔴 — Gráfico com três séries
Exibir gráfico de linhas com três séries: entradas, saídas e guardado.
*Fluxo:* eixo X representa o tempo (granularidade conforme filtro); eixo Y representa valores em moeda; três linhas com cores distintas; legenda identificando cada série.

**GRF-002** 🔴 — Respeitar filtro de período
O gráfico deve se ajustar ao filtro global de período (diário, semanal, mensal, anual).
*Fluxo:* diário agrupa por hora ou exibe transações individuais do dia; semanal agrupa por dia da semana; mensal agrupa por dia do mês; anual agrupa por mês.

**GRF-003** 🟡 — Tooltip interativo
Ao passar o mouse sobre um ponto, mostrar tooltip com data e valores das três séries naquele ponto.
*Fluxo:* hover detecta posição X; recupera dados correspondentes; exibe card flutuante com data formatada e valores de entrada, saída e guardado.

**GRF-004** 🟡 — Toggle de séries
Permitir esconder/mostrar cada série clicando na legenda.
*Fluxo:* clique na legenda da série alterna sua visibilidade; demais séries continuam visíveis e o eixo Y se reescala automaticamente.

**GRF-005** 🟢 — Estado vazio
Quando não houver dados no período selecionado, exibir mensagem amigável em vez de gráfico vazio.
*Fluxo:* checar se a query retornou linhas; se vazio, renderizar placeholder com texto ("Nenhum dado no período") e ilustração ou ícone.

**GRF-006** 🟢 — Filtro adicional por categoria
Permitir filtrar o gráfico por uma ou mais categorias.
*Fluxo:* dropdown multiseleção próximo ao gráfico; ao selecionar categorias, refazer a query com cláusula `WHERE category_id IN (...)`.

---

### ENT — Entradas

**ENT-001** 🔴 — Formulário rápido de entrada
Exibir formulário compacto na dashboard para registrar uma nova entrada.
*Fluxo:* campos: valor (obrigatório), categoria (select com categorias do tipo `income`), descrição (opcional), data (default hoje), forma de recebimento (opcional). Botão "Adicionar entrada".

**ENT-002** 🔴 — Validação do valor
O campo de valor deve aceitar apenas números positivos com até duas casas decimais.
*Fluxo:* máscara monetária no input; bloquear valores ≤ 0; exibir mensagem de erro abaixo do campo quando inválido.

**ENT-003** 🔴 — Persistência da entrada
Ao salvar, a entrada deve ser gravada no banco e refletida imediatamente em todos os componentes da dashboard.
*Fluxo:* inserir registro em `transactions` com `type = 'income'`; revalidar dados dos cards, gráfico e lista de recentes; limpar formulário; mostrar feedback de sucesso (toast).

**ENT-004** 🟡 — Edição de entrada
Permitir editar uma entrada já registrada a partir da lista de recentes.
*Fluxo:* clique em um item da lista abre um modal/painel com o formulário pré-preenchido; ao salvar, atualizar o registro em `transactions` e revalidar a dashboard.

**ENT-005** 🟡 — Exclusão de entrada
Permitir excluir uma entrada com confirmação.
*Fluxo:* ícone de lixeira ao lado do item; clique abre confirmação; ao confirmar, marcar `deleted_at` (soft delete) e revalidar dashboard.

---

### GST — Gastos

**GST-001** 🔴 — Formulário rápido de gasto
Exibir formulário compacto na dashboard para registrar um novo gasto.
*Fluxo:* idêntico ao de entrada, mas categorias são do tipo `expense` e forma de pagamento (dinheiro, débito, crédito, pix). Botão "Adicionar gasto".

**GST-002** 🔴 — Validação do valor
Mesmas regras de ENT-002.

**GST-003** 🔴 — Persistência do gasto
Inserir em `transactions` com `type = 'expense'`; revalidar dashboard.
*Fluxo:* idêntico a ENT-003.

**GST-004** 🟡 — Edição e exclusão
Mesmas regras de ENT-004 e ENT-005.

**GST-005** 🟢 — Aviso de estouro de orçamento
Ao adicionar um gasto que ultrapasse o orçamento da categoria, exibir aviso (não bloqueia).
*Fluxo:* após validar formulário, antes de salvar, somar gastos do mês na categoria + valor atual; se ultrapassar orçamento definido, mostrar diálogo com opção de continuar ou cancelar.

---

### GRD — Guardado e Metas

**GRD-001** 🔴 — Registrar valor guardado
Permitir registrar transferência de valor para a "poupança" (separado de entrada e gasto).
*Fluxo:* botão ou aba "Guardar valor" abre formulário com valor, meta associada (opcional) e descrição. Ao salvar, gravar em `transactions` com `type = 'savings'`.

**GRD-002** 🟡 — Criação de metas de economia
Permitir criar metas com nome, valor-alvo e prazo opcional.
*Fluxo:* seção de metas na dashboard com botão "Nova meta"; modal com nome, valor-alvo, deadline (opcional); ao salvar, criar registro em `savings_goals`.

**GRD-003** 🟡 — Progresso da meta
Cada meta deve exibir barra de progresso com valor atual / valor-alvo e percentual.
*Fluxo:* somar valores de transações `savings` vinculadas à meta; calcular percentual; renderizar barra preenchida proporcionalmente.

**GRD-004** 🟢 — Conclusão automática de meta
Quando o valor acumulado atingir o alvo, marcar meta como concluída e exibir celebração.
*Fluxo:* após cada nova transação de poupança, verificar se total ≥ alvo; se sim, atualizar `status = 'completed'`; exibir toast/animação de conquista.

**GRD-005** 🟢 — Resgate de valor guardado
Permitir retirar valor de uma meta (transação de saída do guardado).
*Fluxo:* ação "Resgatar" abre formulário com valor; ao salvar, gravar transação de poupança com valor negativo (ou flag `is_withdrawal`); atualizar progresso.

---

### WSH — Lista de Desejos

**WSH-001** 🔴 — Adicionar item à wishlist
Permitir cadastrar item com nome e preço estimado.
*Fluxo:* botão "Adicionar desejo" abre formulário com nome (obrigatório), preço estimado (obrigatório), prioridade (baixa/média/alta), URL (opcional), notas (opcional). Ao salvar, gravar em `wishlist`.

**WSH-002** 🔴 — Listagem de desejos
Exibir todos os itens pendentes da wishlist em formato de cards ou lista.
*Fluxo:* query em `wishlist` filtrando `status = 'pending'`; renderizar cada item com nome, preço, prioridade visualmente destacada (cor ou ícone) e ações.

**WSH-003** 🟡 — Marcar como comprado
Permitir marcar um desejo como comprado, opcionalmente criando uma transação de gasto.
*Fluxo:* botão "Comprei" no item; abre confirmação com opção de gerar gasto automaticamente (categoria, valor real); ao confirmar, atualizar `status = 'purchased'` e (se opção marcada) inserir transação em `transactions` e vincular via `purchased_transaction_id`.

**WSH-004** 🟡 — Descartar item
Permitir remover um desejo da lista sem marcar como comprado.
*Fluxo:* botão "Descartar"; atualiza `status = 'discarded'`; item some da listagem padrão mas permanece no histórico.

**WSH-005** 🟢 — Ordenação por prioridade
Lista deve ordenar por prioridade (alta primeiro) e secundariamente por data de criação.
*Fluxo:* `ORDER BY priority DESC, created_at DESC`.

**WSH-006** 🟢 — Cálculo de viabilidade
Mostrar para cada item quanto tempo levaria para juntar o valor com base na média de "guardado" dos últimos meses.
*Fluxo:* calcular média de poupança mensal; dividir valor do item pela média; exibir estimativa ("aprox. 3 meses").

---

### LST — Listas de Recentes

**LST-001** 🔴 — Lista de entradas recentes
Exibir as últimas N entradas (default 5-10) com data, descrição, categoria e valor.
*Fluxo:* query `SELECT ... WHERE type='income' AND deleted_at IS NULL ORDER BY transaction_date DESC LIMIT 10`.

**LST-002** 🔴 — Lista de gastos recentes
Idêntico a LST-001, mas para `type='expense'`.

**LST-003** 🟡 — Ações inline
Cada item da lista deve ter ações de editar e excluir acessíveis sem sair da dashboard.
*Fluxo:* ao passar o mouse no item, revelar ícones de ação; clique em editar abre modal de edição; clique em excluir abre confirmação.

**LST-004** 🟢 — Scroll/paginação
Se houver mais itens que o limite exibido, permitir carregar mais.
*Fluxo:* botão "Ver mais" ao final da lista carrega próximo batch via query com OFFSET.

**LST-005** 🟢 — Indicador visual por categoria
Mostrar cor/ícone da categoria ao lado de cada item.
*Fluxo:* join com tabela `categories` traz cor e ícone; renderizar como badge ou marcador lateral.

---

### BUD — Orçamento por Categoria

**BUD-001** 🟡 — Definir orçamento mensal
Permitir definir teto de gasto mensal por categoria.
*Fluxo:* configuração acessível via modal; lista categorias de despesa; campo de valor para cada uma; salvar em `budgets`.

**BUD-002** 🟡 — Indicador de progresso
Exibir barra de progresso por categoria com gasto atual vs orçamento.
*Fluxo:* somar gastos do mês atual por categoria; comparar com teto; renderizar barra colorida (verde até 70%, amarelo 70-100%, vermelho >100%).

**BUD-003** 🟢 — Alerta de aproximação do limite
Notificar quando uma categoria atingir 80% do orçamento.
*Fluxo:* após cada novo gasto, recalcular percentual; se cruzar 80%, exibir toast informativo.

---

### REC — Transações Recorrentes

**REC-001** 🟡 — Cadastrar recorrência
Permitir cadastrar transação que se repete em intervalos definidos (diário, semanal, mensal, anual).
*Fluxo:* checkbox "É recorrente" no formulário de transação revela campos de frequência e dia; ao salvar, criar registro em `recurring_transactions`.

**REC-002** 🟡 — Geração automática
Na inicialização do app, gerar transações para datas passadas pendentes de recorrências ativas.
*Fluxo:* para cada recorrência ativa, calcular próximas ocorrências desde `next_occurrence` até hoje; inserir transações correspondentes em `transactions`; atualizar `next_occurrence`.

**REC-003** 🟢 — Listagem e gestão
Tela/modal de gestão de recorrências ativas.
*Fluxo:* listar registros de `recurring_transactions` com `is_active = true`; permitir editar, pausar ou excluir.

---

### REL — Relatórios e Exportação

**REL-001** 🟢 — Exportar para CSV
Botão para exportar transações do período filtrado em formato CSV.
*Fluxo:* gerar string CSV com cabeçalho e linhas; abrir diálogo de salvar arquivo (via API Tauri); usuário escolhe local e nome.

**REL-002** 🟢 — Backup do banco
Permitir copiar o arquivo SQLite para outro local como backup.
*Fluxo:* botão "Backup"; abre diálogo de pasta destino; copiar arquivo do banco para o destino com timestamp no nome.

**REL-003** 🟢 — Restauração de backup
Permitir restaurar um backup .sqlite anterior, substituindo o atual.
*Fluxo:* botão "Restaurar"; abre diálogo de seleção de arquivo; validar que é um SQLite válido com schema compatível; após confirmação, substituir banco e reiniciar app.

---

### CFG — Configurações

**CFG-001** 🟡 — Gerenciar categorias
Permitir criar, editar e desativar categorias personalizadas.
*Fluxo:* modal de configurações com aba "Categorias"; lista as existentes; botões para nova, editar e desativar (não excluir, pois há FK de transações).

**CFG-002** 🟢 — Tema claro/escuro
Alternar entre temas.
*Fluxo:* toggle no header ou modal de configurações; aplicar classe CSS global e persistir preferência em `app_settings`.

**CFG-003** 🟢 — Moeda padrão
Permitir escolher moeda exibida (BRL, USD, EUR, etc.).
*Fluxo:* configuração em `app_settings`; afeta apenas formatação de exibição, valores no banco continuam em centavos.

**CFG-004** 🟢 — Alterar senha
Permitir alterar a senha de login.
*Fluxo:* formulário com senha atual + nova senha + confirmação; valida senha atual; gera novo hash; atualiza `users.password_hash`.

---

### SYS — Sistema

**SYS-001** 🔴 — Inicialização do Tauri
App deve abrir em janela única dimensionada adequadamente (mínimo 1024x768).
*Fluxo:* configurar janela no `tauri.conf.json` com tamanho mínimo e título.

**SYS-002** 🟡 — Atalhos de teclado
Atalhos para ações frequentes: `Ctrl+E` nova entrada, `Ctrl+G` novo gasto, `Ctrl+S` guardar valor, `Esc` fechar modal.
*Fluxo:* listener global de teclado mapeia combinações para handlers de UI.

**SYS-003** 🟢 — Feedback visual de ações
Todas as ações de escrita devem ter feedback (toast de sucesso/erro).
*Fluxo:* componente global de toast escuta eventos da camada de dados; renderiza mensagem temporária no canto da tela.

**SYS-004** 🟢 — Tratamento de erros
Erros do banco ou validação devem ser exibidos de forma amigável, sem travar a interface.
*Fluxo:* try/catch nas chamadas ao backend Tauri; mensagens de erro padronizadas; logs detalhados via API do Tauri para arquivo local.

---

## Requisitos Não-Funcionais

**NFR-001** — Resposta de UI em até 200ms para operações locais.
**NFR-002** — App deve funcionar 100% offline (todas as operações locais).
**NFR-003** — Dados sensíveis (senha) sempre armazenados com hash.
**NFR-004** — Compatibilidade: Windows 10+, macOS 11+, Linux (Ubuntu 20.04+).
**NFR-005** — Tamanho final do binário Tauri inferior a 20MB.
**NFR-006** — Banco de dados deve suportar pelo menos 100.000 transações sem degradação perceptível de performance.

---

## Modelagem de Entidades

### `users`
Representa o usuário do sistema. Em V1 é single-user, mas a tabela está preparada para evolução.

| Campo | Tipo | Descrição |
|---|---|---|
| id | INTEGER PK | Identificador único |
| name | TEXT | Nome de exibição |
| password_hash | TEXT | Hash da senha (bcrypt/argon2) |
| created_at | TEXT | Timestamp ISO 8601 |
| updated_at | TEXT | Timestamp ISO 8601 |

---

### `categories`
Categorias de classificação de transações. Separa entradas de saídas via campo `type`.

| Campo | Tipo | Descrição |
|---|---|---|
| id | INTEGER PK | Identificador único |
| name | TEXT | Nome da categoria |
| type | TEXT | Enum: `income` ou `expense` |
| color | TEXT | Cor em hex para gráficos e badges |
| icon | TEXT | Nome do ícone (opcional) |
| is_default | INTEGER | 1 se categoria padrão do sistema, 0 se criada pelo usuário |
| is_active | INTEGER | 1 ativa, 0 desativada |
| created_at | TEXT | Timestamp ISO 8601 |

---

### `transactions`
Tabela central com todas as movimentações financeiras: entradas, saídas e poupança.

| Campo | Tipo | Descrição |
|---|---|---|
| id | INTEGER PK | Identificador único |
| type | TEXT | Enum: `income`, `expense`, `savings` |
| amount | INTEGER | Valor em centavos |
| description | TEXT | Descrição livre (opcional) |
| category_id | INTEGER FK | Referência a `categories` |
| payment_method | TEXT | Enum: `cash`, `debit`, `credit`, `pix`, `transfer` (opcional) |
| transaction_date | TEXT | Data do evento (ISO 8601) |
| savings_goal_id | INTEGER FK | Referência a `savings_goals` (opcional, apenas para type='savings') |
| recurring_id | INTEGER FK | Referência a `recurring_transactions` se gerada por recorrência |
| created_at | TEXT | Timestamp de criação |
| updated_at | TEXT | Timestamp de última edição |
| deleted_at | TEXT | Timestamp de exclusão (soft delete) |

---

### `savings_goals`
Metas de economia para dar contexto ao valor guardado.

| Campo | Tipo | Descrição |
|---|---|---|
| id | INTEGER PK | Identificador único |
| name | TEXT | Nome da meta |
| target_amount | INTEGER | Valor-alvo em centavos |
| deadline | TEXT | Data limite (opcional, ISO 8601) |
| status | TEXT | Enum: `active`, `completed`, `cancelled` |
| created_at | TEXT | Timestamp ISO 8601 |
| completed_at | TEXT | Timestamp de conclusão |

---

### `wishlist`
Itens que o usuário deseja comprar.

| Campo | Tipo | Descrição |
|---|---|---|
| id | INTEGER PK | Identificador único |
| name | TEXT | Nome do item |
| estimated_price | INTEGER | Preço estimado em centavos |
| priority | TEXT | Enum: `low`, `medium`, `high` |
| url | TEXT | Link do produto (opcional) |
| notes | TEXT | Notas livres |
| status | TEXT | Enum: `pending`, `purchased`, `discarded` |
| purchased_transaction_id | INTEGER FK | Referência à transação de gasto gerada |
| created_at | TEXT | Timestamp ISO 8601 |
| updated_at | TEXT | Timestamp ISO 8601 |

---

### `budgets`
Tetos de gasto mensais por categoria.

| Campo | Tipo | Descrição |
|---|---|---|
| id | INTEGER PK | Identificador único |
| category_id | INTEGER FK | Referência a `categories` (tipo expense) |
| monthly_limit | INTEGER | Limite em centavos |
| is_active | INTEGER | 1 ativo, 0 inativo |
| created_at | TEXT | Timestamp ISO 8601 |
| updated_at | TEXT | Timestamp ISO 8601 |

---

### `recurring_transactions`
Configuração de transações que se repetem automaticamente.

| Campo | Tipo | Descrição |
|---|---|---|
| id | INTEGER PK | Identificador único |
| type | TEXT | Enum: `income`, `expense` |
| amount | INTEGER | Valor em centavos |
| description | TEXT | Descrição |
| category_id | INTEGER FK | Referência a `categories` |
| frequency | TEXT | Enum: `daily`, `weekly`, `monthly`, `yearly` |
| day_of_period | INTEGER | Dia do mês (1-31) ou da semana (0-6) conforme frequência |
| next_occurrence | TEXT | Próxima data de geração (ISO 8601) |
| is_active | INTEGER | 1 ativa, 0 pausada |
| created_at | TEXT | Timestamp ISO 8601 |
| updated_at | TEXT | Timestamp ISO 8601 |

---

### `app_settings`
Preferências do usuário e estado do app.

| Campo | Tipo | Descrição |
|---|---|---|
| key | TEXT PK | Nome da preferência (ex: `theme`, `currency`) |
| value | TEXT | Valor serializado |
| updated_at | TEXT | Timestamp ISO 8601 |

---

### `schema_migrations`
Controle de versões do schema.

| Campo | Tipo | Descrição |
|---|---|---|
| version | TEXT PK | Identificador da migration (ex: `001_initial`) |
| applied_at | TEXT | Timestamp de aplicação |

---

### Relacionamentos

- `transactions.category_id` → `categories.id`
- `transactions.savings_goal_id` → `savings_goals.id`
- `transactions.recurring_id` → `recurring_transactions.id`
- `wishlist.purchased_transaction_id` → `transactions.id`
- `budgets.category_id` → `categories.id`
- `recurring_transactions.category_id` → `categories.id`

---

## Backlog de Desenvolvimento

A ordem segue dependências técnicas: cada fase desbloqueia a próxima. Recomenda-se concluir todos os itens 🔴 de uma fase antes de avançar.

### Fase 0 — Setup do Projeto
1. Inicializar projeto Next.js com Tauri configurado
2. Definir estrutura de pastas (frontend, backend Rust, migrations)
3. Configurar SQLite via crate `rusqlite` ou `sqlx` no backend Rust
4. Definir camada de comunicação Tauri ↔ Next.js (commands)

### Fase 1 — Schema e Migrations (DB)
1. **DB-002** — Implementar sistema de migrations
2. **DB-001** — Inicialização do banco na primeira execução
3. Criar migrations das tabelas: `users`, `categories`, `transactions`, `savings_goals`, `wishlist`, `budgets`, `recurring_transactions`, `app_settings`
4. **DB-003** — Seed de categorias padrão
5. **DB-004** — Criação de índices

### Fase 2 — Autenticação (AUT)
1. **AUT-003** — Implementar hash de senha (utilitário)
2. **AUT-002** — Tela de cadastro inicial
3. **AUT-001** — Tela de login
4. **AUT-004** — Sessão local em memória
5. **AUT-005** — Bloqueio por tentativas (opcional)
6. **AUT-006** — Logout manual (opcional)

### Fase 3 — Estrutura da Dashboard (DSH)
1. **DSH-001** — Layout em grid com zonas vazias (esqueleto)
2. **DSH-006** — Saudação personalizada
3. **DSH-004** — Filtro de período global (estado compartilhado, ainda sem efeito)
4. **DSH-005** — Saldo total no header

### Fase 4 — CRUD de Entradas e Gastos (ENT + GST)
1. **ENT-001** + **ENT-002** + **ENT-003** — Formulário e persistência de entrada
2. **GST-001** + **GST-002** + **GST-003** — Formulário e persistência de gasto
3. **LST-001** — Lista de entradas recentes
4. **LST-002** — Lista de gastos recentes
5. **LST-005** — Indicador visual por categoria
6. **ENT-004** + **GST-004** — Edição inline
7. **ENT-005** + **GST-004** — Exclusão (soft delete)
8. **LST-003** — Ações inline na lista

### Fase 5 — Cards de Resumo (DSH)
1. **DSH-002** — Cards de totais do período
2. **DSH-003** — Comparativo com período anterior

### Fase 6 — Gráfico de Linhas (GRF)
1. **GRF-001** — Estrutura básica do gráfico com três séries
2. **GRF-002** — Lógica de agregação por filtro de período
3. **GRF-005** — Estado vazio
4. **GRF-003** — Tooltip interativo
5. **GRF-004** — Toggle de séries
6. **GRF-006** — Filtro por categoria (opcional)

### Fase 7 — Guardado e Metas (GRD)
1. **GRD-001** — Registrar valor guardado
2. **GRD-002** — Criação de metas
3. **GRD-003** — Progresso da meta
4. **GRD-004** — Conclusão automática
5. **GRD-005** — Resgate de valor (opcional)

### Fase 8 — Lista de Desejos (WSH)
1. **WSH-001** — Adicionar item
2. **WSH-002** — Listagem
3. **WSH-005** — Ordenação por prioridade
4. **WSH-003** — Marcar como comprado (com criação de transação)
5. **WSH-004** — Descartar
6. **WSH-006** — Cálculo de viabilidade (opcional)

### Fase 9 — Orçamento (BUD)
1. **CFG-001** — Gerenciar categorias (pré-requisito)
2. **BUD-001** — Definir orçamento por categoria
3. **BUD-002** — Indicador de progresso
4. **BUD-003** — Alerta de aproximação
5. **GST-005** — Aviso de estouro ao adicionar gasto

### Fase 10 — Recorrências (REC)
1. **REC-001** — Cadastrar recorrência
2. **REC-002** — Geração automática na inicialização
3. **REC-003** — Gestão de recorrências

### Fase 11 — Configurações e Polimento (CFG + SYS)
1. **CFG-002** — Tema claro/escuro
2. **CFG-003** — Moeda padrão
3. **CFG-004** — Alterar senha
4. **SYS-002** — Atalhos de teclado
5. **SYS-003** — Feedback visual (toasts)
6. **SYS-004** — Tratamento de erros

### Fase 12 — Relatórios e Backup (REL)
1. **REL-001** — Exportar CSV
2. **REL-002** — Backup do banco
3. **REL-003** — Restauração de backup

### Fase 13 — Ajustes Finais
1. Revisão de UX e acessibilidade
2. Otimização de queries
3. Testes em diferentes sistemas operacionais
4. Empacotamento para distribuição (instaladores Windows/macOS/Linux)

---

## Observações Finais

- Os requisitos marcados como 🟢 podem ser adiados ou descartados sem prejuízo do MVP.
- O MVP funcional consiste nas fases 0 a 6 (todos os 🔴 e a maior parte dos 🟡).
- Como este projeto é para prática, recomenda-se executar uma fase por vez e revisar o resultado antes de avançar.
- Versionar o schema desde o início (DB-002) é essencial — refatorações são muito mais fáceis com migrations do que sem.
