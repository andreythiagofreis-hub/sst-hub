import { prisma } from "@/lib/prisma";
import { getCurrentCompany } from "@/services/companyService";

type CompleteOnboardingInput = {
  companyName: string;
  companyPhone?: string;
  managerName: string;
  managerEmail: string;
  expectedEmployees: number;
  segment: string;
  desiredModules: string[];
  importMode: string;
  firstQuestionTitle: string;
  firstQuestionText: string;
};

function normalizeText(value: string | undefined) {
  const normalized = value?.trim();
  return normalized ? normalized : undefined;
}

function validateEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export async function getOnboardingState() {
  const company = await getCurrentCompany();

  return {
    company,
    isCompleted: Boolean(company?.onboardingCompletedAt),
  };
}

export async function completeOnboarding(input: CompleteOnboardingInput) {
  const companyName = input.companyName.trim();
  const managerName = input.managerName.trim();
  const managerEmail = input.managerEmail.trim().toLowerCase();
  const segment = input.segment.trim();
  const firstQuestionTitle = input.firstQuestionTitle.trim();
  const firstQuestionText = input.firstQuestionText.trim();

  if (companyName.length < 2) {
    throw new Error("Informe o nome da empresa.");
  }

  if (managerName.length < 2) {
    throw new Error("Informe o nome do gestor responsável.");
  }

  if (!validateEmail(managerEmail)) {
    throw new Error("Informe um e-mail válido para o gestor.");
  }

  if (!Number.isFinite(input.expectedEmployees) || input.expectedEmployees < 1) {
    throw new Error("Informe a quantidade estimada de colaboradores.");
  }

  if (!segment) {
    throw new Error("Selecione o segmento da empresa.");
  }

  if (input.desiredModules.length === 0) {
    throw new Error("Selecione pelo menos um módulo desejado.");
  }

  if (firstQuestionTitle.length < 3 || firstQuestionText.length < 10) {
    throw new Error("Informe uma primeira pergunta válida.");
  }

  const existingCompany = await getCurrentCompany();

  return prisma.$transaction(async (tx) => {
    const company = existingCompany
      ? await tx.company.update({
          where: { id: existingCompany.id },
          data: {
            name: companyName,
            phone: normalizeText(input.companyPhone),
            contactName: managerName,
            segment,
            expectedEmployees: input.expectedEmployees,
            onboardingImportMode: input.importMode,
            desiredModules: input.desiredModules,
            onboardingCompletedAt: new Date(),
          },
        })
      : await tx.company.create({
          data: {
            name: companyName,
            phone: normalizeText(input.companyPhone),
            contactName: managerName,
            segment,
            expectedEmployees: input.expectedEmployees,
            onboardingImportMode: input.importMode,
            desiredModules: input.desiredModules,
            onboardingCompletedAt: new Date(),
          },
        });

    await tx.user.upsert({
      where: { email: managerEmail },
      update: {
        companyId: company.id,
        name: managerName,
        role: "OWNER",
      },
      create: {
        companyId: company.id,
        name: managerName,
        email: managerEmail,
        role: "OWNER",
      },
    });

    const existingQuestion = await tx.question.findFirst({
      where: {
        companyId: company.id,
        title: firstQuestionTitle,
      },
    });

    if (!existingQuestion) {
      await tx.question.create({
        data: {
          companyId: company.id,
          title: firstQuestionTitle,
          text: firstQuestionText,
          type: "YES_NO",
          active: true,
        },
      });
    }

    return company;
  });
}

