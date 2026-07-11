import { Brain, Clock3, MessageSquareText, ShieldAlert, Target, TrendingUp } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { DataSufficiencyNotice } from "@/components/intelligence/DataSufficiencyNotice";
import { ExecutiveSummary } from "@/components/intelligence/ExecutiveSummary";
import { InsightCard } from "@/components/intelligence/InsightCard";
import { IntelligenceKpiCard } from "@/components/intelligence/IntelligenceKpiCard";
import { OperationalAlertList } from "@/components/intelligence/OperationalAlertList";
import { PeriodFilter } from "@/components/intelligence/PeriodFilter";
import { RiskRanking } from "@/components/intelligence/RiskRanking";
import { TrendPanel } from "@/components/intelligence/TrendPanel";
import { getIntelligenceSnapshot } from "@/services/intelligence/intelligenceService";
import type { IntelligenceMetric, IntelligenceRanking } from "@/services/intelligence/types";

export const dynamic = "force-dynamic";

type IntelligencePageProps = {
  searchParams?: Promise<{
    preset?: string;
    start?: string;
    end?: string;
  }>;
};

const priorityMetricKeys = [
  "responseRate",
  "criticalAnswers",
  "openPendings",
  "criticalPendings",
  "overdueActionPlans",
  "averageResolutionHours",
  "resolutionRate",
  "recurrences",
];

const rankingKeys = ["categories", "subcategories", "departments", "priorities", "pendingTypes", "participation", "reportsByEmployee"];

function isMetric(metric: IntelligenceMetric | undefined): metric is IntelligenceMetric {
  return Boolean(metric);
}

function isRanking(ranking: IntelligenceRanking | undefined): ranking is IntelligenceRanking {
  return Boolean(ranking);
}

export default async function IntelligencePage({ searchParams }: IntelligencePageProps) {
  const params = await searchParams;
  const snapshot = await getIntelligenceSnapshot(params);
  const priorityMetrics = priorityMetricKeys
    .map((key) => snapshot.metrics.find((metric) => metric.key === key))
    .filter(isMetric);
  const rankings = rankingKeys
    .map((key) => snapshot.rankings.find((ranking) => ranking.key === key))
    .filter(isRanking);

  return (
    <section>
      <PageHeader
        title="Centro de Inteligência Operacional"
        description="Leitura executiva e operacional dos sinais de segurança do trabalho, com indicadores, tendências, rankings e recomendações determinísticas."
      />

      <div className="mb-6 grid gap-4 lg:grid-cols-[1fr_360px]">
        <PeriodFilter period={snapshot.period} />
        <div className="premium-card flex items-center gap-4 p-5">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[#C8A34D]/25 bg-[#C8A34D]/10 text-[#C8A34D]">
            <Brain size={20} strokeWidth={1.8} />
          </div>
          <div>
            <p className="text-sm font-semibold text-[#F7F6F3]">Motor determinístico</p>
            <p className="mt-1 text-sm leading-6 text-[#7E848C]">Sem IA, sem inferência oculta e sem decisão automática.</p>
          </div>
        </div>
      </div>

      <DataSufficiencyNotice data={snapshot.dataSufficiency} />

      <div className="mt-6">
        <ExecutiveSummary summary={snapshot.executiveSummary} generatedAt={snapshot.generatedAt} />
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {priorityMetrics.map((metric) => (
          <IntelligenceKpiCard key={metric.key} metric={metric} />
        ))}
      </div>

      <div className="mt-8 grid gap-6 xl:grid-cols-[1fr_420px]">
        <div className="space-y-6">
          <section>
            <div className="mb-4 flex items-center gap-3">
              <Target size={18} className="text-[#C8A34D]" strokeWidth={1.8} />
              <h2 className="text-xl font-semibold text-[#F7F6F3]">Insights acionáveis</h2>
            </div>
            <div className="grid gap-4 lg:grid-cols-2">
              {snapshot.insights.map((insight) => (
                <InsightCard key={insight.ruleCode} insight={insight} />
              ))}
            </div>
          </section>

          <section>
            <div className="mb-4 flex items-center gap-3">
              <ShieldAlert size={18} className="text-[#C8A34D]" strokeWidth={1.8} />
              <h2 className="text-xl font-semibold text-[#F7F6F3]">Rankings de risco e participação</h2>
            </div>
            <div className="grid gap-6 lg:grid-cols-2">
              {rankings.map((ranking) => (
                <RiskRanking key={ranking.key} ranking={ranking} />
              ))}
            </div>
          </section>
        </div>

        <aside className="space-y-6">
          <OperationalAlertList alerts={snapshot.alerts} />
          <TrendPanel trends={snapshot.trends} />
          <section className="premium-card p-6">
            <div className="flex items-center gap-3">
              <Clock3 size={18} className="text-[#C8A34D]" strokeWidth={1.8} />
              <h2 className="text-lg font-semibold text-[#F7F6F3]">Base temporal</h2>
            </div>
            <div className="mt-4 space-y-3 text-sm leading-6 text-[#A7ADB5]">
              <p>Período atual: {snapshot.period.start.toLocaleDateString("pt-BR")} até {new Date(snapshot.period.end.getTime() - 1).toLocaleDateString("pt-BR")}.</p>
              <p>Comparação: {snapshot.period.previousStart.toLocaleDateString("pt-BR")} até {new Date(snapshot.period.previousEnd.getTime() - 1).toLocaleDateString("pt-BR")}.</p>
            </div>
          </section>
          <section className="premium-card p-6">
            <div className="flex items-center gap-3">
              <MessageSquareText size={18} className="text-[#C8A34D]" strokeWidth={1.8} />
              <h2 className="text-lg font-semibold text-[#F7F6F3]">Como interpretar</h2>
            </div>
            <p className="mt-4 text-sm leading-6 text-[#A7ADB5]">
              Esta tela apoia priorização operacional. Ela não substitui o julgamento do Técnico de Segurança e não classifica pessoas como problema.
            </p>
          </section>
          <section className="premium-card p-6">
            <div className="flex items-center gap-3">
              <TrendingUp size={18} className="text-[#C8A34D]" strokeWidth={1.8} />
              <h2 className="text-lg font-semibold text-[#F7F6F3]">Próxima evolução</h2>
            </div>
            <p className="mt-4 text-sm leading-6 text-[#A7ADB5]">
              Gráficos históricos, comparação por obra e exportação executiva podem entrar na próxima sprint sem alterar a base de dados atual.
            </p>
          </section>
        </aside>
      </div>
    </section>
  );
}
