import { Activity, AlertTriangle, CheckCircle2, Clock3, MessageSquareText, Users } from "lucide-react";
import { EmptyState } from "@/components/EmptyState";
import { FeedbackMessage } from "@/components/FeedbackMessage";
import { HealthPanel } from "@/components/HealthPanel";
import { PageHeader } from "@/components/PageHeader";
import { StatCard } from "@/components/StatCard";
import { formatDateTime } from "@/lib/format";
import { getDashboardData } from "@/services/dashboardService";

export const dynamic = "force-dynamic";

type DashboardPageProps = {
  searchParams?: Promise<{
    onboarding?: string;
  }>;
};

export default async function DashboardPage({ searchParams }: DashboardPageProps) {
  const params = await searchParams;
  const data = await getDashboardData();
  const success = params?.onboarding ? "Configuração inicial concluída. A operação já pode começar." : undefined;

  return (
    <section>
      <PageHeader
        title="Dashboard executivo"
        description="Indicadores de resposta, conformidade, risco operacional e tendências para decisões rápidas."
      />

      <FeedbackMessage success={success} />

      <HealthPanel
        label={data.healthStatus.label}
        description={data.healthStatus.description}
        tone={data.healthStatus.tone}
        responseRate={data.stats.responseRate}
      />

      <div className="mt-6 grid gap-4 md:grid-cols-3 xl:grid-cols-6">
        <StatCard label="Taxa de resposta" value={`${data.stats.responseRate}%`} icon={<Activity size={18} strokeWidth={1.8} />} />
        <StatCard label="Conformidade" value={`${Math.max(0, 100 - data.stats.criticalAnswersToday * 8)}%`} icon={<CheckCircle2 size={18} strokeWidth={1.8} />} />
        <StatCard label="Pendências" value={data.stats.openPendings} icon={<Clock3 size={18} strokeWidth={1.8} />} />
        <StatCard label="Incidentes" value={data.stats.criticalAnswersToday} icon={<AlertTriangle size={18} strokeWidth={1.8} />} />
        <StatCard label="Treinamentos" value="0" hint="Módulo futuro" icon={<Users size={18} strokeWidth={1.8} />} />
        <StatCard label="Engajamento" value={data.stats.activeEmployees} icon={<MessageSquareText size={18} strokeWidth={1.8} />} />
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-[1fr_360px]">
        <section className="premium-card p-6">
          <h2 className="text-lg font-semibold text-[#F7F6F3]">Última ocorrência crítica</h2>
          {data.latestCriticalAnswer ? (
            <div className="mt-4 rounded-2xl border border-[#C24646]/25 bg-[#C24646]/10 p-4">
              <p className="font-medium text-[#F7F6F3]">{data.latestCriticalAnswer.employee.name}</p>
              <p className="mt-2 text-sm leading-6 text-[#D7D9DC]">{data.latestCriticalAnswer.value}</p>
              <p className="mt-3 text-xs font-semibold uppercase tracking-[0.12em] text-[#C8A34D]">
                {data.latestCriticalAnswer.category} · {data.latestCriticalAnswer.priority}
              </p>
            </div>
          ) : (
            <p className="mt-4 text-sm text-[#A7ADB5]">Nenhuma resposta crítica registrada recentemente.</p>
          )}
        </section>

        <section className="premium-card p-6">
          <h2 className="text-lg font-semibold text-[#F7F6F3]">Tendência</h2>
          <div className="mt-4 space-y-3">
            {data.trendInsights.length === 0 ? (
              <p className="text-sm text-[#A7ADB5]">Sem histórico suficiente para tendência.</p>
            ) : (
              data.trendInsights.map((insight) => (
                <div key={insight.label} className="rounded-2xl border border-white/[0.08] bg-[#111315] p-3">
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-sm font-semibold text-[#F7F6F3]">{insight.label}</p>
                    <span className="text-xs font-bold text-[#C8A34D]">{insight.percentChange}%</span>
                  </div>
                  <div className="mt-3 h-2 rounded-full bg-[#21252B]">
                    <div className="h-2 rounded-full bg-[#C8A34D]" style={{ width: `${Math.min(100, Math.max(8, insight.percentChange))}%` }} />
                  </div>
                  <p className="mt-3 text-sm leading-6 text-[#A7ADB5]">{insight.message}</p>
                </div>
              ))
            )}
          </div>
        </section>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <div className="premium-card p-6">
          <h2 className="text-lg font-semibold text-[#F7F6F3]">Últimas respostas</h2>
          <div className="mt-4 space-y-3">
            {data.latestAnswers.length === 0 ? (
              <EmptyState title="Nenhuma resposta ainda" description="Rode o seed ou registre respostas para popular esta área." />
            ) : (
              data.latestAnswers.map((answer) => (
                <div key={answer.id} className="rounded-2xl border border-white/[0.08] bg-[#111315] p-4">
                  <p className="font-medium text-[#F7F6F3]">{answer.employee.name}</p>
                  <p className="mt-1 text-sm leading-6 text-[#A7ADB5]">{answer.question.title}: {answer.value}</p>
                  <p className="mt-2 text-xs text-[#7E848C]">
                    {answer.category} · {answer.priority} · {formatDateTime(answer.receivedAt)}
                  </p>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="premium-card p-6">
          <h2 className="text-lg font-semibold text-[#F7F6F3]">Pendências abertas</h2>
          <div className="mt-4 space-y-3">
            {data.openPendings.length === 0 ? (
              <EmptyState title="Sem pendências abertas" description="Quando houver falta de resposta ou alerta crítico, aparecerá aqui." />
            ) : (
              data.openPendings.map((pending) => (
                <div key={pending.id} className="rounded-2xl border border-[#E0B648]/20 bg-[#E0B648]/10 p-4">
                  <p className="font-medium text-[#F7F6F3]">{pending.employee.name}</p>
                  <p className="mt-1 text-sm leading-6 text-[#D7D9DC]">{pending.description}</p>
                  <p className="mt-2 text-xs text-[#E0B648]">
                    {pending.type} · {pending.priority}
                  </p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      <div className="premium-card mt-8 p-6">
        <h2 className="text-lg font-semibold text-[#F7F6F3]">Histórico operacional</h2>
        <div className="mt-4 space-y-3">
          {data.latestHistoryEvents.length === 0 ? (
            <EmptyState title="Nenhum evento registrado" description="Envios, respostas, classificações e pendências aparecerão aqui." />
          ) : (
            data.latestHistoryEvents.map((event) => (
              <div key={event.id} className="rounded-2xl border border-white/[0.08] bg-[#111315] p-4">
                <p className="font-medium text-[#F7F6F3]">{event.title}</p>
                <p className="mt-1 text-sm leading-6 text-[#A7ADB5]">{event.description}</p>
                <p className="mt-2 text-xs text-[#7E848C]">
                  {event.type} · {formatDateTime(event.createdAt)}
                </p>
              </div>
            ))
          )}
        </div>
      </div>
    </section>
  );
}
