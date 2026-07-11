import Link from "next/link";
import { AlertTriangle } from "lucide-react";
import { EmptyState } from "@/components/EmptyState";
import { getSeverityClass, getSeverityLabel } from "@/components/intelligence/severity";
import type { OperationalAlert } from "@/services/intelligence/types";

type OperationalAlertListProps = {
  alerts: OperationalAlert[];
};

export function OperationalAlertList({ alerts }: OperationalAlertListProps) {
  return (
    <section className="premium-card p-6">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/[0.08] bg-[#111315] text-[#C8A34D]">
          <AlertTriangle size={17} strokeWidth={1.8} />
        </div>
        <div>
          <h2 className="text-lg font-semibold text-[#F7F6F3]">Alertas operacionais</h2>
          <p className="text-sm text-[#7E848C]">Sinais que exigem revisão humana.</p>
        </div>
      </div>

      <div className="mt-5 space-y-3">
        {alerts.length === 0 ? (
          <EmptyState title="Sem alertas relevantes" description="Nenhuma regra operacional atingiu limite de atenção neste período." />
        ) : (
          alerts.map((alert) => (
            <div key={`${alert.origin}-${alert.message}`} className="rounded-2xl border border-white/[0.08] bg-[#111315] p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-sm font-semibold text-[#F7F6F3]">{alert.origin}</p>
                <span className={`rounded-full border px-3 py-1 text-xs font-bold ${getSeverityClass(alert.severity)}`}>{getSeverityLabel(alert.severity)}</span>
              </div>
              <p className="mt-3 text-sm leading-6 text-[#D7D9DC]">{alert.message}</p>
              <p className="mt-2 text-sm leading-6 text-[#A7ADB5]">{alert.recommendedAction}</p>
              {alert.href ? (
                <Link className="mt-3 inline-flex text-sm font-semibold text-[#C8A34D] hover:text-[#E0B648]" href={alert.href}>
                  Ver área relacionada
                </Link>
              ) : null}
            </div>
          ))
        )}
      </div>
    </section>
  );
}
