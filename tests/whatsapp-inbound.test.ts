import test from "node:test";
import assert from "node:assert/strict";
import { prisma } from "../src/lib/prisma";
import { processWhatsAppWebhookEvent } from "../src/services/whatsappInboundService";
import type { NormalizedWhatsAppInboundMessage } from "../src/services/whatsapp/metaWebhook";

async function resetTestCompany() {
  await prisma.whatsAppWebhookEvent.deleteMany({
    where: {
      externalEventId: {
        startsWith: "wamid.inbound.test",
      },
    },
  });

  await prisma.company.deleteMany({
    where: { cnpj: "00000000000191" },
  });
}

test("mensagem recebida é idempotente e aciona classificação, resposta e pendência", async () => {
  await resetTestCompany();

  const company = await prisma.company.create({
    data: {
      name: "Empresa Teste WhatsApp",
      cnpj: "00000000000191",
      whatsappPhoneNumberId: "phone_test_inbound",
    },
  });

  const employee = await prisma.employee.create({
    data: {
      companyId: company.id,
      name: "Colaborador Teste",
      phone: "+5511999990000",
      phoneNormalized: "+5511999990000",
      department: "Obra Teste",
    },
  });

  const question = await prisma.question.create({
    data: {
      companyId: company.id,
      title: "EPI do dia",
      text: "Você está com todos os EPIs?",
    },
  });

  const delivery = await prisma.messageDelivery.create({
    data: {
      companyId: company.id,
      employeeId: employee.id,
      questionId: question.id,
      status: "SENT",
      message: "Você está com todos os EPIs?",
      provider: "META",
      externalMessageId: "wamid.outbound.test",
      externalStatus: "SENT",
      sentAt: new Date(),
      dueAt: new Date(Date.now() + 60 * 60 * 1000),
    },
  });

  const event: NormalizedWhatsAppInboundMessage = {
    kind: "message",
    externalEventId: "wamid.inbound.test",
    externalMessageId: "wamid.inbound.test",
    from: "5511999990000",
    fromNormalized: "+5511999990000",
    phoneNumberId: "phone_test_inbound",
    text: "Estou sem luvas para continuar",
    messageType: "text",
    contextMessageId: "wamid.outbound.test",
    receivedAt: new Date(),
  };

  const first = await processWhatsAppWebhookEvent(event);
  const second = await processWhatsAppWebhookEvent(event);

  assert.equal(first.processed, true);
  assert.equal("duplicate" in second ? second.duplicate : false, true);

  const answerCount = await prisma.answer.count({ where: { deliveryId: delivery.id } });
  const classification = await prisma.classificationResult.findFirst({
    where: { companyId: company.id, employeeId: employee.id },
    orderBy: { createdAt: "desc" },
  });
  const pendingCount = await prisma.pendingItem.count({ where: { companyId: company.id, employeeId: employee.id } });
  const webhookEvent = await prisma.whatsAppWebhookEvent.findUnique({
    where: { externalEventId: "wamid.inbound.test" },
  });

  assert.equal(answerCount, 1);
  assert.equal(classification?.category, "EPI");
  assert.equal(classification?.criticality, "HIGH");
  assert.equal(pendingCount, 1);
  assert.equal(webhookEvent?.status, "PROCESSED");

  await resetTestCompany();
});
