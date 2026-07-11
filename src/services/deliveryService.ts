import { prisma } from "@/lib/prisma";
import { normalizePhoneToE164 } from "@/lib/phone";
import { sendWhatsAppMessage } from "@/lib/whatsapp";
import { getCurrentCompany } from "@/services/companyService";
import { createHistoryEvent } from "@/services/historyService";
import { parseQuestionTarget } from "@/services/questionService";

function getTodayRange() {
  const start = new Date();
  start.setHours(0, 0, 0, 0);

  const end = new Date(start);
  end.setDate(end.getDate() + 1);

  return { start, end };
}

function addHours(date: Date, hours: number) {
  const next = new Date(date.getTime());
  next.setHours(next.getHours() + hours);
  return next;
}

function questionTargetsEmployee(
  question: { targetMode: string; target: Parameters<typeof parseQuestionTarget>[0] },
  employee: { id: string; unit: string | null; department: string | null; team: string | null; role: string | null; shift: string | null },
) {
  if (question.targetMode === "COLLECTIVE") return true;
  const target = parseQuestionTarget(question.target);
  if (question.targetMode === "INDIVIDUAL") return target.employeeIds.includes(employee.id);
  return (
    (employee.unit !== null && target.units.includes(employee.unit)) ||
    (employee.department !== null && target.departments.includes(employee.department)) ||
    (employee.team !== null && target.teams.includes(employee.team)) ||
    (employee.role !== null && target.roles.includes(employee.role)) ||
    (employee.shift !== null && target.shifts.includes(employee.shift))
  );
}

export async function listTodayDeliveries() {
  const company = await getCurrentCompany();
  if (!company) return [];

  const { start, end } = getTodayRange();

  return prisma.messageDelivery.findMany({
    where: {
      companyId: company.id,
      createdAt: {
        gte: start,
        lt: end,
      },
    },
    include: {
      employee: true,
      question: true,
    },
    orderBy: [{ createdAt: "desc" }, { employee: { name: "asc" } }],
  });
}

export async function generateTodayDeliveries() {
  const company = await getCurrentCompany();

  if (!company) {
    throw new Error("Nenhuma empresa encontrada. Rode o seed antes de gerar envios.");
  }

  const { start, end } = getTodayRange();

  const [employees, questions, existingDeliveries] = await Promise.all([
    prisma.employee.findMany({
      where: {
        companyId: company.id,
        active: true,
      },
      orderBy: { name: "asc" },
    }),
    prisma.question.findMany({
      where: {
        companyId: company.id,
        active: true,
      },
      orderBy: { createdAt: "asc" },
    }),
    prisma.messageDelivery.findMany({
      where: {
        companyId: company.id,
        createdAt: {
          gte: start,
          lt: end,
        },
      },
      select: {
        employeeId: true,
        questionId: true,
      },
    }),
  ]);

  const existingKeys = new Set(
    existingDeliveries.map((delivery) => `${delivery.employeeId}:${delivery.questionId}`),
  );

  const createdAt = new Date();
  const dueAt = addHours(createdAt, 8);
  let created = 0;
  let skipped = 0;
  let sent = 0;
  let failed = 0;

  for (const employee of employees) {
    for (const question of questions) {
      if (!questionTargetsEmployee(question, employee)) continue;
      const key = `${employee.id}:${question.id}`;

      if (existingKeys.has(key)) {
        skipped += 1;
        continue;
      }

      const normalizedPhone = normalizePhoneToE164(employee.phone);
      const to = normalizedPhone.ok ? normalizedPhone.value : employee.phone;
      const message = `WhatsApp para ${employee.phone}: ${question.text}`;
      const providerSend = await sendWhatsAppMessage({
        to,
        message,
      });
      const sendFailed = providerSend.status === "failed";

      const delivery = await prisma.messageDelivery.create({
        data: {
          companyId: company.id,
          employeeId: employee.id,
          questionId: question.id,
          status: sendFailed ? "FAILED" : "SENT",
          message,
          provider: providerSend.provider,
          externalMessageId: providerSend.externalId,
          externalStatus: sendFailed ? "FAILED" : providerSend.status === "queued" ? "QUEUED" : "SENT",
          providerError: providerSend.safeError,
          sentAt: createdAt,
          failedAt: sendFailed ? createdAt : null,
          dueAt,
          createdAt,
        },
      });

      await createHistoryEvent({
        companyId: company.id,
        deliveryId: delivery.id,
        type: "DELIVERY_SENT",
        title: "Pergunta enviada",
        description: `${question.title} enviada para ${employee.name} via WhatsApp (${providerSend.provider}).`,
        metadata: {
          employeeId: employee.id,
          questionId: question.id,
          provider: providerSend.provider,
          externalId: providerSend.externalId,
          externalStatus: providerSend.status,
        },
      });

      console.info("Envio WhatsApp registrado", {
        employeeId: employee.id,
        questionId: question.id,
        provider: providerSend.provider,
        externalId: providerSend.externalId,
        status: providerSend.status,
      });

      existingKeys.add(key);
      created += 1;
      if (sendFailed) failed += 1;
      else sent += 1;
    }
  }

  return {
    created,
    skipped,
    sent,
    failed,
    activeEmployees: employees.length,
    activeQuestions: questions.length,
  };
}
