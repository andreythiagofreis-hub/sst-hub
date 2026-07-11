import Link from "next/link";
import { ClassificationCategory, Priority } from "@prisma/client";
import { Camera, CheckCircle2, MessageCircle, NotebookPen, RotateCcw, Siren, Video } from "lucide-react";
import { FeedbackMessage } from "@/components/FeedbackMessage";
import { InboxAutoRefresh } from "@/components/InboxAutoRefresh";
import { PageHeader } from "@/components/PageHeader";
import { formatDateTime } from "@/lib/format";
import {
  addInternalNoteAction,
  closeConversationAction,
  completeActionPlanAction,
  createConversationAction,
  createOccurrenceAction,
  createPendingFromConversationAction,
  reopenConversationAction,
  requestPhotoAction,
  requestVideoAction,
  sendConversationMessageAction,
  simulateInboundMessageAction,
} from "@/app/inbox/actions";
import { listEmployees } from "@/services/employeeService";
import { getInboxConversation } from "@/services/inboxService";
import { getWhatsAppProviderLabel } from "@/services/whatsapp/providerFactory";

export const dynamic = "force-dynamic";

const categoryOptions = [
  ClassificationCategory.EPI,
  ClassificationCategory.UNSAFE_CONDITION,
  ClassificationCategory.NEAR_MISS,
  ClassificationCategory.INCIDENT,
  ClassificationCategory.OTHER,
];

const priorityOptions = [Priority.LOW, Priority.MEDIUM, Priority.HIGH, Priority.CRITICAL];

type InboxPageProps = {
  searchParams?: Promise<{
    conversationId?: string;
    success?: string;
    error?: string;
  }>;
};

function getPriorityClass(priority: string) {
  if (priority === "CRITICAL") return "border-[#C24646]/25 bg-[#C24646]/10 text-[#F7F6F3]";
  if (priority === "HIGH") return "border-[#E0B648]/25 bg-[#E0B648]/10 text-[#E0B648]";
  if (priority === "MEDIUM") return "border-[#C8A34D]/25 bg-[#C8A34D]/10 text-[#C8A34D]";
  return "border-white/[0.08] bg-[#21252B] text-[#A7ADB5]";
}

function getStatusClass(status: string) {
  if (status === "CLOSED") return "border-[#4FA06A]/25 bg-[#4FA06A]/10 text-[#4FA06A]";
  if (status === "WAITING_EMPLOYEE") return "border-[#E0B648]/25 bg-[#E0B648]/10 text-[#E0B648]";
  return "border-[#C8A34D]/25 bg-[#C8A34D]/10 text-[#C8A34D]";
}

function getExternalStatusClass(status?: string | null) {
  if (status === "FAILED") return "border-[#C24646]/25 bg-[#C24646]/10 text-[#F7F6F3]";
  if (status === "READ") return "border-[#4FA06A]/25 bg-[#4FA06A]/10 text-[#4FA06A]";
  if (status === "DELIVERED") return "border-[#7D9555]/25 bg-[#7D9555]/10 text-[#7D9555]";
  if (status === "SENT" || status === "QUEUED") return "border-[#C8A34D]/25 bg-[#C8A34D]/10 text-[#C8A34D]";
  if (status === "RECEIVED") return "border-white/[0.08] bg-[#21252B] text-[#A7ADB5]";
  return "border-white/[0.08] bg-[#111315] text-[#7E848C]";
}

export default async function InboxPage({ searchParams }: InboxPageProps) {
  const params = await searchParams;
  const providerLabel = getWhatsAppProviderLabel();
  const [{ conversations, selectedConversation }, employees] = await Promise.all([
    getInboxConversation(params?.conversationId),
    listEmployees(),
  ]);

  const timeline = selectedConversation
    ? [
        ...selectedConversation.messages.map((message) => ({
          id: message.id,
          type: message.direction === "INBOUND" ? "Mensagem do colaborador" : "Mensagem enviada",
          body: message.body,
          createdAt: message.createdAt,
          tone: message.direction === "INBOUND" ? "bg-[#181B1F]" : "bg-[#556B2F]/10",
          provider: message.provider,
          externalStatus: message.externalStatus,
          providerError: message.providerError,
        })),
        ...selectedConversation.internalNotes.map((note) => ({
          id: note.id,
          type: `Comentário interno · ${note.authorName}`,
          body: note.body,
          createdAt: note.createdAt,
          tone: "bg-[#21252B]",
        })),
        ...selectedConversation.occurrences.map((occurrence) => ({
          id: occurrence.id,
          type: `Ocorrência · ${occurrence.priority}`,
          body: `${occurrence.title}: ${occurrence.description}`,
          createdAt: occurrence.createdAt,
          tone: "bg-[#C24646]/10",
        })),
        ...selectedConversation.classifications.map((classification) => ({
          id: classification.id,
          type: `Classificação · ${classification.criticality}`,
          body: `${classification.category}${classification.subcategory ? ` / ${classification.subcategory}` : ""}: ${classification.explanation}`,
          createdAt: classification.createdAt,
          tone: classification.shouldCreatePending ? "bg-[#E0B648]/10" : "bg-[#181B1F]",
        })),
        ...selectedConversation.actionPlans.map((plan) => ({
          id: plan.id,
          type: `Plano de ação · ${plan.status}`,
          body: `${plan.title} · Responsável: ${plan.responsible}${plan.dueAt ? ` · Prazo: ${formatDateTime(plan.dueAt)}` : ""}`,
          createdAt: plan.createdAt,
          tone: plan.status === "DONE" ? "bg-[#4FA06A]/10" : "bg-[#E0B648]/10",
        })),
        ...selectedConversation.historyEvents.map((event) => ({
          id: event.id,
          type: `Histórico · ${event.type}`,
          body: `${event.title}: ${event.description}`,
          createdAt: event.createdAt,
          tone: "bg-[#181B1F]",
        })),
      ].sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime())
    : [];

  return (
    <section>
      <InboxAutoRefresh />
      <PageHeader
        title="Central Operacional"
        description="Inbox de atendimento do técnico: converse, registre evidências, crie pendências e acompanhe o histórico do colaborador."
      />

      <FeedbackMessage success={params?.success} error={params?.error} />

      <div className="mb-5 flex flex-wrap items-center gap-2">
        <span className="premium-badge border-[#C8A34D]/25 bg-[#C8A34D]/10 text-[#C8A34D]">{providerLabel}</span>
        <span className="premium-badge border-white/[0.08] bg-[#181B1F] text-[#A7ADB5]">Atualização automática: 30s</span>
      </div>

      <div className="grid gap-4 xl:grid-cols-[300px_minmax(0,1fr)] 2xl:grid-cols-[300px_minmax(420px,1fr)_300px]">
        <aside className="premium-card p-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#556B2F]">Operação</p>
              <h2 className="mt-1 text-lg font-bold text-[#F7F6F3]">Conversas</h2>
            </div>
            <span className="premium-badge border-[#C8A34D]/25 bg-[#C8A34D]/10 text-[#C8A34D]">{conversations.length}</span>
          </div>

          <div className="mt-5 space-y-3">
            {conversations.length === 0 ? (
              <p className="rounded-xl border border-dashed border-white/[0.08] bg-[#111315] p-4 text-sm text-[#A7ADB5]">
                Nenhuma conversa aberta. Crie a primeira conversa abaixo.
              </p>
            ) : (
              conversations.map((conversation) => (
                <Link
                  key={conversation.id}
                  href={`/inbox?conversationId=${conversation.id}`}
                  className={`block rounded-2xl border p-4 transition duration-200 ${
                    selectedConversation?.id === conversation.id
                      ? "border-[#C8A34D]/45 bg-[#21252B]"
                      : "border-white/[0.08] bg-[#111315] hover:border-[#C8A34D]/25 hover:bg-[#181B1F]"
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-[#F7F6F3]">{conversation.employee.name}</p>
                      <p className="mt-1 line-clamp-1 text-sm text-[#A7ADB5]">{conversation.title}</p>
                    </div>
                    <span className={`premium-badge ${getPriorityClass(conversation.priority)}`}>{conversation.priority}</span>
                  </div>
                  <div className="mt-3 flex items-center justify-between gap-3">
                    <p className="text-xs font-semibold text-[#7E848C]">{conversation.status}</p>
                    <p className="text-xs text-[#7E848C]">{formatDateTime(conversation.updatedAt)}</p>
                  </div>
                  <p className="mt-3 line-clamp-2 text-sm leading-6 text-[#A7ADB5]">
                    {conversation.messages[0]?.body ?? conversation.internalNotes[0]?.body ?? "Sem mensagens ainda."}
                  </p>
                </Link>
              ))
            )}
          </div>

          <form action={createConversationAction} className="mt-6 border-t border-white/[0.08] pt-5">
            <h3 className="font-bold text-[#F7F6F3]">Nova conversa</h3>
            <div className="mt-3 grid gap-3">
              <select name="employeeId" required className="premium-input">
                <option value="">Colaborador</option>
                {employees.map((employee) => (
                  <option key={employee.id} value={employee.id}>
                    {employee.name}
                  </option>
                ))}
              </select>
              <input name="title" required className="premium-input" placeholder="Título do atendimento" />
              <input name="assignedTechnicianName" className="premium-input" placeholder="Responsável" defaultValue="Técnico de Segurança" />
              <div className="grid grid-cols-2 gap-2">
                <select name="category" defaultValue="OTHER" className="premium-input">
                  {categoryOptions.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
                <select name="priority" defaultValue="MEDIUM" className="premium-input">
                  {priorityOptions.map((priority) => (
                    <option key={priority} value={priority}>
                      {priority}
                    </option>
                  ))}
                </select>
              </div>
              <textarea name="openingMessage" required rows={3} className="premium-input" placeholder="Mensagem inicial simulada para o WhatsApp" />
              <button type="submit" className="premium-button premium-button-primary">
                Abrir conversa
              </button>
            </div>
          </form>
        </aside>

        <main className="premium-card overflow-hidden p-0">
          {selectedConversation ? (
            <>
              <header className="border-b border-white/[0.08] p-5">
                <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#556B2F]">{selectedConversation.category}</p>
                    <h2 className="mt-2 text-2xl font-bold text-[#F7F6F3]">{selectedConversation.title}</h2>
                    <p className="mt-2 text-sm text-[#A7ADB5]">
                      {selectedConversation.employee.name} · {selectedConversation.employee.department ?? "Sem setor"} ·{" "}
                      {selectedConversation.employee.phone}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <span className={`premium-badge ${getStatusClass(selectedConversation.status)}`}>{selectedConversation.status}</span>
                    <span className={`premium-badge ${getPriorityClass(selectedConversation.priority)}`}>{selectedConversation.priority}</span>
                  </div>
                </div>
              </header>

              <div className="max-h-[620px] space-y-4 overflow-y-auto bg-[#111315] p-5">
                {timeline.length === 0 ? (
                  <p className="rounded-2xl border border-white/[0.08] bg-[#181B1F] p-4 text-sm text-[#A7ADB5]">Nenhum evento nesta conversa.</p>
                ) : (
                  timeline.map((event) => {
                    const externalStatus = "externalStatus" in event && event.externalStatus ? String(event.externalStatus) : undefined;
                    const provider = "provider" in event && event.provider ? String(event.provider) : undefined;
                    const providerError = "providerError" in event && event.providerError ? String(event.providerError) : undefined;

                    return (
                      <article key={`${event.type}-${event.id}`} className={`rounded-2xl border border-white/[0.08] p-4 ${event.tone}`}>
                        <p className="text-xs font-bold uppercase tracking-[0.12em] text-[#7E848C]">{event.type}</p>
                        <p className="mt-3 text-sm leading-6 text-[#F7F6F3]">{event.body}</p>
                        <div className="mt-3 flex flex-wrap items-center gap-2">
                          <p className="text-xs text-[#7E848C]">{formatDateTime(event.createdAt)}</p>
                          {externalStatus ? (
                            <span className={`premium-badge ${getExternalStatusClass(externalStatus)}`}>{externalStatus}</span>
                          ) : null}
                          {provider ? (
                            <span className="premium-badge border-white/[0.08] bg-[#111315] text-[#7E848C]">{provider}</span>
                          ) : null}
                        </div>
                        {providerError ? (
                          <p className="mt-3 rounded-xl border border-[#C24646]/20 bg-[#C24646]/10 p-3 text-xs text-[#F7F6F3]">
                            Falha de envio: {providerError}
                          </p>
                        ) : null}
                      </article>
                    );
                  })
                )}
              </div>

              <footer className="border-t border-white/[0.08] p-5">
                <form action={sendConversationMessageAction} className="grid gap-3">
                  <input type="hidden" name="conversationId" value={selectedConversation.id} />
                  <textarea name="body" required rows={3} className="premium-input" placeholder={`Responder colaborador pelo ${providerLabel}`} />
                  <button type="submit" className="premium-button premium-button-primary justify-self-start">
                    Enviar resposta
                  </button>
                </form>
              </footer>
            </>
          ) : (
            <div className="p-10 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-[#C8A34D]/25 bg-[#C8A34D]/10 text-[#C8A34D]">
                <MessageCircle size={22} strokeWidth={1.8} />
              </div>
              <h2 className="mt-4 text-xl font-bold text-[#F7F6F3]">Abra uma conversa para começar</h2>
              <p className="mt-2 text-sm text-[#A7ADB5]">A Central Operacional concentra mensagens, notas, pendências e ocorrências.</p>
            </div>
          )}
        </main>

        <aside className="premium-card p-4 xl:col-span-2 2xl:col-span-1">
          <h2 className="text-lg font-bold text-[#F7F6F3]">Ações do técnico</h2>

          {selectedConversation ? (
            <div className="mt-4 space-y-5">
              {selectedConversation.actionPlans.length > 0 ? (
                <div className="rounded-2xl border border-[#E0B648]/20 bg-[#E0B648]/10 p-3">
                  <h3 className="text-sm font-bold text-[#E0B648]">Planos de ação</h3>
                  <div className="mt-3 space-y-3">
                    {selectedConversation.actionPlans.map((plan) => (
                      <div key={plan.id} className="rounded-2xl border border-white/[0.08] bg-[#181B1F] p-3">
                        <p className="text-sm font-semibold text-[#F7F6F3]">{plan.title}</p>
                        <p className="mt-1 text-xs text-[#A7ADB5]">
                          {plan.status} · {plan.responsible}
                          {plan.dueAt ? ` · ${formatDateTime(plan.dueAt)}` : ""}
                        </p>
                        {plan.evidenceNotes ? <p className="mt-2 text-xs text-[#4FA06A]">{plan.evidenceNotes}</p> : null}
                        {plan.status !== "DONE" ? (
                          <form action={completeActionPlanAction} className="mt-3 grid gap-2">
                            <input type="hidden" name="conversationId" value={selectedConversation.id} />
                            <input type="hidden" name="actionPlanId" value={plan.id} />
                            <textarea name="evidenceNotes" required rows={2} className="premium-input" placeholder="Evidência de conclusão" />
                            <button type="submit" className="premium-button premium-button-primary">
                              Concluir plano
                            </button>
                          </form>
                        ) : null}
                      </div>
                    ))}
                  </div>
                </div>
              ) : null}

              <form action={simulateInboundMessageAction} className="grid gap-2">
                <input type="hidden" name="conversationId" value={selectedConversation.id} />
                <label className="premium-label">Simular mensagem recebida</label>
                <textarea name="body" required rows={3} className="premium-input" placeholder="Ex.: Estou sem luvas" />
                <button type="submit" className="premium-button premium-button-secondary">
                  <MessageCircle size={15} strokeWidth={1.8} />
                  Receber mensagem
                </button>
              </form>

              <form action={addInternalNoteAction} className="grid gap-2 border-t border-white/[0.08] pt-5">
                <input type="hidden" name="conversationId" value={selectedConversation.id} />
                <input name="authorName" className="premium-input" defaultValue="Técnico de Segurança" />
                <textarea name="body" required rows={3} className="premium-input" placeholder="Comentário interno" />
                <button type="submit" className="premium-button premium-button-secondary">
                  <NotebookPen size={15} strokeWidth={1.8} />
                  Salvar comentário
                </button>
              </form>

              <div className="grid grid-cols-2 gap-2 border-t border-white/[0.08] pt-5">
                <form action={requestPhotoAction}>
                  <input type="hidden" name="conversationId" value={selectedConversation.id} />
                  <button type="submit" className="premium-button premium-button-secondary w-full">
                    <Camera size={15} strokeWidth={1.8} />
                    Foto
                  </button>
                </form>
                <form action={requestVideoAction}>
                  <input type="hidden" name="conversationId" value={selectedConversation.id} />
                  <button type="submit" className="premium-button premium-button-secondary w-full">
                    <Video size={15} strokeWidth={1.8} />
                    Vídeo
                  </button>
                </form>
              </div>

              <form action={createPendingFromConversationAction} className="border-t border-white/[0.08] pt-5">
                <input type="hidden" name="conversationId" value={selectedConversation.id} />
                <button type="submit" className="premium-button w-full border-[#E0B648]/30 bg-[#E0B648]/15 text-[#E0B648] hover:bg-[#E0B648]/20">
                  <CheckCircle2 size={15} strokeWidth={1.8} />
                  Criar pendência
                </button>
              </form>

              <form action={createOccurrenceAction} className="grid gap-2 border-t border-white/[0.08] pt-5">
                <input type="hidden" name="conversationId" value={selectedConversation.id} />
                <input name="title" required className="premium-input" placeholder="Título da ocorrência" />
                <textarea name="description" required rows={3} className="premium-input" placeholder="Descrição" />
                <div className="grid grid-cols-2 gap-2">
                  <select name="category" defaultValue={selectedConversation.category} className="premium-input">
                    {categoryOptions.map((category) => (
                      <option key={category} value={category}>
                        {category}
                      </option>
                    ))}
                  </select>
                  <select name="priority" defaultValue={selectedConversation.priority} className="premium-input">
                    {priorityOptions.map((priority) => (
                      <option key={priority} value={priority}>
                        {priority}
                      </option>
                    ))}
                  </select>
                </div>
                <button type="submit" className="premium-button premium-button-danger">
                  <Siren size={15} strokeWidth={1.8} />
                  Criar ocorrência
                </button>
              </form>

              <div className="grid grid-cols-2 gap-2 border-t border-white/[0.08] pt-5">
                <form action={closeConversationAction}>
                  <input type="hidden" name="conversationId" value={selectedConversation.id} />
                  <button type="submit" className="premium-button premium-button-primary w-full">
                    Encerrar
                  </button>
                </form>
                <form action={reopenConversationAction}>
                  <input type="hidden" name="conversationId" value={selectedConversation.id} />
                  <button type="submit" className="premium-button premium-button-secondary w-full">
                    <RotateCcw size={15} strokeWidth={1.8} />
                    Reabrir
                  </button>
                </form>
              </div>
            </div>
          ) : (
            <p className="mt-4 rounded-2xl border border-dashed border-white/[0.08] bg-[#111315] p-4 text-sm text-[#A7ADB5]">
              Selecione uma conversa para ver ações.
            </p>
          )}
        </aside>
      </div>
    </section>
  );
}
