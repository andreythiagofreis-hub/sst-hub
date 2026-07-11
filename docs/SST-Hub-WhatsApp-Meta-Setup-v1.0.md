# SST Hub — WhatsApp Business Cloud API Setup v1.0

## Objetivo

Este documento explica como a integração local do SST Hub foi preparada para usar a API oficial do WhatsApp Business Cloud API da Meta, mantendo o modo simulado como padrão.

A implementação atual deixa a infraestrutura pronta para homologação, mas não envia mensagens reais sem credenciais e URL pública HTTPS.

## Arquitetura

O SST Hub usa uma camada de provider:

- `SimulatedWhatsAppProvider`: padrão local, sem credenciais.
- `MetaWhatsAppProvider`: usa a Cloud API oficial da Meta.
- `getWhatsAppProvider()`: escolhe o provider via `WHATSAPP_PROVIDER`.

Nenhuma regra de classificação, pendência, histórico ou atendimento depende diretamente da Meta. O webhook transforma payloads da Meta em eventos internos e delega o processamento para services.

## Variáveis de Ambiente

Configure no `.env` local quando for testar a Meta:

```env
NEXT_PUBLIC_APP_URL="https://sua-url-publica.example.com"
WHATSAPP_PROVIDER="meta"
WHATSAPP_API_VERSION="v23.0"
WHATSAPP_PHONE_NUMBER_ID="..."
WHATSAPP_BUSINESS_ACCOUNT_ID="..."
WHATSAPP_ACCESS_TOKEN="..."
WHATSAPP_VERIFY_TOKEN="um_token_criado_por_voce"
WHATSAPP_APP_SECRET="..."
```

Para voltar ao modo local:

```env
WHATSAPP_PROVIDER="simulated"
```

Nunca coloque token real no código, no README, em prints ou em variáveis `NEXT_PUBLIC`.

## URL do Webhook

Endpoint criado:

```text
GET  /api/webhooks/whatsapp/meta
POST /api/webhooks/whatsapp/meta
```

Com app local publicado por túnel HTTPS, a URL será:

```text
https://sua-url-publica.example.com/api/webhooks/whatsapp/meta
```

## Fluxo do Webhook

### Verificação GET

A Meta chama o endpoint com:

- `hub.mode`
- `hub.verify_token`
- `hub.challenge`

O SST Hub compara `hub.verify_token` com `WHATSAPP_VERIFY_TOKEN` e retorna o `hub.challenge`.

### Recebimento POST

O SST Hub:

1. lê o corpo bruto;
2. valida `X-Hub-Signature-256` quando `WHATSAPP_APP_SECRET` existe;
3. normaliza mensagens e status;
4. aplica idempotência por ID externo;
5. localiza empresa;
6. localiza colaborador por telefone normalizado;
7. cria/localiza conversa;
8. salva mensagem;
9. vincula ao envio quando possível;
10. cria `Answer` quando for resposta de pergunta;
11. chama classificação;
12. cria pendência e plano de ação quando crítico.

## Como Configurar na Meta

Use somente a documentação oficial:

- https://developers.facebook.com/docs/whatsapp/cloud-api/
- https://developers.facebook.com/docs/whatsapp/cloud-api/reference/messages
- https://developers.facebook.com/docs/whatsapp/cloud-api/webhooks
- https://developers.facebook.com/docs/graph-api/webhooks/getting-started

Passos gerais:

1. Acesse Meta for Developers.
2. Crie ou selecione um app com produto WhatsApp.
3. No produto WhatsApp, localize:
   - Phone Number ID;
   - WhatsApp Business Account ID.
4. Gere token temporário de teste.
5. Cadastre o número destinatário autorizado para teste.
6. Crie um `WHATSAPP_VERIFY_TOKEN` próprio, sem usar senha real.
7. Configure a URL pública HTTPS do webhook.
8. Assine eventos de mensagens e status.
9. Envie uma mensagem de teste pelo painel da Meta.
10. Depois teste pelo SST Hub.

## Token Temporário e Permanente

Token temporário serve para homologação curta.

Para produção ou piloto contínuo, será necessário token permanente com permissões corretas e política de troca/revogação.

## Templates

Para iniciar conversas fora da janela permitida do WhatsApp, use template aprovado pela Meta.

Nesta Sprint, a base técnica existe em `sendTemplateMessage()`, mas nenhum template real foi criado no código.

## Teste GET

Exemplo:

```bash
curl "https://sua-url/api/webhooks/whatsapp/meta?hub.mode=subscribe&hub.verify_token=SEU_VERIFY_TOKEN&hub.challenge=123"
```

Resposta esperada:

```text
123
```

## Teste POST

O POST real deve vir da Meta para validar assinatura corretamente.

Para testes locais automatizados, o projeto cobre:

- transformação de payload;
- assinatura HMAC SHA-256;
- idempotência;
- processamento inbound;
- provider Meta mockado.

## Erros Comuns

- `Webhook não autorizado`: verify token diferente.
- `Assinatura inválida`: `WHATSAPP_APP_SECRET` incorreto ou payload alterado.
- Mensagem ignorada: empresa não localizada ou colaborador não encontrado pelo telefone.
- Mensagem enviada falha: token, Phone Number ID ou permissão incorreta.
- Sem resposta no navegador: servidor local antigo/cache `.next`; reinicie o dev server.

## Segurança

- Não registre access token.
- Não exponha secrets ao navegador.
- Não use dados reais de trabalhadores em homologação.
- Não confie apenas no telefone para multiempresa em produção.
- Configure retenção de mensagens e mídias antes de piloto.
- Não envie orientações automáticas críticas sem revisão humana.

## Limitação Atual

Sem autenticação e multiempresa real, a integração só é segura para ambiente fictício de homologação com uma empresa ou com `whatsappPhoneNumberId` vinculado claramente à empresa.

## Checklist Para Ativar Meta

- URL pública HTTPS configurada.
- `.env` preenchido com credenciais reais.
- `WHATSAPP_PROVIDER=meta`.
- Empresa de teste com `whatsappPhoneNumberId`.
- Colaborador fictício com telefone autorizado.
- Webhook configurado no painel Meta.
- Eventos de mensagens e status assinados.
- Teste ponta a ponta com dados fictícios.
