# Publicação e governança no GitHub

Este guia deve ser usado somente depois da auditoria local e da escolha da licença. Nenhum comando de criação de remoto ou push foi executado durante a preparação.

## Repositório sugerido

- Nome: `sst-hub`
- Endereço esperado: `https://github.com/andreythiagofreis-hub/sst-hub`
- Descrição: Plataforma SaaS modular para gestão de Segurança e Saúde no Trabalho, com automação, indicadores e integração planejada com WhatsApp.
- Tópicos: `nextjs`, `typescript`, `postgresql`, `prisma`, `nodejs`, `occupational-safety`, `workplace-safety`, `saas`, `whatsapp`, `automation`, `dashboard`, `portfolio-project`, `brazil`, `sst`.

## Licença adotada

O projeto utiliza a **GNU Affero General Public License v3.0 — AGPL-3.0**. O texto oficial integral está no arquivo `LICENSE`.

### Comparação considerada antes da decisão

| Opção | Permite uso comercial por terceiros | Exige abertura de derivados | Observação |
| --- | --- | --- | --- |
| MIT | Sim | Não | Simples e permissiva; terceiros podem reutilizar inclusive comercialmente. |
| Apache-2.0 | Sim | Não | Permissiva, com cláusulas explícitas de patentes. |
| GPL-3.0 | Sim | Sim, quando o software derivado é distribuído | Protege reciprocidade do código distribuído. |
| AGPL-3.0 | Sim | Sim, inclusive em uso como serviço de rede | Mais protetiva para um futuro SaaS, porém reduz adoção por algumas empresas. |
| Sem licença aberta | Não há permissão automática | Não se aplica | Código pode ser visto, mas contribuições e reutilização ficam juridicamente menos simples. |

A AGPL-3.0 foi escolhida para manter reciprocidade também em versões modificadas oferecidas por rede. O arquivo `LICENSE` prevalece sobre qualquer resumo desta documentação.

## Commit local

Configure sua identidade real apenas se ainda não estiver definida:

```bash
git config user.name "Andrey Thiago Freitas Reis"
git config user.email "302599877+andreythiagofreis-hub@users.noreply.github.com"
git commit -s -m "chore: prepare SST Hub for public collaboration"
```

Confirme antes do commit:

```bash
git status
git diff --cached --stat
git check-ignore -v .env
```

## Criação futura do remoto

Depois da autorização final:

```bash
gh repo create sst-hub --public --source=. --remote=origin
```

Alternativa pela interface do GitHub:

```bash
git remote add origin https://github.com/andreythiagofreis-hub/sst-hub.git
git push -u origin main
```

Não execute o segundo `remote add` se o GitHub CLI já tiver criado `origin`.

## Ruleset para `main`

Em **Settings → Rules → Rulesets → New branch ruleset**:

1. Nomeie a regra como `Protect main` e marque-a como ativa.
2. Aplique ao padrão de branch `main`.
3. Bloqueie exclusão e force push.
4. Exija Pull Request antes do merge.
5. Exija pelo menos uma aprovação.
6. Invalide aprovações quando novos commits forem enviados.
7. Exija resolução de todas as conversas.
8. Exija status checks e selecione `Quality checks` após a primeira execução da CI.
9. Exija branch atualizada antes do merge, se o fluxo da equipe permitir.
10. Exija histórico linear.
11. Aplique a regra aos administradores quando disponível.
12. Não conceda bypass a colaboradores externos.

Em **Settings → General → Pull Requests**:

- habilite squash merge;
- desabilite merge commits;
- avalie manter rebase merge desabilitado para um fluxo único;
- habilite exclusão automática da branch após merge.

O job obrigatório definido em `.github/workflows/ci.yml` é `Quality checks`.

## Fluxo externo

1. O colaborador cria um fork.
2. Clona o próprio fork.
3. Cria uma branch de trabalho.
4. Implementa a mudança discutida.
5. Executa lint, typecheck, testes e build.
6. Envia a branch ao próprio fork.
7. Abre Pull Request para `main` do projeto original.
8. A CI valida a contribuição.
9. `@andreythiagofreis-hub` revisa e aprova ou solicita mudanças.
10. A alteração é integrada por squash merge.

Colaboradores externos não recebem acesso direto à branch `main`.

## Segurança no GitHub

Após a publicação:

- habilite Private vulnerability reporting em **Settings → Security**;
- habilite secret scanning e push protection, quando disponíveis;
- mantenha Dependabot alerts e security updates ativos;
- nunca configure secrets reais como variáveis comuns do workflow;
- use GitHub Actions Secrets apenas quando uma integração futura realmente exigir.

## LinkedIn

1. Adicione o projeto à seção **Projetos** ou **Destaques**.
2. Use o link público do repositório.
3. Descreva o problema, sua contribuição e as tecnologias utilizadas.
4. Informe honestamente que o projeto está em desenvolvimento e que partes do WhatsApp ainda dependem de configuração externa.
5. Destaque análise de requisitos, arquitetura baseada em services, Prisma/PostgreSQL, testes, CI e segurança de publicação.
6. Inclua uma captura da interface sem dados pessoais ou credenciais.
