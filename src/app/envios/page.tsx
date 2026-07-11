import Link from "next/link";
import { Check, CheckCheck, Clock3, TriangleAlert } from "lucide-react";
import { generateTodayDeliveriesAction } from "@/app/envios/actions";
import { EmptyState } from "@/components/EmptyState";
import { FeedbackMessage } from "@/components/FeedbackMessage";
import { InboxAutoRefresh } from "@/components/InboxAutoRefresh";
import { PageHeader } from "@/components/PageHeader";
import { formatDateTime } from "@/lib/format";
import {
  JourneyDeliveryStatus,
  listTodayInteractionJourneys,
} from "@/services/deliveryJourneyService";

export const dynamic = "force-dynamic";

type DeliveriesPageProps = {
  searchParams?: Promise<{
    created?: string;
    skipped?: string;
    sent?: string;
    failed?: string;
    error?: string;
  }>;
};

const deliveryLabels: Record<JourneyDeliveryStatus, string> = {
  QUEUED: "Enviando",
  SENT: "Enviado",
  DELIVERED: "Recebido",
  READ: "Lido",
  FAILED: "Falha no envio",
};

function DeliveryBadge({ status, error }: { status: JourneyDeliveryStatus; error: string | null }) {
  const styles = {
    QUEUED: "border-[#C8A34D]/25 bg-[#C8A34D]/10 text-[#C8A34D]",
    SENT: "border-white/[0.08] bg-[#21252B] text-[#A7ADB5]",
    DELIVERED: "border-[#4FA06A]/25 bg-[#4FA06A]/10 text-[#4FA06A]",
    READ: "border-[#5B8DEF]/25 bg-[#5B8DEF]/10 text-[#9EC0FF]",
    FAILED: "border-[#C24646]/25 bg-[#C24646]/10 text-[#E06B6B]",
  }[status];
  const Icon = status === "QUEUED" ? Clock3 : status === "FAILED" ? TriangleAlert : status === "SENT" ? Check : CheckCheck;

  return (
    <div title={error ?? undefined}>
      <span className={`premium-badge gap-1.5 ${styles}`}>
        <Icon size={14} strokeWidth={1.8} aria-hidden="true" />
        {deliveryLabels[status]}
      </span>
      {status === "FAILED" && error ? <p className="mt-1 max-w-48 text-xs text-[#A7ADB5]">{error}</p> : null}
    </div>
  );
}

function getSuccessMessage(params: Awaited<DeliveriesPageProps["searchParams"]>) {
  if (!params?.created) return undefined;
  const created = Number(params.created);
  const skipped = Number(params.skipped ?? 0);
  if (created === 0 && skipped > 0) return `A jornada de hoje já estava criada. ${skipped} envio(s) preservado(s).`;
  return `${created} envio(s) criado(s): ${Number(params.sent ?? 0)} encaminhado(s) e ${Number(params.failed ?? 0)} com falha. ${skipped} duplicidade(s) evitada(s).`;
}

export default async function DeliveriesPage({ searchParams }: DeliveriesPageProps) {
  const params = await searchParams;
  const journeys = await listTodayInteractionJourneys();

  return (
    <section>
      <InboxAutoRefresh />
      <PageHeader
        title="Envios"
        description="Acompanhe a jornada diária de interação de cada colaborador pelo WhatsApp."
      />
      <FeedbackMessage success={getSuccessMessage(params)} error={params?.error} />

      <form action={generateTodayDeliveriesAction} className="premium-card mb-6 p-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <h2 className="text-lg font-semibold text-[#F7F6F3]">Jornadas de hoje</h2>
            <p className="mt-2 text-sm leading-6 text-[#A7ADB5]">
              Inicie as perguntas ativas para os colaboradores ativos. Envios já existentes não são duplicados.
            </p>
          </div>
          <button type="submit" className="premium-button premium-button-primary">Gerar envios de hoje</button>
        </div>
      </form>

      {journeys.length === 0 ? (
        <EmptyState title="Nenhuma jornada para hoje" description="Clique em Gerar envios de hoje para iniciar as interações." />
      ) : (
        <div className="premium-card overflow-x-auto">
          <table className="premium-table min-w-[860px]">
            <thead><tr><th>Colaborador</th><th>Pergunta / fluxo</th><th>Status de entrega</th><th>Conclusão</th><th>Ação</th></tr></thead>
            <tbody>
              {journeys.map((journey) => (
                <tr key={journey.id}>
                  <td><p className="font-semibold text-[#F7F6F3]">{journey.employeeName}</p><p className="mt-1 text-xs text-[#7E848C]">{journey.department ?? "Setor não informado"}</p></td>
                  <td>{journey.flowTitle}</td>
                  <td><DeliveryBadge status={journey.deliveryStatus} error={journey.providerError} /></td>
                  <td>
                    {journey.conclusion.type === "NONE" ? <span className="text-[#7E848C]">—</span> : null}
                    {journey.conclusion.type === "HUMAN_PENDING" ? <span className="premium-badge border-[#C8A34D]/25 bg-[#C8A34D]/10 text-[#C8A34D]"><TriangleAlert size={14} aria-hidden="true" /> Aguardando resolução</span> : null}
                    {journey.conclusion.type === "COMPLIANT" ? <div><span className="premium-badge border-[#4FA06A]/25 bg-[#4FA06A]/10 text-[#4FA06A]"><CheckCheck size={14} aria-hidden="true" /> Concluído</span><p className="mt-1 text-xs text-[#7E848C]">{formatDateTime(journey.conclusion.completedAt)}</p></div> : null}
                    {journey.conclusion.type === "HUMAN_RESOLVED" ? <div><span className="premium-badge border-[#4FA06A]/25 bg-[#4FA06A]/10 text-[#4FA06A]"><CheckCheck size={14} aria-hidden="true" /> Problema solucionado</span><p className="mt-1 text-xs text-[#7E848C]">{formatDateTime(journey.conclusion.completedAt)}</p></div> : null}
                  </td>
                  <td><Link href={journey.actionHref} className="premium-button premium-button-secondary whitespace-nowrap">{journey.hasConversation ? "Ver conversa" : "Abrir jornada"}</Link></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
