import Link from "next/link";
import { Download } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { StatCard } from "@/components/StatCard";
import { formatDateTime } from "@/lib/format";
import { getIntelligentReport } from "@/services/reportService";

export const dynamic = "force-dynamic";

export default async function ReportsPage() {
  const report = await getIntelligentReport();

  return (
    <section>
      <PageHeader
        title="Relatórios"
        description="Leitura operacional de respostas, pendências, setores e planos de ação."
      />

      <div className="mb-5 flex justify-end">
        <Link href="/relatorios/export" className="premium-button premium-button-primary">
          <Download size={16} strokeWidth={1.8} />
          Exportar CSV
        </Link>
      </div>

      <div className="grid gap-4 md:grid-cols-3 xl:grid-cols-6">
        <StatCard label="Envios registrados" value={report.summary.deliveries} />
        <StatCard label="Respostas recebidas" value={report.summary.answers} />
        <StatCard label="Taxa de resposta" value={`${report.summary.responseRate}%`} />
        <StatCard label="Pendências abertas" value={report.summary.pendings} />
        <StatCard label="Pendências vencidas" value={report.summary.overduePendings} />
        <StatCard label="Planos abertos" value={report.summary.openActionPlans} />
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <section className="premium-card p-6">
          <h2 className="text-lg font-semibold text-[#F7F6F3]">Categorias com mais alertas</h2>
          <div className="mt-4 space-y-3">
            {report.topCategories.length === 0 ? (
              <p className="text-sm text-[#A7ADB5]">Sem classificações registradas ainda.</p>
            ) : (
              report.topCategories.map((item) => (
                <div key={item.category} className="flex items-center justify-between rounded-2xl border border-white/[0.08] bg-[#111315] p-3 text-sm">
                  <span className="font-medium text-[#D7D9DC]">{item.category}</span>
                  <span className="font-semibold text-[#C8A34D]">{item._count.category}</span>
                </div>
              ))
            )}
          </div>
        </section>

        <section className="premium-card p-6">
          <h2 className="text-lg font-semibold text-[#F7F6F3]">Setores mais citados</h2>
          <div className="mt-4 space-y-3">
            {report.topDepartments.length === 0 ? (
              <p className="text-sm text-[#A7ADB5]">Sem dados por setor suficientes.</p>
            ) : (
              report.topDepartments.map((item) => (
                <div key={item.department} className="flex items-center justify-between rounded-2xl border border-white/[0.08] bg-[#111315] p-3 text-sm">
                  <span className="font-medium text-[#D7D9DC]">{item.department}</span>
                  <span className="font-semibold text-[#C8A34D]">{item._count.department}</span>
                </div>
              ))
            )}
          </div>
        </section>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <section className="premium-card p-6">
          <h2 className="text-lg font-semibold text-[#F7F6F3]">Pendências vencidas</h2>
          <div className="mt-4 space-y-3">
            {report.overduePendings.length === 0 ? (
              <p className="text-sm text-[#A7ADB5]">Nenhuma pendência vencida.</p>
            ) : (
              report.overduePendings.map((pending) => (
                <div key={pending.id} className="rounded-2xl border border-[#C24646]/25 bg-[#C24646]/10 p-3">
                  <p className="text-sm font-semibold text-[#F7F6F3]">{pending.employee.name}</p>
                  <p className="mt-1 text-sm leading-6 text-[#D7D9DC]">{pending.description}</p>
                  <p className="mt-2 text-xs text-[#C24646]">{pending.dueAt ? formatDateTime(pending.dueAt) : "Sem prazo"}</p>
                </div>
              ))
            )}
          </div>
        </section>

        <section className="premium-card p-6">
          <h2 className="text-lg font-semibold text-[#F7F6F3]">Planos de ação abertos</h2>
          <div className="mt-4 space-y-3">
            {report.openActionPlans.length === 0 ? (
              <p className="text-sm text-[#A7ADB5]">Nenhum plano de ação aberto.</p>
            ) : (
              report.openActionPlans.map((plan) => (
                <div key={plan.id} className="rounded-2xl border border-[#E0B648]/25 bg-[#E0B648]/10 p-3">
                  <p className="text-sm font-semibold text-[#F7F6F3]">{plan.title}</p>
                  <p className="mt-1 text-sm text-[#D7D9DC]">{plan.employee.name} · {plan.responsible}</p>
                  <p className="mt-2 text-xs text-[#E0B648]">{plan.dueAt ? formatDateTime(plan.dueAt) : "Sem prazo"}</p>
                </div>
              ))
            )}
          </div>
        </section>
      </div>
    </section>
  );
}
