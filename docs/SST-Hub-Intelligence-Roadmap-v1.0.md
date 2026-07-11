# SST Hub — Intelligence Roadmap v1.0

## 1. Diagnóstico Do Estado Atual

O SST Hub já deixou de ser apenas um MVP de mensagens. A base atual contém coleta simulada por WhatsApp, respostas, classificação determinística, pendências, planos de ação, histórico operacional, Inbox, relatórios e integração estrutural com a Meta Cloud API.

O produto já sustenta a visão: mensagens geram dados, dados geram classificações, classificações geram pendências, pendências geram planos e histórico. A próxima evolução deve transformar esse histórico em inteligência operacional.

O ponto crítico é evitar uma expansão grande demais. A arquitetura atual funciona, mas ainda tem agregações simples, pouca padronização de período, ausência de métricas explicadas e nenhum centro dedicado à inteligência.

## 2. Funções Já Existentes

- Cadastros de empresa, colaboradores e perguntas.
- Geração de envios diários sem duplicidade.
- WhatsApp simulado como canal padrão.
- Provider Meta preparado, mas temporariamente não usado como canal principal.
- Registro de respostas e mensagens.
- Classificação determinística por palavras-chave.
- Criação automática de pendências críticas.
- Criação de planos de ação para pendências.
- Inbox com conversa, histórico, comentários, ocorrência, foto/vídeo simulado e encerramento.
- Dashboard executivo básico.
- Relatório operacional simples e CSV.
- `TrendService` inicial comparando categorias em janelas fixas.
- `HistoryEvent` como trilha operacional.
- Design System premium já aplicado.

## 3. Lacunas

- Não existe rota `/inteligencia`.
- Indicadores ainda não explicam período, fonte, volume e comparação.
- Tendências não possuem volume mínimo, limiar de relevância nem fórmula documentada no produto.
- Relatórios ainda não têm filtros completos por período, setor, colaborador, categoria, prioridade e status.
- Não há resumo diário/semanal/mensal determinístico.
- Não há motor de regras configurável.
- Não há timeline individual por colaborador.
- Não há arquitetura de feature flags/módulos contratados.
- Não há autenticação, usuários reais ou permissões.
- Não há portal seguro do colaborador.
- Aurion ainda é apenas arquitetura futura.

## 4. Sobreposições Identificadas

- `Dashboard`, `ReportService` e futuro `/inteligencia` podem calcular métricas parecidas. Recomenda-se criar services de analytics reutilizáveis para evitar fórmulas divergentes.
- `TrendService` e resumos operacionais dependem das mesmas agregações por período. Devem compartilhar uma camada de período e métricas.
- `HistoryEvent`, `Message`, `Answer`, `PendingItem`, `ActionPlan` e `Occurrence` compõem timelines. Recomenda-se um `timelineService`.
- `classificationService` já cria parte da lógica que um futuro motor de regras pode generalizar. A evolução deve preservar o motor determinístico atual.

## 5. Riscos

- Apresentar inteligência onde há pouco dado histórico.
- Chamar variações pequenas de tendência relevante.
- Criar conclusões de segurança sem revisão humana.
- Misturar dados entre empresas antes da autenticação.
- Duplicar fórmulas entre dashboard, relatórios e inteligência.
- Aumentar complexidade visual e perder a simplicidade operacional.
- Criar portal público inseguro sem autenticação.
- Implementar IA antes de rastreabilidade e métricas sólidas.

## 6. Arquitetura Proposta

### Camada De Dados

- `analyticsPeriodService`: define períodos, comparação e labels.
- `operationalMetricsService`: consolida envios, respostas, taxa de resposta, pendências, planos e tempos.
- `riskAnalyticsService`: agrupa classificações por categoria, subcategoria, setor e criticidade.
- `trendAnalysisService`: evolui o `TrendService` atual com volume mínimo, limiar e comparação clara.
- `operationalSummaryService`: gera resumos determinísticos.
- `timelineService`: unifica eventos de colaborador/conversa.
- `rulesEngineService`: aplica regras configuráveis e registra execução.

### Camada De Produto

- `/inteligencia`: Centro de Inteligência Operacional.
- `/colaboradores/[id]`: Timeline do colaborador.
- `/relatorios`: evolução para filtros e relatórios gerenciais.
- Landing pública separada do painel, quando aprovada.

### Camada De Segurança

- Todas as consultas devem filtrar por `companyId`.
- Sem portal público com dados pessoais antes de autenticação.
- Sem IA generativa nesta fase.
- Sem previsões de acidente.
- Sem automações que tomem decisão de segurança sem humano.

## 7. Modelos De Dados Necessários

### Curto Prazo

- Nenhum modelo novo obrigatório para Sprint 7A, se o Centro de Inteligência começar apenas com agregações de dados existentes.

### Médio Prazo

- `OperationalRule`: regra configurável, ativa/inativa, escopo, condição e ação permitida.
- `RuleExecution`: histórico de regra aplicada, entidade afetada, resultado e idempotência.
- `OperationalSummary`: resumo diário/semanal/mensal persistido opcionalmente.
- `FeatureFlag` ou `CompanyModule`: módulos habilitados por empresa.

### Futuro

- `CollaboratorPortalAccess`: links seguros, expiração e escopo.
- `AurionQuestion` e `AurionAnswer`: auditoria futura de perguntas e respostas do copiloto.
- `AuditLog`: trilha de ações de usuários autenticados.

## 8. Services Necessários

- `intelligenceService`
- `operationalMetricsService`
- `trendAnalysisService`
- `operationalSummaryService`
- `rulesEngineService`
- `timelineService`
- `moduleEntitlementService`
- `reportFilterService`
- `commercialLeadService` para landing, se houver formulário

## 9. Páginas Necessárias

- `/inteligencia`
- `/colaboradores/[id]`
- `/relatorios` evoluída
- `/` pública ou `/site` para landing comercial, separada do painel
- Futuro `/portal` apenas após autenticação ou link seguro
- Futuro `/aurion` ou componente no painel, apenas após base de dados e permissões

## 10. Componentes Necessários

- `MetricExplainer`
- `PeriodSelector`
- `InsightCard`
- `TrendCard`
- `RiskRanking`
- `DepartmentRiskTable`
- `OperationalSummaryPanel`
- `Timeline`
- `TimelineEvent`
- `RuleStatusBadge`
- `ModuleBadge`
- `ReportFilterBar`

## 11. Sub-Sprints

### Sprint 7A — Centro De Inteligência Operacional

Objetivo: criar `/inteligencia` com indicadores confiáveis, explicados e baseados apenas nos dados existentes.

Valor para o cliente: gestor entende rapidamente situação, riscos, pendências, setores críticos e pontos de atenção.

Escopo:
- rota `/inteligencia`;
- KPIs operacionais por período;
- rankings de categorias e setores;
- pendências críticas;
- planos atrasados;
- colaboradores sem resposta;
- cards com fonte, período e volume.

Arquivos prováveis:
- `src/app/inteligencia/page.tsx`
- `src/services/intelligenceService.ts`
- `src/services/operationalMetricsService.ts`
- `src/components/intelligence/*`

Mudanças no banco: provavelmente nenhuma.

Complexidade: média.

Riscos:
- métricas inconsistentes com dashboard;
- pouco dado histórico;
- excesso visual.

Testes:
- métricas com período;
- taxa de resposta;
- agrupamentos por categoria/setor;
- estado sem dados suficientes.

Critérios de aceite:
- página carrega sem erro;
- nenhum dado inventado;
- todo indicador mostra período, fonte e quantidade;
- dados escopados por empresa;
- `tsc`, `lint`, `build` passam.

### Sprint 7B — Resumos E Tendências

Objetivo: evoluir o `TrendService` e criar resumos determinísticos diários, semanais e mensais.

Valor para o cliente: transformar dados dispersos em leitura executiva simples.

Escopo:
- comparar 7 vs 7 dias anteriores;
- comparar 30 vs 30 dias anteriores;
- limiar mínimo de volume;
- limiar mínimo de variação;
- resumo diário/semanal/mensal sem IA;
- fórmula documentada no código e na UI.

Arquivos prováveis:
- `src/services/trendAnalysisService.ts`
- `src/services/operationalSummaryService.ts`
- `src/components/intelligence/OperationalSummaryPanel.tsx`

Mudanças no banco: opcional `OperationalSummary`, mas recomenda-se começar sem persistir.

Complexidade: média.

Riscos:
- tendência enganosa com baixo volume;
- confundir variação percentual com pontos percentuais.

Testes:
- volume mínimo;
- variação mínima;
- comparação de períodos;
- resumo determinístico.

Critérios de aceite:
- não chama tendência quando dados insuficientes;
- exibe fórmula e período;
- resumos usam apenas dados estruturados.

### Sprint 7C — Motor De Regras

Objetivo: criar MVP seguro de regras configuráveis sem código arbitrário.

Valor para o cliente: padronizar respostas operacionais e reduzir esquecimento de ações.

Escopo:
- regras server-side;
- condições permitidas: categoria, prioridade, setor, ausência de resposta;
- ações permitidas: criar pendência, definir prazo, sugerir responsável, criar plano;
- ativar/desativar regra;
- histórico de execução;
- idempotência.

Arquivos prováveis:
- `src/services/rulesEngineService.ts`
- `src/services/ruleExecutionService.ts`
- `src/app/regras/page.tsx` se aprovado

Mudanças no banco:
- `OperationalRule`
- `RuleExecution`

Complexidade: alta.

Riscos:
- automações perigosas;
- duplicidade de pendências;
- regra mal configurada.

Testes:
- validação server-side;
- idempotência;
- regra ativa/inativa;
- ações permitidas.

Critérios de aceite:
- nenhuma execução arbitrária de código;
- histórico registra regra aplicada;
- regras duplicadas não geram pendências duplicadas.

### Sprint 7D — Timeline Do Colaborador

Objetivo: criar `/colaboradores/[id]` com visão cronológica auditável.

Valor para o cliente: técnico entende o histórico completo de um colaborador em segundos.

Escopo:
- perguntas recebidas;
- respostas;
- mensagens;
- classificações;
- pendências;
- planos;
- ocorrências;
- comentários;
- filtro por período.

Arquivos prováveis:
- `src/app/colaboradores/[id]/page.tsx`
- `src/services/timelineService.ts`
- `src/components/timeline/*`

Mudanças no banco: provavelmente nenhuma.

Complexidade: média.

Riscos:
- misturar eventos de outro colaborador;
- timeline pesada em memória;
- exposição indevida de dados pessoais.

Testes:
- filtro por colaborador;
- filtro por empresa;
- ordenação cronológica;
- período.

Critérios de aceite:
- não mostra dados de outro colaborador;
- eventos têm origem e horário;
- estado vazio claro.

### Sprint 7E — Relatórios Gerenciais

Objetivo: evoluir relatórios simples para diários, semanais e mensais.

Valor para o cliente: gestor e consultoria conseguem prestar contas e priorizar ações.

Escopo:
- filtros por período, setor, colaborador, categoria, prioridade e status;
- relatório diário;
- relatório semanal;
- relatório mensal;
- CSV funcional;
- estrutura preparada para PDF.

Arquivos prováveis:
- `src/app/relatorios/page.tsx`
- `src/services/reportService.ts`
- `src/services/reportFilterService.ts`
- `src/app/relatorios/export/route.ts`

Mudanças no banco: nenhuma obrigatória.

Complexidade: média/alta.

Riscos:
- relatórios grandes e lentos;
- filtros divergentes de inteligência;
- PDF antes da hora.

Testes:
- filtros;
- CSV;
- período;
- dados vazios.

Critérios de aceite:
- CSV reflete filtros;
- relatório não inventa recomendações;
- métricas batem com Centro de Inteligência.

### Sprint 7F — Landing Page Comercial

Objetivo: planejar e implementar página pública separada do painel, se aprovada.

Valor para o cliente: apoiar validação comercial e demonstrações.

Escopo:
- proposta de valor;
- problema resolvido;
- funcionamento;
- módulos;
- benefícios;
- CTA para apresentação;
- FAQ;
- sem preço definitivo.

Arquivos prováveis:
- `src/app/site/page.tsx` ou landing separada;
- `src/components/marketing/*`

Mudanças no banco: nenhuma, a menos que haja formulário.

Complexidade: média.

Riscos:
- confundir painel com site público;
- prometer módulos não implementados como disponíveis;
- captar dados sem política clara.

Testes:
- build;
- responsividade;
- links/CTA;
- copy sem promessas falsas.

Critérios de aceite:
- separada do painel;
- identidade premium;
- não expõe dados internos;
- não anuncia preços sem aprovação.

### Sprint Futura — Portal Do Colaborador

Objetivo: complementar WhatsApp com área segura para colaborador.

Valor para o cliente: permitir consulta de pendências, treinamentos e documentos sem substituir WhatsApp.

Escopo:
- arquitetura;
- link seguro;
- expiração;
- escopo mínimo de dados;
- dependência de autenticação ou token seguro.

Arquivos prováveis:
- `docs/SST-Hub-Collaborator-Portal-Architecture-v1.0.md`
- futuro `src/app/portal/*`

Mudanças no banco:
- `CollaboratorPortalAccess`
- audit logs

Complexidade: alta.

Riscos:
- expor dados pessoais por URL;
- login improvisado;
- LGPD.

Testes:
- escopo do link;
- expiração;
- acesso negado.

Critérios de aceite:
- não implementado publicamente antes de segurança adequada;
- documentação aprovada.

### Sprint Futura — Aurion

Objetivo: preparar copiloto de inteligência operacional sem IA generativa nesta fase.

Valor para o cliente: responder perguntas gerenciais com rastreabilidade.

Escopo futuro:
- perguntas sobre dia, riscos, setores, pendências e planos;
- respostas baseadas apenas em dados da empresa;
- citações internas;
- revisão humana.

Arquivos prováveis:
- `src/services/aurionContextService.ts`
- `src/services/aurionAuditService.ts`
- futuro `src/app/aurion/*`

Mudanças no banco:
- `AurionQuestion`
- `AurionAnswer`
- audit logs

Complexidade: alta.

Riscos:
- alucinação;
- decisão de segurança sem humano;
- custo;
- vazamento de dados.

Testes:
- escopo por empresa;
- citações;
- ausência de resposta quando dado insuficiente.

Critérios de aceite:
- não emitir decisão final de segurança;
- toda resposta tem base rastreável;
- permissões implementadas antes de uso real.

## 12. Dependências

- Sprint 7A depende apenas dos dados atuais.
- Sprint 7B depende de fórmulas e períodos padronizados.
- Sprint 7C depende de desenho de regras e possível migration.
- Sprint 7D depende de timeline padronizada.
- Sprint 7E depende dos mesmos filtros e métricas da inteligência.
- Portal depende de autenticação e segurança.
- Aurion depende de histórico, métricas, permissões e auditoria.

## 13. Ordem Recomendada

1. Sprint 7A — Centro de Inteligência Operacional.
2. Sprint 7B — Resumos e Tendências.
3. Sprint 7D — Timeline do Colaborador.
4. Sprint 7E — Relatórios Gerenciais.
5. Sprint 7C — Motor de Regras.
6. Sprint 7F — Landing Page Comercial.
7. Portal do Colaborador, após autenticação.
8. Aurion, após dados, permissões e auditoria.

Motivo: a Sprint 7A cria a camada de métricas reutilizável que reduz duplicação nas próximas entregas.

## 14. Itens Que Exigem Autenticação

- Portal do Colaborador.
- Permissões por usuário.
- Consultorias com múltiplas empresas.
- Feature flags por contrato em produção.
- Aurion com perguntas por perfil.
- Auditoria de ações reais por usuário.

## 15. Itens Que Exigem Dados Históricos

- Tendências confiáveis.
- Reincidência por setor.
- Reincidência por colaborador.
- Tempo médio de resolução robusto.
- Comparações mensais.
- Alertas de piora/melhora.

Sem volume mínimo, o produto deve mostrar “dados insuficientes”.

## 16. Itens Que Não Devem Ser Implementados Ainda

- IA generativa.
- Previsão de acidentes.
- Respostas automáticas de segurança.
- Portal público sem autenticação.
- Cobrança.
- Marketplace.
- Integrações externas adicionais.
- Módulos completos NR/DDS/EPI/Auditoria de uma só vez.
- PDF avançado antes de consolidar filtros e métricas.
- Produção com WhatsApp Meta sem número brasileiro dedicado e homologação segura.

## 17. Primeira Implementação Recomendada

Recomendação técnica: iniciar pela Sprint 7A — Centro de Inteligência Operacional.

Ela é a melhor próxima entrega porque:

- usa dados já existentes;
- não exige nova migration;
- aumenta valor percebido do produto;
- reforça o posicionamento comercial;
- cria base compartilhada para relatórios, resumos, tendências e Aurion;
- pode ser validada rapidamente com dados fictícios e simulação.

Antes de implementar, aprovar:

- período padrão inicial;
- indicadores da primeira versão;
- se `/dashboard` permanece executivo e `/inteligencia` vira análise operacional detalhada;
- nível de detalhamento dos cards;
- limites mínimos para exibir tendências.
