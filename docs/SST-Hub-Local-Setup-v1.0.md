# SST Hub - Setup Local v1.0

## 1. Requisitos

- Windows 10 ou 11.
- Node.js 22 LTS ou superior.
- pnpm 11.7.0.
- PostgreSQL 16 ou superior.
- Terminal PowerShell.

## 2. Versao do Node

O projeto usa Node.js 22 como versao padrao.

Verifique:

```powershell
node --version
```

Resultado esperado:

```txt
v22.x.x
```

Se aparecer `v14.x.x`, o Prisma e o Next.js podem falhar.

## 3. Instalacao do pnpm

Com Node 22 instalado:

```powershell
corepack enable
corepack prepare pnpm@11.7.0 --activate
pnpm --version
```

## 4. Instalacao do PostgreSQL

Opcao recomendada para Windows:

1. Baixe o instalador oficial em `https://www.postgresql.org/download/windows/`.
2. Instale PostgreSQL 16 ou superior.
3. Defina uma senha para o usuario `postgres`.
4. Mantenha a porta padrao `5432`.
5. Instale o componente `Command Line Tools`.

Alternativa confiavel:

- Usar um banco gerenciado como Neon ou Supabase e substituir a `DATABASE_URL`.

## 5. Criacao do banco

Com PostgreSQL instalado e ativo:

```powershell
createdb -U postgres sst_hub
```

Se `createdb` nao for reconhecido, adicione a pasta `bin` do PostgreSQL ao PATH.

Exemplo comum:

```txt
C:\Program Files\PostgreSQL\16\bin
```

## 6. Configuracao do .env

Copie o exemplo:

```powershell
Copy-Item .env.example .env
```

Edite `.env`:

```env
DATABASE_URL="postgresql://postgres:SUA_SENHA@localhost:5432/sst_hub?schema=public"
```

Nao publique o arquivo `.env`.

## 7. Instalacao das dependencias

```powershell
pnpm install
```

Se receber aviso de Node antigo, instale Node 22 LTS e abra um novo terminal.

## 8. Geracao do Prisma Client

```powershell
pnpm exec prisma generate
```

## 9. Migrations

Para criar/aplicar a migration local:

```powershell
pnpm exec prisma migrate dev --name estabilizacao_ambiente
```

Use `db push` apenas em ambiente descartavel ou prototipo sem historico de migrations:

```powershell
pnpm exec prisma db push
```

No SST Hub, prefira migrations porque o produto deve evoluir com rastreabilidade.

## 10. Seed

```powershell
pnpm exec tsx prisma/seed.ts
```

O seed cria dados ficticios para empresa, colaboradores, perguntas, envios, pendencias, Inbox e relatorios.

## 11. Execucao local

```powershell
pnpm dev
```

Acesse:

```txt
http://localhost:3000
```

## 12. Erros comuns

### Node antigo

Sintoma:

```txt
SyntaxError: Unexpected token '??='
```

Causa: Node 14 executando Prisma/Next.

Correcao: instalar Node 22 LTS e abrir novo terminal.

### PostgreSQL fora do ar

Sintoma:

```txt
P1001 Can't reach database server at localhost:5432
```

Causa: PostgreSQL nao esta rodando ou porta 5432 indisponivel.

Correcao: iniciar o servico PostgreSQL ou ajustar `DATABASE_URL`.

### Banco nao existe

Sintoma:

```txt
database "sst_hub" does not exist
```

Correcao:

```powershell
createdb -U postgres sst_hub
```

## 13. Como reiniciar o ambiente

1. Pare o servidor Next.js com `Ctrl+C`.
2. Confirme PostgreSQL ativo.
3. Rode:

```powershell
pnpm exec prisma generate
pnpm exec prisma migrate dev
pnpm exec tsx prisma/seed.ts
pnpm dev
```

## 14. Como verificar se o banco esta ativo

Teste a porta:

```powershell
Test-NetConnection -ComputerName localhost -Port 5432
```

Resultado esperado:

```txt
TcpTestSucceeded : True
```

Teste via Prisma:

```powershell
Write-Output 'SELECT 1;' | pnpm exec prisma db execute --schema prisma/schema.prisma --stdin
```

