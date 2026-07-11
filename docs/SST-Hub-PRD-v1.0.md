# SST Hub — Product Requirements Document (PRD) v1.0

## 1. Visao do Produto

O SST Hub e uma plataforma SaaS para gestao operacional de Seguranca do Trabalho. A empresa utiliza um painel web para cadastrar colaboradores, perguntas, rotinas, pendencias e relatorios. O colaborador interage apenas pelo WhatsApp, sem instalar aplicativo.

O WhatsApp nao e o produto. Ele e o canal de comunicacao. O produto real e a inteligencia operacional criada a partir dos dados coletados diariamente: respostas, evidencias, pendencias, riscos, recorrencias e indicadores.

O objetivo e ajudar empresas a prevenir acidentes, melhorar a gestao de riscos, organizar evidencias para auditorias e reduzir atrito operacional em rotinas de SST.

## 2. Problema de Mercado

Empresas ainda controlam muitas rotinas de SST por planilhas, papel, grupos de WhatsApp soltos e comunicacao informal. Isso gera problemas como:

- baixa rastreabilidade das respostas;
- dificuldade para saber quem respondeu ou nao;
- pouca visibilidade sobre riscos recorrentes;
- perda de evidencias como fotos, audios e relatos;
- demora para transformar relatos de campo em pendencias;
- dificuldade para preparar relatorios de auditoria;
- sobrecarga do tecnico de seguranca com tarefas repetitivas.

O SST Hub resolve esse problema centralizando coleta, classificacao, pendencias, indicadores e historico em um fluxo simples para empresa e colaborador.

## 3. Publico-alvo

Publico inicial:

- pequenas e medias empresas com operacoes presenciais;
- construtoras;
- industrias;
- empresas de manutencao;
- operadores logisticos;
- prestadores de servicos com equipes em campo;
- consultorias de seguranca do trabalho;
- tecnicos e engenheiros de seguranca que atendem multiplos clientes.

Publico futuro:

- grandes empresas multiunidade;
- grupos economicos com varias filiais;
- empresas com necessidade de integracao com ERP, RH, BI ou sistemas de EHS.

## 4. Personas

### Gestor da Empresa

Quer visibilidade rapida sobre riscos, pendencias e conformidade. Nao quer operar detalhes tecnicos todos os dias, mas precisa saber se a empresa esta exposta.

### Tecnico de Seguranca

Quer coletar informacoes de campo, acompanhar respostas, tratar pendencias, registrar evidencias e gerar relatorios. Precisa de uma ferramenta simples, rapida e confiavel.

### RH ou Administrativo

Quer manter colaboradores, setores e registros organizados. Pode apoiar cadastros, comunicacoes e acompanhamento basico.

### Colaborador

Quer responder de forma simples pelo WhatsApp. Nao quer instalar aplicativo, lembrar senha ou navegar em sistema.

### Consultoria de SST

Quer atender varias empresas com padrao, historico, relatorios e acompanhamento centralizado.

## 5. Jornada do Usuario

### Jornada da Empresa

1. Empresa entra no painel.
2. Cadastra colaboradores.
3. Cadastra perguntas ou rotinas.
4. Gera envios automaticos.
5. Acompanha respostas.
6. Visualiza pendencias.
7. Trata ocorrencias.
8. Consulta dashboard.
9. Gera relatorios.
10. Usa historico para prevencao e auditoria.

### Jornada do Colaborador

1. Recebe pergunta pelo WhatsApp.
2. Responde com texto, sim/nao, foto, audio ou documento.
3. Pode relatar problema ou solicitar ajuda.
4. Recebe retorno do tecnico quando necessario.
5. Continua usando apenas WhatsApp.

### Jornada do Tecnico

1. Abre dashboard.
2. Identifica quem respondeu e quem nao respondeu.
3. Ve respostas criticas.
4. Assume atendimentos.
5. Cria ou acompanha pendencias.
6. Registra observacoes.
7. Fecha pendencias.
8. Gera relatorios por periodo.

## 6. Casos de Uso

- Cadastrar empresa.
- Cadastrar colaborador.
- Cadastrar pergunta diaria.
- Gerar envios para colaboradores ativos.
- Receber resposta do colaborador.
- Classificar resposta como normal ou critica.
- Criar pendencia automaticamente.
- Listar pendencias abertas.
- Acompanhar status de envio.
- Simular WhatsApp no MVP.
- Gerar relatorio diario simples.
- Consultar dashboard operacional.
- Futuramente assumir atendimento humano.
- Futuramente receber fotos, audios e documentos.

## 7. Requisitos Funcionais

### MVP

- Permitir cadastro de colaboradores.
- Permitir cadastro de perguntas.
- Listar colaboradores ativos e inativos.
- Listar perguntas ativas.
- Gerar envios diarios para combinacoes de colaboradores ativos e perguntas ativas.
- Evitar duplicidade de envio no mesmo dia.
- Simular envio por WhatsApp.
- Registrar respostas simuladas.
- Criar pendencias para respostas criticas.
- Mostrar dashboard com indicadores basicos.
- Mostrar relatorio simples por periodo.

### Pos-MVP

- Receber webhook real do WhatsApp.
- Registrar conversas.
- Permitir atendimento humano pelo painel.
- Classificar respostas automaticamente.
- Receber fotos, audios, videos e documentos.
- Gerar relatorios PDF e Excel.
- Controlar unidades, setores e turnos.
- Controlar usuarios, permissoes e auditoria.
- Criar planos e cobranca.

## 8. Requisitos Nao Funcionais

- Interface simples e profissional.
- Baixo custo operacional no MVP.
- Arquitetura preparada para escala.
- Multiempresa desde o modelo de dados.
- Separacao clara entre services, UI e integracoes.
- TypeScript em todo o sistema.
- PostgreSQL como banco principal.
- Prisma como ORM.
- Next.js App Router como base web.
- Tailwind para UI.
- Server Actions para fluxos simples do painel.
- Camada de abstracao para WhatsApp.
- Logs para eventos importantes.
- Preparacao futura para auditoria.
- Evitar acoplamento direto com fornecedor externo.

## 9. Arquitetura do Sistema

Arquitetura inicial:

```txt
Painel Web Next.js
  -> Server Actions / API Routes
  -> Services de negocio
  -> Prisma
  -> PostgreSQL

WhatsApp simulado
  -> WhatsAppProvider
  -> MessageDelivery
  -> Answer
  -> PendingItem
```

Principios:

- UI nao acessa Prisma diretamente.
- Prisma fica em `src/lib/prisma.ts` e services.
- Regras de negocio ficam em `src/services`.
- Integracoes externas ficam atras de interfaces.
- MVP usa WhatsApp simulado.
- Integracao real deve ser plugada sem reescrever regras de negocio.

## 10. Arquitetura de Banco de Dados

Entidades atuais:

- `Company`
- `User`
- `Employee`
- `Question`
- `MessageDelivery`
- `Answer`
- `PendingItem`

Entidades futuras:

- `Conversation`
- `Message`
- `Attachment`
- `HumanAttendance`
- `Comment`
- `Unit`
- `Department`
- `Shift`
- `AuditLog`
- `Subscription`
- `Plan`
- `Classification`

Diretriz multi-tenant:

- Toda entidade operacional deve possuir `companyId`.
- Consultas devem sempre filtrar por empresa.
- No MVP sem autenticacao, a empresa atual pode ser a primeira empresa cadastrada.
- Ao implementar autenticacao, `companyId` deve vir da sessao do usuario.

## 11. Arquitetura WhatsApp

O sistema deve utilizar uma camada de abstracao chamada `WhatsAppProvider`.

Metodos planejados:

- `sendMessage()`
- `receiveMessage()`
- `sendTemplate()`
- `sendMedia()`
- `receiveWebhook()`

Implementacoes:

- `SimulatedWhatsAppProvider` no MVP.
- `MetaWhatsAppProvider` no futuro.
- Possivel `TwilioWhatsAppProvider` ou `Dialog360Provider` se fizer sentido comercial.

Regra arquitetural:

- Nenhuma regra de negocio deve depender diretamente da API da Meta.
- O service de envios chama a abstracao, nao o fornecedor final.

## 12. Fluxo de Conversas

Fluxo futuro:

1. Sistema gera envio.
2. WhatsAppProvider envia mensagem.
3. Colaborador responde.
4. Webhook recebe resposta.
5. Sistema vincula resposta ao envio.
6. Resposta entra no historico da conversa.
7. Classificacao automatica analisa conteudo.
8. Pendencia ou atendimento pode ser criado.

No MVP:

- envio e resposta podem ser simulados;
- conversas completas ainda nao sao obrigatorias;
- historico basico fica em `MessageDelivery` e `Answer`.

## 13. Fluxo de Pendencias

Pendencias representam trabalho que precisa ser acompanhado.

Gatilhos iniciais:

- resposta critica;
- ausencia de resposta;
- relato de condicao insegura;
- problema com EPI;
- incidente ou quase acidente.

Fluxo:

1. Sistema identifica evento.
2. Cria `PendingItem`.
3. Define tipo, status, descricao e prazo.
4. Tecnico acompanha no painel.
5. Tecnico resolve ou cancela.
6. Historico fica disponivel para relatorio.

## 14. Fluxo de Atendimento Humano

Fluxo futuro:

1. Colaborador envia mensagem solicitando ajuda ou relatando problema.
2. Sistema classifica como atendimento necessario.
3. Atendimento e aberto.
4. Tecnico assume.
5. Tecnico responde pelo painel.
6. Conversa continua pelo WhatsApp.
7. Atendimento e encerrado.
8. Evidencias ficam salvas.

No MVP:

- atendimento humano ainda nao sera implementado;
- arquitetura deve evitar bloquear esse caminho.

## 15. Fluxo de Relatorios

Relatorio diario:

- perguntas enviadas;
- respostas recebidas;
- nao respondidas;
- pendencias abertas;
- ocorrencias;
- evidencias anexadas;
- tempo medio de resposta.

Relatorio semanal:

- evolucao de respostas;
- ranking de setores;
- tendencias;
- reincidencias;
- areas criticas.

Relatorio mensal:

- KPIs consolidados;
- comparativos;
- historico;
- plano de acao;
- evidencias para auditoria.

No MVP:

- relatorio simples por periodo;
- resumo de envios, respostas, pendencias e taxa de resposta.

## 16. Dashboard

O dashboard deve responder rapidamente:

- quantos colaboradores existem;
- quantos colaboradores estao ativos;
- quantas perguntas estao ativas;
- quantos envios foram feitos hoje;
- quantas respostas chegaram hoje;
- quem nao respondeu;
- quantas pendencias estao abertas;
- quais pendencias sao criticas;
- quais setores aparecem com mais risco.

MVP:

- colaboradores ativos;
- perguntas ativas;
- envios de hoje;
- respondidos hoje;
- pendencias abertas;
- ultimas respostas;
- pendencias recentes.

## 17. KPIs

KPIs iniciais:

- total de colaboradores ativos;
- total de perguntas ativas;
- envios do dia;
- taxa de resposta diaria;
- respostas criticas;
- pendencias abertas;
- pendencias vencidas;
- tempo medio de resposta.

KPIs futuros:

- reincidencia por colaborador;
- reincidencia por setor;
- ranking de EPIs mais citados;
- areas com maior risco;
- tempo medio de resolucao;
- volume de atendimentos;
- tendencia mensal de ocorrencias.

## 18. Roadmap do Produto

### Sprint 1: Fundacao

- Projeto Next.js.
- Prisma.
- PostgreSQL.
- Layout base.
- Schema inicial.
- Seed.

### Sprint 2: Cadastros operacionais

- Colaboradores.
- Perguntas.
- Validacoes.
- Listagens reais.

### Sprint 3: Envios diarios

- Geracao de envios.
- Evitar duplicidade.
- WhatsApp simulado.
- Lista de envios do dia.

### Sprint 4: Respostas e pendencias

- Simular resposta.
- Classificar resposta critica.
- Criar pendencia automatica.
- Atualizar dashboard.

### Sprint 5: Relatorios simples

- Filtro por periodo.
- Resumo diario.
- Exportacao CSV inicial.

### Sprint 6: Conversas e atendimento

- Historico de mensagens.
- Atendimento humano.
- Comentarios internos.

### Sprint 7: WhatsApp real

- Provider Meta.
- Webhook.
- Templates.
- Eventos de entrega.

### Sprint 8: Multiempresa avancado

- Usuarios.
- Autenticacao.
- Permissoes.
- Filiais e setores.

## 19. Estrategia de Escalabilidade

MVP:

- Next.js fullstack.
- PostgreSQL gerenciado.
- Prisma.
- Vercel para app.
- Supabase ou Neon para banco.

Crescimento:

- filas para envios;
- workers para processamento assicrono;
- logs estruturados;
- rate limiting;
- cache para dashboards;
- particionamento logico por empresa.

Escala:

- separar workers de mensageria;
- usar filas como BullMQ, SQS ou equivalente;
- armazenar midias em object storage;
- eventos para classificacao e IA;
- observabilidade com traces e metricas.

Recomendacao atual:

- manter Next.js fullstack no MVP;
- preparar services para futura extracao;
- evitar microservicos antes de validacao comercial.

## 20. Estrategia de Seguranca

MVP:

- variaveis sensiveis em `.env`;
- sem credenciais no codigo;
- validacao server-side;
- separacao por `companyId`;
- logs sem dados sensiveis desnecessarios.

Futuro:

- autenticacao;
- controle de permissoes;
- criptografia em repouso quando aplicavel;
- auditoria de acoes;
- politica de retencao;
- LGPD;
- mascaramento de dados pessoais;
- backups automatizados;
- controle de acesso a anexos.

## 21. Estrategia Multiempresa (Multi-tenant)

Modelo recomendado:

- banco compartilhado;
- separacao por `companyId`;
- indices compostos com `companyId`;
- consultas sempre escopadas por empresa;
- autenticacao futura define empresa ativa.

Vantagens:

- menor custo;
- operacao simples;
- boa velocidade para MVP e crescimento inicial.

Desvantagens:

- exige rigor em filtros por empresa;
- isolamento fisico menor que banco por cliente.

Recomendacao:

- usar multi-tenant por `companyId` no MVP e crescimento inicial;
- avaliar isolamento dedicado apenas para clientes enterprise.

## 22. Estrategia de Backup

MVP:

- usar backup automatico do provedor PostgreSQL;
- snapshots diarios;
- politica simples de restauracao.

Crescimento:

- testar restore periodicamente;
- exportacao de dados por empresa;
- logs de auditoria;
- retencao configuravel.

Escala:

- backup point-in-time recovery;
- replicacao;
- armazenamento separado de anexos;
- plano de continuidade operacional.

## 23. Estrategia de IA

A IA deve entrar como camada de inteligencia, nao como dependencia critica inicial.

MVP:

- classificacao simples por regras;
- exemplos: palavras-chave como "sem luva", "acidente", "risco", "quebrado".

Crescimento:

- classificacao assistida por IA;
- sugestao de categoria, prioridade e responsavel;
- resumo automatico de ocorrencias.

Escala:

- modelos avaliados com historico;
- revisao humana;
- trilha de auditoria para classificacoes;
- metricas de precisao;
- fallback por regras.

## 24. Modelo Comercial

Modelo SaaS por assinatura mensal.

Possiveis variaveis de cobranca:

- quantidade de colaboradores ativos;
- quantidade de empresas/clientes;
- volume de mensagens;
- modulos habilitados;
- armazenamento de midias;
- recursos avancados de relatorio e IA.

Para consultorias:

- plano por carteira de empresas;
- gestao multiempresa;
- relatorios com marca da consultoria.

## 25. Planos de Assinatura

### Starter

- ate 50 colaboradores;
- perguntas diarias;
- dashboard basico;
- pendencias;
- relatorio simples.

### Professional

- ate 300 colaboradores;
- setores;
- relatorios avancados;
- anexos;
- atendimento humano;
- exportacao CSV/PDF.

### Business

- ate 1000 colaboradores;
- multiplas unidades;
- permissoes;
- auditoria;
- integracoes;
- suporte prioritario.

### Enterprise

- volume customizado;
- SLA;
- banco dedicado opcional;
- integracoes corporativas;
- IA avancada;
- contrato personalizado.

## 26. Cronograma de Desenvolvimento

### Mes 1: MVP operacional

- cadastros;
- envios simulados;
- respostas simuladas;
- pendencias;
- dashboard;
- relatorio simples.

### Mes 2: Validacao comercial

- melhorias de usabilidade;
- filtros;
- exportacao CSV;
- primeiros testes com empresas reais;
- ajustes com base em feedback.

### Mes 3: Conversas e atendimento

- historico de mensagens;
- atendimento humano;
- comentarios;
- status de atendimento.

### Mes 4: WhatsApp real

- integracao Meta;
- templates;
- webhook;
- entrega e falhas;
- politicas de mensagens.

### Mes 5: Relatorios e inteligencia

- PDF;
- Excel;
- classificacao por regras;
- tendencias;
- indicadores por setor.

### Mes 6: Produto comercial

- autenticacao;
- planos;
- permissoes;
- cobranca;
- logs;
- preparacao para vendas recorrentes.

## Decisoes de Produto para o Estagio Atual

O SST Hub esta no estagio de MVP. Portanto, a melhor estrategia e:

- entregar fluxos completos antes de sofisticar modulos;
- manter WhatsApp simulado ate validar valor operacional;
- usar regras simples antes de IA;
- manter arquitetura preparada para escalar, mas sem microservicos prematuros;
- focar em cadastros, envios, respostas, pendencias, dashboard e relatorios.

## Criterios Gerais de Aceite do MVP

- Empresa consegue cadastrar colaboradores.
- Empresa consegue cadastrar perguntas.
- Sistema gera envios diarios sem duplicar.
- Colaborador pode ter resposta simulada.
- Resposta critica gera pendencia.
- Dashboard mostra numeros uteis.
- Relatorio mostra resumo por periodo.
- WhatsApp permanece abstraido e simulado.
- Codigo passa em TypeScript, lint e build.

