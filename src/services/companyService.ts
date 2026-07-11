import { prisma } from "@/lib/prisma";

export async function getCurrentCompany() {
  try {
    return await prisma.company.findFirst({
      orderBy: {
        createdAt: "asc",
      },
    });
  } catch (error) {
    console.warn("Banco de dados indisponível. Configure DATABASE_URL e rode as migrations.", error);
    return null;
  }
}
