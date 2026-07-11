# SST Hub

Plataforma SaaS modular para gestão de Segurança e Saúde no Trabalho, com rotinas operacionais pelo WhatsApp e acompanhamento em painel web.

> Projeto de portfólio em desenvolvimento. Não é um produto homologado e não substitui obrigações legais, avaliações técnicas ou decisões de profissionais habilitados em SST.

## O problema

Rotinas de SST frequentemente ficam distribuídas entre planilhas, mensagens e registros manuais. Isso dificulta acompanhar respostas, pendências, evidências e histórico operacional.

## A proposta

O SST Hub centraliza perguntas, envios, respostas, pendências, conversas e indicadores. O colaborador interage pelo WhatsApp; gestores e técnicos trabalham no painel web. O público-alvo inclui empresas, RH, gestores operacionais e profissionais de Segurança do Trabalho.

## Funcionalidades principais

- Dashboard com indicadores operacionais.
- Cadastro de empresas, colaboradores e perguntas.
- Segmentação de perguntas por público.
- Geração idempotente de envios diários.
- Caixa de Entrada e Central Operacional.
- Classificação determinística por palavras-chave.
- Pendências, planos de ação, histórico e relatórios.
- Provider simulado e base estrutural para a Meta WhatsApp Cloud API.

## Status real

| Recurso | Status | Observação |
| --- | --- | --- |
| Dashboard | Concluído | Indicadores obtidos do PostgreSQL. |
| Colaboradores | Funcional com limitações | Cadastro e listagem sem autenticação. |
| Perguntas | Funcional com limitações | Cadastro, segmentação, rascunho e regras locais; edição ainda planejada. |
| Envios diários | Funcional com limitações | Provider simulado por padrão e prevenção de duplicidade diária. |
| Meta Cloud API | Em desenvolvimento | Provider, webhook e validações existem; ativação depende de credenciais e HTTPS. |
| Respostas pelo WhatsApp | Funcional com limitações | Inbound estrutural implementado; ambiente público real ainda não configurado. |
| Caixa de Entrada / Inbox | Funcional com limitações | Fluxo operacional com polling e ações básicas. |
| Pendências e planos de ação | Funcional com limitações | Criados por regras determinísticas. |
| Relatórios | Funcional com limitações | Consulta e exportação simples. |
| Inteligência operacional | Funcional com limitações | Análises estatísticas e regras explicáveis. |
| Inteligência artificial | Planejado | Nenhum modelo generativo é chamado em runtime. |
| Autenticação e permissões | Planejado | Fora do MVP atual. |
| Cobrança e multi-tenant endurecido | Planejado | Não pronto para produção. |

## Tecnologias

- Next.js 15 com App Router
- React 19 e TypeScript
- Tailwind CSS
- Node.js 22
- pnpm 11.7.0
- Prisma ORM e PostgreSQL
- GitHub Actions

## Arquitetura

O projeto separa interface, regras de negócio e integrações:

```text
src/app          rotas, páginas, Server Actions e webhook
src/components   componentes reutilizáveis e formulários
src/services     regras de negócio, consultas e providers
src/lib          Prisma, ambiente, telefone e utilitários
prisma           schema, migrations e seed demonstrativo
tests            testes unitários e de integração
docs             decisões e guias técnicos
```

Fluxo principal:

```text
Pergunta → público ativo → envio → WhatsApp provider
→ resposta inbound → classificação por regras
→ pendência/histórico → Inbox, Dashboard e Relatórios
```

O frontend não acessa diretamente a Meta. A comunicação passa pela abstração `WhatsAppProvider`. A classificação atual é determinística, baseada em palavras-chave; não existe integração de IA generativa concluída.

## Como rodar localmente

Requisitos:

- Node.js `22.23.1` ou compatível com `>=22`
- pnpm `11.7.0`
- PostgreSQL ativo

```bash
git clone https://github.com/andreythiagofreis-hub/sst-hub.git
cd sst-hub
pnpm install
```

Crie o banco PostgreSQL `sst_hub`, copie `.env.example` para `.env` e ajuste apenas as credenciais locais. Nunca versione `.env`.

```bash
pnpm exec prisma generate
pnpm exec prisma migrate dev
pnpm exec tsx prisma/seed.ts
pnpm dev
```

Acesse `http://localhost:3000`. O seed apaga e recria dados demonstrativos, portanto não deve ser executado em banco com dados importantes. O guia detalhado está em [docs/SST-Hub-Local-Setup-v1.0.md](docs/SST-Hub-Local-Setup-v1.0.md).

## Qualidade

```bash
pnpm lint
pnpm exec tsc --noEmit
pnpm test
pnpm build
```

## Roadmap

1. Estabilizar cadastro, jornadas e Inbox.
2. Adicionar autenticação, autorização e isolamento multiempresa.
3. Concluir operação oficial com a Meta Cloud API.
4. Evoluir auditoria, inspeções, treinamentos, incidentes e EPIs.
5. Avaliar inteligência assistida com validação humana e fallback por regras.
6. Preparar observabilidade, filas, backups e implantação de produção.

## Como contribuir

Contribuições são recebidas exclusivamente por Pull Request. Leia [CONTRIBUTING.md](CONTRIBUTING.md), [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md) e [SECURITY.md](SECURITY.md). Mudanças relevantes devem ser discutidas em uma Issue antes da implementação.

## Segurança

Não envie credenciais, dados pessoais, telefones reais, dumps, logs privados ou arquivos `.env`. Vulnerabilidades sensíveis não devem ser abertas como Issue pública; consulte [SECURITY.md](SECURITY.md).

## Projeto de portfólio e aprendizado

O projeto nasceu da identificação de um problema real e está sendo desenvolvido durante minha formação em Engenharia de Software. Ele demonstra aplicação prática de análise de requisitos, modelagem de dados, desenvolvimento web, UX/UI, arquitetura de software, automação e testes.

O repositório está aberto para estudo e contribuições. O SST Hub ainda está em desenvolvimento e possui integrações simuladas ou planejadas. Ele não deve ser interpretado como produto final homologado para substituir obrigações legais de SST. Decisões legais e normativas precisam ser validadas por profissionais habilitados.

## Buscando oportunidades

Sou estudante do 4º período de Engenharia de Software e estou disponível para estágios, projetos colaborativos e oportunidades em que eu possa adquirir experiência, contribuir com soluções e evoluir profissionalmente nas áreas de desenvolvimento de software, análise de sistemas, produtos digitais e melhoria de processos.

Meu foco profissional está na identificação de problemas, organização de processos e desenvolvimento de soluções práticas com tecnologia.

GitHub: [@andreythiagofreis-hub](https://github.com/andreythiagofreis-hub)

## Autor

**Andrey Thiago Freitas Reis**  
Estudante do 4º período de Engenharia de Software.

Projeto autoral desenvolvido por Andrey Thiago Freitas Reis, estudante do 4º período de Engenharia de Software, como aplicação prática de conceitos de desenvolvimento de software, banco de dados, análise de processos, experiência do usuário, arquitetura de software, automação, testes e construção de produtos digitais.

GitHub: [@andreythiagofreis-hub](https://github.com/andreythiagofreis-hub)  
Perfil: [https://github.com/andreythiagofreis-hub](https://github.com/andreythiagofreis-hub)

## Marca e identidade visual

SST Hub é o nome utilizado neste projeto. O logotipo, a paleta de cores, os elementos gráficos e a identidade visual não devem ser presumidos como liberados para uso comercial por terceiros.

Contribuições de código devem preservar a identidade visual existente, e mudanças relevantes na interface precisam ser discutidas antes da implementação. O uso do código conforme a licença não representa automaticamente autorização para se apresentar como projeto oficial SST Hub.

## Licença

Este projeto é disponibilizado sob a **GNU Affero General Public License v3.0 — AGPL-3.0**. Consulte o texto oficial integral em [LICENSE](LICENSE).

O código pode ser estudado, utilizado, modificado e redistribuído nos termos da AGPL-3.0. Versões modificadas disponibilizadas aos usuários por meio de uma rede devem oferecer acesso ao código-fonte correspondente, conforme os termos da licença.

A licença do código não representa autorização automática para utilização do nome, logotipo ou identidade visual do SST Hub. Dados reais de empresas, colaboradores ou usuários não fazem parte da licença. O software ainda está em desenvolvimento e não substitui validações legais, normativas ou técnicas realizadas por profissionais habilitados em Segurança e Saúde no Trabalho.
