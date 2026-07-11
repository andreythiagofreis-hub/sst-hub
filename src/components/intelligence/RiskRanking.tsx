import { EmptyState } from "@/components/EmptyState";
import type { IntelligenceRanking } from "@/services/intelligence/types";

type RiskRankingProps = {
  ranking: IntelligenceRanking;
};

export function RiskRanking({ ranking }: RiskRankingProps) {
  return (
    <section className="premium-card p-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold text-[#F7F6F3]">{ranking.title}</h2>
          <p className="mt-1 text-sm text-[#7E848C]">{ranking.source}</p>
        </div>
        <span className="premium-badge premium-badge-neutral">{ranking.total}</span>
      </div>

      <div className="mt-5 space-y-3">
        {ranking.items.length === 0 ? (
          <EmptyState title="Sem dados neste período" description="Aparecerá aqui quando houver registros suficientes." />
        ) : (
          ranking.items.map((item) => (
            <div key={`${ranking.key}-${item.label}`} className="rounded-2xl border border-white/[0.08] bg-[#111315] p-4">
              <div className="flex items-center justify-between gap-3 text-sm">
                <span className="font-semibold text-[#F7F6F3]">{item.label}</span>
                <span className="font-bold text-[#C8A34D]">{item.count}</span>
              </div>
              <div className="mt-3 h-2 rounded-full bg-[#21252B]">
                <div className="h-2 rounded-full bg-[#C8A34D]" style={{ width: `${Math.min(100, Math.max(4, item.percent))}%` }} />
              </div>
              <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-[#7E848C]">
                <span>{item.percent}% do total</span>
                {item.metadata?.department ? <span>Setor: {item.metadata.department}</span> : null}
              </div>
            </div>
          ))
        )}
      </div>

      {ranking.note ? <p className="mt-4 text-xs leading-5 text-[#7E848C]">{ranking.note}</p> : null}
    </section>
  );
}
