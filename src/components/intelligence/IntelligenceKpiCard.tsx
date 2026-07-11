import { ArrowDownRight, ArrowRight, ArrowUpRight, Minus } from "lucide-react";
import type { IntelligenceMetric } from "@/services/intelligence/types";

type IntelligenceKpiCardProps = {
  metric: IntelligenceMetric;
};

function formatValue(metric: IntelligenceMetric) {
  if (metric.unit === "%") return `${metric.value}%`;
  if (metric.unit === "h") return `${metric.value}h`;
  return metric.value.toLocaleString("pt-BR");
}

function getDirectionIcon(direction: IntelligenceMetric["direction"]) {
  if (direction === "UP") return <ArrowUpRight size={16} strokeWidth={1.8} />;
  if (direction === "DOWN") return <ArrowDownRight size={16} strokeWidth={1.8} />;
  if (direction === "STABLE") return <ArrowRight size={16} strokeWidth={1.8} />;
  return <Minus size={16} strokeWidth={1.8} />;
}

export function IntelligenceKpiCard({ metric }: IntelligenceKpiCardProps) {
  const variation = metric.variationPercent === undefined ? "Sem comparação" : `${metric.variationPercent > 0 ? "+" : ""}${metric.variationPercent}%`;

  return (
    <article className="premium-card p-5">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-[#A7ADB5]">{metric.label}</p>
          <p className="mt-3 text-3xl font-bold tracking-tight text-[#F7F6F3]">{formatValue(metric)}</p>
        </div>
        <div className="flex items-center gap-1 rounded-full border border-white/[0.08] bg-[#111315] px-2.5 py-1.5 text-xs font-semibold text-[#C8A34D]">
          {getDirectionIcon(metric.direction)}
          {variation}
        </div>
      </div>
      <p className="mt-4 text-sm leading-6 text-[#7E848C]">{metric.explanation}</p>
      <p className="mt-3 text-xs font-semibold uppercase tracking-[0.12em] text-[#556B2F]">{metric.source}</p>
    </article>
  );
}
