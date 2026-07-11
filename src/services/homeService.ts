import { getDashboardData } from "@/services/dashboardService";
import { getOnboardingState } from "@/services/onboardingService";

export async function getHomeData() {
  const [dashboard, onboarding] = await Promise.all([getDashboardData(), getOnboardingState()]);

  const nextActions = [
    {
      href: "/colaboradores",
      title: "Cadastrar colaborador",
      description: "Inclua quem deve receber perguntas pelo WhatsApp.",
    },
    {
      href: "/perguntas",
      title: "Criar pergunta",
      description: "Defina a rotina diária de segurança.",
    },
    {
      href: "/envios",
      title: "Gerar envios",
      description: "Dispare as perguntas de hoje com WhatsApp simulado.",
    },
    {
      href: "/pendencias",
      title: "Abrir pendências",
      description: "Veja riscos que precisam de ação do técnico.",
    },
  ];

  return {
    dashboard,
    onboarding,
    nextActions,
  };
}

