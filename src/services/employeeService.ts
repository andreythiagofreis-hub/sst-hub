import { prisma } from "@/lib/prisma";
import { normalizePhoneToE164 } from "@/lib/phone";
import { getCurrentCompany } from "@/services/companyService";

type CreateEmployeeInput = {
  name: string;
  phone: string;
  document?: string;
  role?: string;
  department?: string;
  active?: boolean;
};

function normalizeText(value: string | undefined) {
  const normalized = value?.trim();
  return normalized ? normalized : undefined;
}

export async function findEmployeeByNormalizedPhone(companyId: string, phone: string) {
  const normalized = normalizePhoneToE164(phone);
  if (!normalized.ok) return null;

  return prisma.employee.findFirst({
    where: {
      companyId,
      OR: [
        { phoneNormalized: normalized.value },
        { phone: normalized.value },
        { phone: phone.trim() },
      ],
    },
  });
}

export async function listEmployees() {
  const company = await getCurrentCompany();
  if (!company) return [];

  return prisma.employee.findMany({
    where: { companyId: company.id },
    orderBy: { name: "asc" },
  });
}

export async function createEmployee(input: CreateEmployeeInput) {
  const company = await getCurrentCompany();

  if (!company) {
    throw new Error("Nenhuma empresa encontrada. Rode o seed antes de cadastrar colaboradores.");
  }

  const name = input.name.trim();
  const phone = input.phone.trim();
  const normalizedPhone = normalizePhoneToE164(phone);

  if (name.length < 2) {
    throw new Error("Informe um nome válido para o colaborador.");
  }

  if (!normalizedPhone.ok) {
    throw new Error(normalizedPhone.reason);
  }

  return prisma.employee.create({
    data: {
      companyId: company.id,
      name,
      phone,
      phoneNormalized: normalizedPhone.value,
      document: normalizeText(input.document),
      role: normalizeText(input.role),
      department: normalizeText(input.department),
      active: input.active ?? true,
    },
  });
}
