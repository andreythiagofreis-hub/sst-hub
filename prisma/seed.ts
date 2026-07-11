import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

function addHours(date: Date, hours: number) {
  const next = new Date(date.getTime());
  next.setHours(next.getHours() + hours);
  return next;
}

async function main() {
  await prisma.attachment.deleteMany();
  await prisma.internalNote.deleteMany();
  await prisma.occurrence.deleteMany();
  await prisma.actionPlan.deleteMany();
  await prisma.classificationResult.deleteMany();
  await prisma.trendAlert.deleteMany();
  await prisma.message.deleteMany();
  await prisma.conversation.deleteMany();
  await prisma.historyEvent.deleteMany();
  await prisma.pendingItem.deleteMany();
  await prisma.answer.deleteMany();
  await prisma.messageDelivery.deleteMany();
  await prisma.question.deleteMany();
  await prisma.employee.deleteMany();
  await prisma.user.deleteMany();
  await prisma.company.deleteMany();

  const company = await prisma.company.create({
    data: {
      name: "Empresa Demonstração SST",
      cnpj: "DEMO-CNPJ-001",
      phone: "+55 11 90000-0000",
      contactName: "Gestora Demonstração",
      segment: "Construção Civil",
      expectedEmployees: 120,
      onboardingImportMode: "MANUAL",
      desiredModules: ["Perguntas diárias", "Pendências", "Relatórios"],
      onboardingCompletedAt: new Date(),
      users: {
        create: {
          name: "Gestora Demonstração",
          email: "gestora@example.invalid",
          role: "OWNER",
        },
      },
    },
  });

  const employees = await Promise.all([
    prisma.employee.create({
      data: {
        companyId: company.id,
        name: "Carlos Almeida",
        phone: "+55 11 90000-0001",
        document: "DEMO-REG-001",
        role: "Pedreiro",
        department: "Obra Norte",
      },
    }),
    prisma.employee.create({
      data: {
        companyId: company.id,
        name: "Fernanda Ribeiro",
        phone: "+55 11 90000-0002",
        document: "DEMO-REG-002",
        role: "Técnica de Segurança",
        department: "SST",
      },
    }),
    prisma.employee.create({
      data: {
        companyId: company.id,
        name: "João Martins",
        phone: "+55 11 90000-0003",
        document: "DEMO-REG-003",
        role: "Eletricista",
        department: "Manutenção",
      },
    }),
  ]);

  const questions = await Promise.all([
    prisma.question.create({
      data: {
        companyId: company.id,
        title: "Uso de EPI",
        text: "Você está usando todos os EPIs necessários para sua atividade hoje?",
        type: "YES_NO",
      },
    }),
    prisma.question.create({
      data: {
        companyId: company.id,
        title: "Condição insegura",
        text: "Você identificou alguma condição insegura no local de trabalho?",
        type: "YES_NO",
      },
    }),
    prisma.question.create({
      data: {
        companyId: company.id,
        title: "Observação do dia",
        text: "Descreva qualquer observação importante sobre segurança hoje.",
        type: "TEXT",
      },
    }),
  ]);

  const now = new Date();
  const dueAt = addHours(now, 8);

  const deliveryAnswered = await prisma.messageDelivery.create({
    data: {
      companyId: company.id,
      employeeId: employees[0].id,
      questionId: questions[0].id,
      status: "ANSWERED",
      message: `[SIMULADO] WhatsApp para ${employees[0].phone}: ${questions[0].text}`,
      sentAt: now,
      deliveredAt: now,
      dueAt,
    },
  });

  const answer = await prisma.answer.create({
    data: {
      deliveryId: deliveryAnswered.id,
      employeeId: employees[0].id,
      questionId: questions[0].id,
      value: "Sim",
      source: "TEST",
      receivedAt: now,
    },
  });

  await prisma.classificationResult.create({
    data: {
      companyId: company.id,
      employeeId: employees[0].id,
      answerId: answer.id,
      category: "NORMAL",
      criticality: "LOW",
      department: employees[0].department,
      suggestedResponsible: "Técnico de Segurança",
      shouldCreatePending: false,
      explanation: "Resposta positiva sem indício crítico no motor de regras.",
    },
  });

  const deliveryPending = await prisma.messageDelivery.create({
    data: {
      companyId: company.id,
      employeeId: employees[1].id,
      questionId: questions[1].id,
      status: "SENT",
      message: `[SIMULADO] WhatsApp para ${employees[1].phone}: ${questions[1].text}`,
      sentAt: now,
      deliveredAt: now,
      dueAt,
    },
  });

  const pending = await prisma.pendingItem.create({
    data: {
      companyId: company.id,
      employeeId: employees[1].id,
      deliveryId: deliveryPending.id,
      type: "NO_RESPONSE",
      status: "OPEN",
      description: "Colaboradora ainda não respondeu à pergunta diária.",
      dueAt,
    },
  });

  await prisma.actionPlan.create({
    data: {
      companyId: company.id,
      employeeId: employees[1].id,
      pendingId: pending.id,
      title: "Confirmar resposta pendente",
      description: "Entrar em contato com a colaboradora para confirmar a rotina diária.",
      responsible: "Fernanda Ribeiro",
      dueAt,
    },
  });

  await prisma.messageDelivery.create({
    data: {
      companyId: company.id,
      employeeId: employees[2].id,
      questionId: questions[2].id,
      status: "PENDING",
      message: `[SIMULADO] WhatsApp para ${employees[2].phone}: ${questions[2].text}`,
      dueAt,
    },
  });

  const conversation = await prisma.conversation.create({
    data: {
      companyId: company.id,
      employeeId: employees[0].id,
      assignedTechnicianName: "Fernanda Ribeiro",
      title: "Ausência de luvas na frente de trabalho",
      status: "WAITING_TECHNICIAN",
      priority: "HIGH",
      category: "EPI",
      lastMessageAt: now,
    },
  });

  await prisma.message.createMany({
    data: [
      {
        companyId: company.id,
        conversationId: conversation.id,
        employeeId: employees[0].id,
        direction: "INBOUND",
        source: "WHATSAPP",
        body: "Estou sem luvas para continuar a atividade.",
        receivedAt: now,
      },
      {
        companyId: company.id,
        conversationId: conversation.id,
        employeeId: employees[0].id,
        direction: "OUTBOUND",
        source: "PANEL",
        body: "[SIMULADO] Entendido. Vamos verificar o fornecimento do EPI antes de liberar a atividade.",
        sentAt: now,
      },
    ],
  });

  await prisma.classificationResult.create({
    data: {
      companyId: company.id,
      employeeId: employees[0].id,
      conversationId: conversation.id,
      category: "EPI",
      subcategory: "Luvas",
      criticality: "HIGH",
      department: employees[0].department,
      suggestedResponsible: "Fernanda Ribeiro",
      recommendedDueAt: addHours(now, 8),
      shouldCreatePending: true,
      explanation: "Relato de ausência de luvas exige tratativa e evidência de regularização.",
    },
  });

  await prisma.internalNote.create({
    data: {
      companyId: company.id,
      conversationId: conversation.id,
      authorName: "Fernanda Ribeiro",
      body: "Validar estoque de luvas e registrar evidência antes de encerrar.",
    },
  });

  await prisma.occurrence.create({
    data: {
      companyId: company.id,
      conversationId: conversation.id,
      employeeId: employees[0].id,
      title: "EPI indisponível",
      description: "Colaborador relatou ausência de luvas durante a rotina diária.",
      category: "EPI",
      priority: "HIGH",
      status: "OPEN",
    },
  });

  await prisma.trendAlert.create({
    data: {
      companyId: company.id,
      category: "EPI",
      subcategory: "Luvas",
      department: employees[0].department,
      percentChange: 38,
      message: "Alertas relacionados a luvas cresceram 38% no período simulado.",
    },
  });

  console.log("Seed concluído com dados fictícios do SST Hub.");
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
