# SST Hub — Inbox Architecture v1.0

Documento de arquitetura da Central Operacional. A Sprint 6 implementou a primeira versao funcional usando WhatsApp simulado.

## Objetivo

Criar futuramente uma central de conversas onde o tecnico de seguranca possa acompanhar interacoes recebidas pelo WhatsApp, assumir atendimentos e manter historico auditavel.

## Entidades Futuras

### Conversation

Representa uma conversa entre empresa e colaborador.

Campos sugeridos:

- `id`
- `companyId`
- `employeeId`
- `assignedTechnicianId`
- `status`
- `priority`
- `lastMessageAt`
- `createdAt`
- `updatedAt`

Status da implementacao atual:

- implementado em `Conversation`;
- escopado por `companyId`;
- vinculado a `Employee`;
- possui `assignedTechnicianName`, `status`, `priority`, `category` e `lastMessageAt`.

Status sugeridos:

- `OPEN`
- `WAITING_TECHNICIAN`
- `WAITING_EMPLOYEE`
- `RESOLVED`
- `ARCHIVED`

### Message

Representa uma mensagem individual.

Campos sugeridos:

- `id`
- `companyId`
- `conversationId`
- `employeeId`
- `direction`
- `source`
- `body`
- `sentAt`
- `receivedAt`
- `createdAt`

Status da implementacao atual:

- implementado em `Message`;
- suporta direcoes `INBOUND` e `OUTBOUND`;
- suporta fontes `WHATSAPP`, `PANEL` e `SYSTEM`;
- mensagens de painel usam WhatsApp simulado.

Direcoes:

- `INBOUND`
- `OUTBOUND`

Fontes:

- `WHATSAPP`
- `PANEL`
- `SYSTEM`

### Attachment

Representa foto, audio, documento ou video enviado pelo colaborador.

Campos sugeridos:

- `id`
- `companyId`
- `messageId`
- `type`
- `storageUrl`
- `fileName`
- `mimeType`
- `size`
- `createdAt`

Status da implementacao atual:

- modelo criado para preparar fotos/videos/documentos;
- upload real ainda nao foi implementado.

### InternalNote

Observacao privada do tecnico ou gestor.

Campos sugeridos:

- `id`
- `companyId`
- `conversationId`
- `authorId`
- `body`
- `createdAt`

Status da implementacao atual:

- implementado em `InternalNote`;
- usado para comentarios privados do tecnico.

### Assigned Technician

Inicialmente pode ser `assignedTechnicianId` em `Conversation`. Quando houver permissoes, deve referenciar `User`.

## Principios

- Conversas devem ser separadas por `companyId`.
- Mensagens recebidas nao devem depender diretamente da Meta Cloud API.
- O `WhatsAppProvider` deve apenas entregar eventos normalizados.
- Pendencias podem nascer de mensagens classificadas.
- Atendimento humano deve ser opcional e posterior ao MVP operacional.

## Fluxo Futuro

1. Colaborador envia mensagem pelo WhatsApp.
2. Webhook normaliza mensagem.
3. Sistema cria ou atualiza conversa.
4. Mensagem entra no historico.
5. Classificacao avalia risco.
6. Pendencia pode ser criada.
7. Tecnico assume conversa.
8. Tecnico responde pelo painel.
9. Conversa e encerrada.

## Fluxo Implementado na Sprint 6

1. Tecnico abre `/inbox`.
2. Seleciona uma conversa ou cria nova conversa.
3. Sistema registra mensagem enviada via WhatsApp simulado.
4. Tecnico acompanha historico da conversa.
5. Tecnico pode simular mensagem recebida.
6. Tecnico pode salvar comentario interno.
7. Tecnico pode solicitar foto ou video por mensagem simulada.
8. Tecnico pode criar pendencia.
9. Tecnico pode criar ocorrencia.
10. Tecnico pode encerrar ou reabrir atendimento.
