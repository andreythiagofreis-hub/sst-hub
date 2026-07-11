import Link from "next/link";
import { AlertTriangle, ArrowUpRight, CheckCircle2, Clock3, Send } from "lucide-react";
import { ActionLink } from "@/components/ActionLink";
import { HealthPanel } from "@/components/HealthPanel";
import { StatCard } from "@/components/StatCard";
import { getHomeData } from "@/services/homeService";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const { dashboard, onboarding, nextActions } = await getHomeData();

  return (
    <section>
      <div className="mb-8 premium-card overflow-hidden p-8 md:p-10">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#C8A34D]">Hoje no SST Hub</p>
          <h1 className="mt-4 max-w-4xl text-5xl font-bold leading-[1.05] tracking-tight text-[#F7F6F3] md:text-6xl">
            Boa tarde, Andrey.
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-7 text-[#A7ADB5]">
            Acompanhe a operação de segurança, priorize pendências e mantenha a rotina diária em movimento.
          </p>
        </div>

        <Link
          href={onboarding.isCompleted ? "/dashboard" : "/onboarding"}
          className="premium-button premium-button-primary"
        >
          {onboarding.isCompleted ? "Abrir dashboard" : "Configurar operação"}
          <ArrowUpRight size={16} strokeWidth={1.8} />
        </Link>
        </div>
      </div>

      <HealthPanel
        label={dashboard.healthStatus.label}
        description={dashboard.healthStatus.description}
        tone={dashboard.healthStatus.tone}
        responseRate={dashboard.stats.responseRate}
      />

      <div className="mt-6 grid gap-4 md:grid-cols-4">
        <StatCard label="Envios hoje" value={dashboard.stats.todayDeliveries} icon={<Send size={18} strokeWidth={1.8} />} />
        <StatCard label="Não respondidos" value={dashboard.stats.unansweredToday} icon={<Clock3 size={18} strokeWidth={1.8} />} />
        <StatCard label="Pendências abertas" value={dashboard.stats.openPendings} icon={<CheckCircle2 size={18} strokeWidth={1.8} />} />
        <StatCard label="Críticas" value={dashboard.stats.criticalPendings} icon={<AlertTriangle size={18} strokeWidth={1.8} />} />
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_360px]">
        <section>
          <h2 className="text-xl font-semibold text-[#F7F6F3]">Próximas ações</h2>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            {nextActions.map((action) => (
              <ActionLink key={action.href} {...action} />
            ))}
          </div>
        </section>

        <section className="premium-card p-5">
          <h2 className="text-xl font-semibold text-[#F7F6F3]">Prioridade do dia</h2>
          {dashboard.openPendings[0] ? (
            <div className="mt-4 rounded-2xl border border-[#C24646]/25 bg-[#C24646]/10 p-4 text-sm text-[#F7F6F3]">
              <p className="font-semibold">{dashboard.openPendings[0].employee.name}</p>
              <p className="mt-2 leading-6 text-[#D7D9DC]">{dashboard.openPendings[0].description}</p>
            </div>
          ) : (
            <p className="mt-4 text-sm leading-6 text-[#A7ADB5]">
              Nenhuma pendência aberta. Gere envios e acompanhe as respostas para manter o histórico do dia.
            </p>
          )}
        </section>
      </div>
    </section>
  );
}
