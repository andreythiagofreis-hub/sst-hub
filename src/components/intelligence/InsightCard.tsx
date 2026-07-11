import Link from "next/link";
import { Lightbulb } from "lucide-react";
import { getSeverityClass, getSeverityLabel } from "@/components/intelligence/severity";
import type { IntelligenceInsight } from "@/services/intelligence/types";

type InsightCardProps = {
  insight: IntelligenceInsight;
};

export function InsightCard({ insight }: InsightCardProps) {
  return (
    <article className="premium-card p-5">
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/[0.08] bg-[#111315] text-[#C8A34D]">
            <Lightbulb size={17} strokeWidth={1.8} />
          </div>
          <div>
            <h3 className="font-semibold text-[#F7F6F3]">{insight.title}</h3>
            <p className="mt-1 text-xs font-semibold uppercase tracking-[0.12em] text-[#556B2F]">{insight.ruleCode}</p>
          </div>
        </div>
        <span className={`rounded-full border px-3 py-1 text-xs font-bold ${getSeverityClass(insight.severity)}`}>{getSeverityLabel(insight.severity)}</span>
      </div>

      <p className="mt-4 text-sm leading-6 text-[#D7D9DC]">{insight.description}</p>
      <div className="mt-4 rounded-2xl border border-white/[0.08] bg-[#111315] p-4">
        <p className="text-xs font-bold uppercase tracking-[0.12em] text-[#C8A34D]">Recomendação</p>
        <p className="mt-2 text-sm leading-6 text-[#A7ADB5]">{insight.recommendation}</p>
      </div>
      <p className="mt-4 text-xs leading-5 text-[#7E848C]">Base usada: {insight.dataUsed}</p>
      {insight.href ? (
        <Link className="mt-4 inline-flex text-sm font-semibold text-[#C8A34D] hover:text-[#E0B648]" href={insight.href}>
          Abrir contexto
        </Link>
      ) : null}
    </article>
  );
}
