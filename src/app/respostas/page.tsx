import Link from "next/link";
import { CheckCircle2, TriangleAlert } from "lucide-react";
import { toggleConversationSolutionAction } from "@/app/respostas/actions";
import { EmptyState } from "@/components/EmptyState";
import { PageHeader } from "@/components/PageHeader";
import { formatDateTime } from "@/lib/format";
import { listAttendanceInboxConversations } from "@/services/inboxService";

export const dynamic = "force-dynamic";

function getInitials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}

function getStatusClass(status: string) {
  if (status === "RESOLVED") return "border-[#4FA06A]/25 bg-[#4FA06A]/10 text-[#4FA06A]";
  if (status === "WAITING_TECHNICIAN") return "border-[#C8A34D]/25 bg-[#C8A34D]/10 text-[#C8A34D]";
  if (status === "OPEN") return "border-[#E0B648]/25 bg-[#E0B648]/10 text-[#E0B648]";
  return "border-white/[0.08] bg-[#21252B] text-[#A7ADB5]";
}

function getStatusLabel(status: string) {
  if (status === "WAITING_TECHNICIAN") return "Aguardando gestor";
  if (status === "OPEN") return "Aberto";
  if (status === "WAITING_EMPLOYEE") return "Aguardando colaborador";
  if (status === "RESOLVED") return "Resolvido";
  return status;
}

function SolutionSwitch({ conversationId, solved }: { conversationId: string; solved: boolean }) {
  const nextSolved = !solved;
  const label = solved ? "Solucionado" : "Pendente";
  const ariaLabel = solved ? "Marcar atendimento como não solucionado" : "Marcar atendimento como solucionado";

  return (
    <form action={toggleConversationSolutionAction} className="flex justify-center">
      <input type="hidden" name="conversationId" value={conversationId} />
      <input type="hidden" name="solved" value={String(nextSolved)} />
      <button
        type="submit"
        aria-label={ariaLabel}
        aria-pressed={solved}
        className={`inline-flex min-w-[142px] items-center justify-between gap-2 rounded-full border px-2 py-1.5 text-xs font-bold transition duration-200 focus:outline-none focus:ring-2 focus:ring-[#C8A34D]/60 ${
          solved
            ? "border-[#4FA06A]/25 bg-[#4FA06A]/10 text-[#4FA06A] hover:bg-[#4FA06A]/15"
            : "border-[#C24646]/25 bg-[#C24646]/10 text-[#F09B9B] hover:bg-[#C24646]/15"
        }`}
      >
        <span className={`flex h-7 w-7 items-center justify-center rounded-full ${solved ? "bg-[#4FA06A]/20" : "bg-[#C24646]/20"}`}>
          {solved ? <CheckCircle2 size={15} strokeWidth={1.8} /> : <TriangleAlert size={15} strokeWidth={1.8} />}
        </span>
        <span>{label}</span>
        <span className={`h-5 w-9 rounded-full p-0.5 ${solved ? "bg-[#4FA06A]/25" : "bg-[#C24646]/25"}`}>
          <span className={`block h-4 w-4 rounded-full transition-transform ${solved ? "translate-x-4 bg-[#4FA06A]" : "bg-[#C24646]"}`} />
        </span>
      </button>
    </form>
  );
}

export default async function AnswersPage() {
  const conversations = await listAttendanceInboxConversations();

  return (
    <section>
      <PageHeader
        title="Caixa de Entrada"
        description="Acompanhe solicitações dos colaboradores, mensagens encaminhadas pelo chatbot e atendimentos pendentes via WhatsApp."
      />

      {conversations.length === 0 ? (
        <EmptyState
          title="Nenhum atendimento pendente"
          description="Conversas que exigem intervenção do Gestor de Segurança aparecerão aqui."
        />
      ) : (
        <div className="premium-card overflow-hidden">
          <table className="premium-table">
            <thead>
              <tr>
                <th>Colaborador</th>
                <th>Última mensagem</th>
                <th>Status</th>
                <th className="text-center">Solucionado</th>
                <th>Horário</th>
                <th>Ação</th>
              </tr>
            </thead>
            <tbody>
              {conversations.map((conversation) => {
                const latestMessage = conversation.messages[0];
                const lastActivity = conversation.lastMessageAt ?? latestMessage?.createdAt ?? conversation.updatedAt;
                const solved = conversation.status === "RESOLVED" || Boolean(conversation.resolvedAt);

                return (
                  <tr key={conversation.id}>
                    <td>
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#21252B] text-sm font-bold text-[#F7F6F3]">
                          {getInitials(conversation.employee.name)}
                        </div>
                        <div className="min-w-0">
                          <p className="font-semibold text-[#F7F6F3]">{conversation.employee.name}</p>
                          <p className="mt-1 text-xs text-[#7E848C]">{conversation.employee.department ?? "Sem setor"}</p>
                        </div>
                      </div>
                    </td>
                    <td>
                      <div className="max-w-xl">
                        <p className="font-medium text-[#D7D9DC]">{conversation.title}</p>
                        <p className="mt-1 line-clamp-2 text-sm leading-6 text-[#A7ADB5]">
                          {latestMessage?.body ?? "Atendimento aguardando primeira mensagem."}
                        </p>
                      </div>
                    </td>
                    <td>
                      <span className={`premium-badge ${getStatusClass(conversation.status)}`}>{getStatusLabel(conversation.status)}</span>
                    </td>
                    <td className="text-center">
                      <SolutionSwitch conversationId={conversation.id} solved={solved} />
                    </td>
                    <td>{formatDateTime(lastActivity)}</td>
                    <td>
                      <Link href={`/inbox?conversationId=${conversation.id}`} className="premium-button premium-button-secondary">
                        Abrir conversa
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
