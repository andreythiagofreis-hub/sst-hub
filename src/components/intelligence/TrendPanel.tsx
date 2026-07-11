import { TrendingUp } from "lucide-react";
import type { IntelligenceTrend } from "@/services/intelligence/types";

type TrendPanelProps = {
  trends: IntelligenceTrend[];
};

export function TrendPanel({ trends }: TrendPanelProps) {
  return (
    <section className="premium-card p-6">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/[0.08] bg-[#111315] text-[#C8A34D]">
          <TrendingUp size={17} strokeWidth={1.8} />
        </div>
        <div>
          <h2 className="text-lg font-semibold text-[#F7F6F3]">Tendências</h2>
          <p className="text-sm text-[#7E848C]">Comparação com o período anterior equivalente.</p>
        </div>
      </div>

      <div className="mt-5 space-y-3">
        {trends.map((trend) => (
          <div key={trend.key} className="rounded-2xl border border-white/[0.08] bg-[#111315] p-4">
            <div className="flex items-center justify-between gap-3">
              <p className="text-sm font-semibold text-[#F7F6F3]">{trend.label}</p>
              <span className="text-xs font-bold text-[#C8A34D]">
                {trend.variationPercent === undefined ? "Sem base" : `${trend.variationPercent > 0 ? "+" : ""}${trend.variationPercent}%`}
              </span>
            </div>
            <p className="mt-2 text-sm leading-6 text-[#A7ADB5]">{trend.explanation}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
