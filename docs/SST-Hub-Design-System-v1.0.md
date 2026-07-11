# SST Hub Design System v1.0

## Objetivo

Criar uma identidade visual premium, sóbria e operacional para o SST Hub, mantendo o produto simples, rápido de entender e adequado ao uso diário por técnicos de segurança, RH e gestores.

## Princípios

- Clareza antes de ornamentação.
- Baixo ruído visual para uso contínuo durante o dia.
- Hierarquia forte para decisões rápidas.
- Aparência de SaaS B2B premium, com precisão industrial.
- Componentes reutilizáveis antes de estilos isolados.
- Nenhuma alteração de regra de negócio, banco, API ou fluxo operacional.

## Paleta Oficial

| Uso | Cor |
| --- | --- |
| Background principal | `#111315` |
| Sidebar | `#0F1114` |
| Cards e superfícies | `#181B1F` |
| Hover e superfícies ativas | `#21252B` |
| Verde oliva principal | `#556B2F` |
| Verde oliva claro | `#7D9555` |
| Dourado discreto | `#C8A34D` |
| Texto principal | `#F7F6F3` |
| Texto secundário | `#A7ADB5` |
| Texto auxiliar | `#7E848C` |
| Crítico | `#C24646` |
| Atenção | `#E0B648` |
| Sucesso | `#4FA06A` |

## Tipografia

- Fonte: Inter.
- Pesos usados: 400, 500, 600 e 700.
- Títulos usam alto contraste e peso 700.
- Labels e indicadores usam caixa alta com espaçamento moderado.
- Textos de apoio usam cinza claro para reduzir ruído.

## Componentes Base

### Shell

O `AppShell` centraliza:

- Sidebar desktop.
- Navegação mobile inferior.
- Topbar com busca, filtro de período, notificações e empresa ativa.
- Área principal com largura máxima controlada.

### Cards

Classes principais:

- `premium-card`
- `premium-card-soft`

Uso:

- Indicadores.
- Painéis de dashboard.
- Listas operacionais.
- Formulários.

### Formulários

Classes principais:

- `premium-label`
- `premium-input`
- `premium-button`
- `premium-button-primary`
- `premium-button-secondary`
- `premium-button-danger`

Padrão:

- Inputs escuros.
- Bordas discretas.
- Foco com dourado.
- Botões de ação principal em verde oliva.

### Tabelas

Classe principal:

- `premium-table`

Padrão:

- Cabeçalho em caixa alta.
- Divisórias sutis.
- Hover em linha.
- Texto enxuto para leitura rápida.

### Badges

Classe principal:

- `premium-badge`

Uso:

- Status.
- Prioridade.
- Categorias.
- Estados ativos/inativos.

## Decisões de UX

- A Central Operacional recebeu layout de três colunas: conversas, histórico e ações.
- O Dashboard foi orientado a indicadores executivos, não apenas contagem de registros.
- A página inicial passou a abrir com saudação e resumo operacional do dia.
- Formulários continuam simples, mas agora com aparência consistente e profissional.
- Relatórios ganharam ação clara de exportação, mantendo a lógica simulada existente.

## Limites Desta Sprint

Esta versão não altera:

- Schema Prisma.
- Serviços de negócio.
- Server Actions.
- Integração WhatsApp.
- Autenticação.
- Permissões.
- Regras de geração de envios, respostas, pendências ou ocorrências.

## Evolução Recomendada

- Criar biblioteca formal de componentes em `src/components/ui`.
- Adicionar estados vazios mais contextuais.
- Padronizar textos de status para português de produto.
- Criar componentes de gráfico reutilizáveis quando o volume de dados reais justificar.
- Testar contraste com ferramenta automatizada de acessibilidade.
