# SST Hub — Aurion Architecture v1.0

Documento de planejamento. Aurion nao deve ser implementado nesta Sprint.

## Objetivo

Aurion sera o copiloto do tecnico de seguranca. Ele devera responder perguntas operacionais a partir dos dados do SST Hub, sem substituir a decisao humana.

Exemplos futuros:

- Como foi o dia?
- Quais colaboradores nao responderam?
- Quais pendencias sao criticas?
- Quais setores possuem maior risco?
- Faca um resumo da semana.

## Principios

- IA nao deve ser dependencia critica do MVP.
- Classificacao por regras continua como fallback.
- Toda resposta assistida deve ser rastreavel.
- Dados devem ser escopados por `companyId`.
- Aurion nao deve acessar fornecedores externos diretamente pela UI.

## Camadas Futuras

### Data Context Layer

Responsavel por buscar dados estruturados:

- envios;
- respostas;
- pendencias;
- historico;
- setores;
- colaboradores;
- relatorios.

### Insight Service

Responsavel por transformar dados em contexto operacional:

- sumarizacao diaria;
- riscos por setor;
- pendencias criticas;
- tendencias;
- reincidencias.

### AI Provider Layer

Abstracao para modelos futuros.

Metodos sugeridos:

- `summarizeDay()`
- `answerOperationalQuestion()`
- `classifyFreeText()`
- `suggestActionPlan()`

### Human Review

Respostas sensiveis devem ser revisadas pelo tecnico antes de virar acao oficial.

## Entrada No Produto

Aurion deve entrar apenas depois de:

1. respostas e pendencias estarem maduras;
2. historico operacional existir;
3. relatorios simples funcionarem;
4. clientes reais validarem perguntas recorrentes.

## Riscos

- confianca excessiva em IA;
- interpretacao incorreta de relatos;
- exposicao de dados sensiveis;
- custo por uso;
- necessidade de auditoria.

## Recomendacao

No MVP e crescimento inicial, manter regras deterministicas. Usar Aurion primeiro como camada de resumo e apoio, nao como motor decisorio.

## Atualizacao Sprint 6

Aurion permanece fora da implementacao. A Sprint 6 cria apenas os dados estruturados que o Aurion precisara consumir no futuro:

- classificacoes persistidas;
- historico operacional por conversa;
- pendencias conectadas a planos de acao;
- evidencias de conclusao;
- indicadores de tendencia;
- relatorios operacionais exportaveis.

## Resumos Planejados

### Resumo Diario

- envios feitos no dia;
- respostas recebidas;
- pendencias abertas;
- planos de acao vencidos;
- conversas criticas abertas;
- principais categorias do dia.

### Resumo Semanal

- evolucao de categorias;
- setores mais recorrentes;
- colaboradores com mais alertas;
- pendencias resolvidas e vencidas;
- eficacia de planos de acao.

### Resumo Mensal

- tendencias consolidadas;
- reincidencias por setor;
- riscos persistentes;
- aderencia operacional;
- recomendacoes para reuniao gerencial.

## Alertas Explicaveis

Todo alerta futuro do Aurion deve exibir:

- dado usado;
- periodo considerado;
- regra ou criterio aplicado;
- confianca operacional;
- acao recomendada;
- responsavel humano pela decisao.

## Limite De Decisao

Aurion podera sugerir, resumir e organizar. Nao podera:

- encerrar atendimento sozinho;
- criar ocorrencia oficial sem revisao;
- alterar plano de acao sem confirmacao;
- enviar mensagem ao colaborador sem aprovacao humana.
