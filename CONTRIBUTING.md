# Como contribuir

Obrigado pelo interesse em contribuir com o SST Hub. O projeto está em desenvolvimento e recebe mudanças exclusivamente por Pull Request.

## Fluxo

1. Abra uma Issue para discutir funcionalidades ou mudanças amplas.
2. Crie um fork no GitHub.
3. Clone o seu fork e configure o repositório original como `upstream`.
4. Crie uma branch a partir de `main`.
5. Implemente uma alteração pequena e objetiva.
6. Execute todas as validações locais.
7. Envie a branch ao seu fork e abra uma Pull Request para `main`.

```bash
git clone https://github.com/SEU_USUARIO/sst-hub.git
cd sst-hub
git remote add upstream https://github.com/andreythiagofreis-hub/sst-hub.git
git switch -c feature/nome-da-funcionalidade
pnpm install
```

Branches aceitas: `feature/`, `fix/`, `docs/`, `refactor/`, `test/` e `chore/`.

Commits devem seguir Conventional Commits: `feat:`, `fix:`, `docs:`, `refactor:`, `test:`, `chore:`, `style:` ou `perf:`.

## Certificação de origem das contribuições — DCO

Cada colaborador deve certificar que possui o direito de enviar sua contribuição. Para isso, os commits devem conter a linha:

```text
Signed-off-by: Nome do colaborador <email>
```

Use o parâmetro `-s` ao criar o commit:

```bash
git commit -s -m "feat: adiciona filtro de colaboradores"
```

O parâmetro `-s` adiciona a linha `Signed-off-by` usando a identidade Git configurada. O nome e o e-mail devem pertencer ao autor da contribuição. Contribuições sem essa certificação poderão precisar de correção antes do merge.

O DCO não substitui uma licença e este projeto não utiliza um CLA fictício.

## Ambiente e validação

Use Node.js 22, pnpm 11.7.0, PostgreSQL e um `.env` local criado a partir de `.env.example`.

```bash
pnpm install
pnpm exec prisma generate
pnpm exec prisma migrate dev
pnpm lint
pnpm exec tsc --noEmit
pnpm test
pnpm build
```

## Regras do projeto

- Não faça alterações diretamente em `main`.
- Preserve a arquitetura baseada em services e a abstração `WhatsAppProvider`.
- Discuta novas funcionalidades antes de implementá-las.
- Preserve a identidade visual industrial do SST Hub.
- Não inclua credenciais, `.env`, dados pessoais, empresas reais, telefones reais, dumps ou logs privados.
- Não introduza telemetria, dependências suspeitas ou integrações externas sem discussão.
- Atualize testes e documentação quando o comportamento mudar.
- Não apresente funcionalidades simuladas como concluídas.

O mantenedor [@andreythiagofreis-hub](https://github.com/andreythiagofreis-hub) fará a revisão. O fluxo preferencial é squash merge após CI aprovada e conversas resolvidas.
