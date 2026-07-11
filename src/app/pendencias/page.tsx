import { EmptyState } from "@/components/EmptyState";
import { FeedbackMessage } from "@/components/FeedbackMessage";
import { PageHeader } from "@/components/PageHeader";
import { formatDateTime } from "@/lib/format";
import { cancelPendingAction, resolvePendingAction } from "@/app/pendencias/actions";
import { listPendings } from "@/services/pendingService";

export const dynamic = "force-dynamic";

type PendingsPageProps = {
  searchParams?: Promise<{
    updated?: string;
    error?: string;
  }>;
};

function getSuccessMessage(updated?: string) {
  if (updated === "resolved") return "Pendência resolvida com sucesso.";
  if (updated === "canceled") return "Pendência cancelada com sucesso.";
  return undefined;
}

export default async function PendingsPage({ searchParams }: PendingsPageProps) {
  const params = await searchParams;
  const pendings = await listPendings();
  const success = getSuccessMessage(params?.updated);

  return (
    <section>
      <PageHeader
        title="Pendências"
        description="Controle básico de falta de resposta, condição insegura, problema com EPI ou outro alerta."
      />

      <FeedbackMessage success={success} error={params?.error} />

      {pendings.length === 0 ? (
        <EmptyState title="Nenhuma pendência encontrada" description="Pendências serão abertas por ausência de resposta ou resposta crítica." />
      ) : (
        <div className="grid gap-4">
          {pendings.map((pending) => (
            <article key={pending.id} className="premium-card p-5 transition duration-200 hover:border-[#E0B648]/25">
              <div className="flex flex-wrap items-center gap-3">
                <h2 className="text-lg font-semibold text-[#F7F6F3]">{pending.employee.name}</h2>
                <span className="premium-badge border-[#E0B648]/25 bg-[#E0B648]/10 text-[#E0B648]">
                  {pending.type}
                </span>
                <span className="premium-badge border-[#C24646]/25 bg-[#C24646]/10 text-[#C24646]">
                  {pending.priority}
                </span>
                <span className="premium-badge border-white/[0.08] bg-[#21252B] text-[#A7ADB5]">
                  {pending.status}
                </span>
              </div>
              <p className="mt-3 max-w-4xl text-sm leading-6 text-[#D7D9DC]">{pending.description}</p>
              <p className="mt-3 text-sm text-[#7E848C]">Prazo: {formatDateTime(pending.dueAt)}</p>
              {pending.status === "OPEN" || pending.status === "IN_PROGRESS" ? (
                <div className="mt-4 flex flex-wrap gap-2">
                  <form action={resolvePendingAction}>
                    <input type="hidden" name="pendingId" value={pending.id} />
                    <button
                      type="submit"
                      className="premium-button premium-button-primary"
                    >
                      Resolver
                    </button>
                  </form>

                  <form action={cancelPendingAction}>
                    <input type="hidden" name="pendingId" value={pending.id} />
                    <button
                      type="submit"
                      className="premium-button premium-button-secondary"
                    >
                      Cancelar
                    </button>
                  </form>
                </div>
              ) : null}
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
