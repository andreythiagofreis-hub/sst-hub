import { MoreHorizontal, Pause, Play, Send, Users } from "lucide-react";
import { EmptyState } from "@/components/EmptyState";
import { FeedbackMessage } from "@/components/FeedbackMessage";
import { PageHeader } from "@/components/PageHeader";
import { QuestionForm } from "@/components/forms/QuestionForm";
import { createQuestionAction, deleteQuestionAction, duplicateQuestionAction, toggleQuestionAction } from "@/app/perguntas/actions";
import { countQuestionRecipients, getQuestionFormOptions, listQuestions, parseQuestionTarget } from "@/services/questionService";
import { formatDateTime } from "@/lib/format";

export const dynamic = "force-dynamic";
type Props = { searchParams?: Promise<{ created?: string; success?: string; error?: string }> };

const labels: Record<string, string> = { COLLECTIVE: "Coletivo", SEGMENTED: "Segmentado", INDIVIDUAL: "Individual", MANUAL: "Manual", IMMEDIATE: "Enviar agora", SCHEDULED: "Agendado", DAILY: "Diariamente", WEEKLY: "Semanalmente", SPECIFIC_DAYS: "Dias específicos", CUSTOM: "Personalizado", CREATE_PENDING: "Criar pendência", REQUEST_PHOTO: "Solicitar foto", FOLLOW_UP: "Pergunta complementar", INBOX: "Encaminhar para Caixa de Entrada", NOTIFY_SAFETY: "Notificar Técnico de Segurança", NOTIFY_SUPERVISOR: "Notificar supervisor", TRACK: "Abrir acompanhamento" };

function jsonObject(value: unknown) { return value && !Array.isArray(value) && typeof value === "object" ? value as Record<string, unknown> : {}; }
function jsonStrings(value: unknown) { return Array.isArray(value) ? value.filter((item): item is string => typeof item === "string") : []; }
function audienceLabel(mode: string, target: ReturnType<typeof parseQuestionTarget>, count: number) {
  if (mode === "COLLECTIVE") return "Todos os colaboradores";
  if (mode === "INDIVIDUAL") return count === 1 ? "1 colaborador selecionado" : `${count} colaboradores selecionados`;
  const parts = [...target.departments.map((v)=>`Setor: ${v}`), ...target.teams.map((v)=>`Time: ${v}`), ...target.roles.map((v)=>`Cargo: ${v}`), ...target.shifts.map((v)=>`Turno: ${v}`)];
  return parts.slice(0, 2).join(" · ") || "Segmentação configurada";
}

export default async function QuestionsPage({ searchParams }: Props) {
  const params = await searchParams;
  const [questions, options] = await Promise.all([listQuestions(), getQuestionFormOptions()]);
  const cards = await Promise.all(questions.map(async (question) => ({ question, target: parseQuestionTarget(question.target), recipientCount: await countQuestionRecipients(question.targetMode, parseQuestionTarget(question.target)) })));
  const success = params?.created ? "Pergunta cadastrada com sucesso." : params?.success;

  return <section>
    <PageHeader title="Perguntas" description="Gerencie perguntas, mensagens e comunicações de SST enviadas pelo WhatsApp." />
    <FeedbackMessage success={success} error={params?.error} />
    <QuestionForm action={createQuestionAction} options={options} />
    <div className="mt-8">
      {cards.length === 0 ? <EmptyState title="Nenhuma pergunta cadastrada" description="Cadastre a primeira comunicação para preparar os envios."/> : <div className="grid gap-4">
        {cards.map(({ question, target, recipientCount }) => {
          const schedule = jsonObject(question.schedule); const actions = jsonStrings(question.automaticActions);
          return <article key={question.id} className="premium-card p-5 transition duration-200 hover:border-[#C8A34D]/25">
            <div className="flex items-start justify-between gap-4"><div className="min-w-0"><div className="flex flex-wrap items-center gap-2"><h2 className="text-lg font-semibold text-[#F7F6F3]">{question.title}</h2><span className="premium-badge border-[#556B2F]/25 bg-[#556B2F]/15 text-[#7D9555]">{question.responseType}</span><span className="premium-badge border-white/[0.08] bg-[#21252B] text-[#A7ADB5]">{question.status === "DRAFT" ? "Rascunho" : question.active ? "Ativa" : "Pausada"}</span><span className="premium-badge border-[#C8A34D]/20 bg-[#C8A34D]/[0.06] text-[#C8A34D]">WhatsApp</span></div><p className="mt-3 max-w-4xl text-sm leading-6 text-[#A7ADB5]">{question.text}</p></div>
              <details className="relative"><summary className="flex h-10 w-10 cursor-pointer list-none items-center justify-center rounded-full border border-white/[0.08] bg-[#181B1F] text-[#A7ADB5]" aria-label="Ações da pergunta"><MoreHorizontal size={18}/></summary><div className="absolute right-0 z-10 mt-2 w-48 rounded-lg border border-white/[0.08] bg-[#181B1F] p-2 shadow-xl"><form action={duplicateQuestionAction}><input type="hidden" name="id" value={question.id}/><button className="w-full rounded-md px-3 py-2 text-left text-sm text-[#D7D9DC] hover:bg-white/[0.04]">Duplicar</button></form><form action={deleteQuestionAction}><input type="hidden" name="id" value={question.id}/><button className="w-full rounded-md px-3 py-2 text-left text-sm text-[#E06B6B] hover:bg-white/[0.04]">Excluir</button></form></div></details>
            </div>
            <div className="mt-5 grid gap-3 border-t border-white/[0.06] pt-4 text-sm sm:grid-cols-2 lg:grid-cols-4"><div><p className="text-xs uppercase text-[#7E848C]">Destinatários</p><p className="mt-1 text-[#D7D9DC]">{audienceLabel(question.targetMode, target, recipientCount)}</p></div><div><p className="text-xs uppercase text-[#7E848C]">Modalidade</p><p className="mt-1 text-[#D7D9DC]">{labels[question.targetMode] ?? question.targetMode}</p></div><div><p className="text-xs uppercase text-[#7E848C]">Programação</p><p className="mt-1 text-[#D7D9DC]">{labels[String(schedule.mode ?? "MANUAL")] ?? String(schedule.mode ?? "Manual")}{schedule.time ? ` às ${schedule.time}` : ""}</p></div><div><p className="text-xs uppercase text-[#7E848C]">Alcance atual</p><p className="mt-1 flex items-center gap-2 text-[#D7D9DC]"><Users size={15}/>{recipientCount} colaborador(es)</p></div></div>
            <details className="mt-4 rounded-lg border border-white/[0.06] bg-[#111315]/50 px-4 py-3"><summary className="cursor-pointer text-sm font-semibold text-[#A7ADB5]">Ver detalhes</summary><div className="mt-3 grid gap-3 text-sm md:grid-cols-3"><p><span className="text-[#7E848C]">Classificação:</span> {question.classification}</p><p><span className="text-[#7E848C]">Prioridade:</span> {question.priority}</p><p><span className="text-[#7E848C]">Referência:</span> {question.normativeReference ?? "Não informada"}</p><p><span className="text-[#7E848C]">Resposta irregular:</span> {actions.map((v)=>labels[v] ?? v).join(", ") || "Sem ação automática"}</p><p><span className="text-[#7E848C]">Último envio:</span> {formatDateTime(question.lastSentAt)}</p><p><span className="text-[#7E848C]">Próximo envio:</span> {formatDateTime(question.nextSentAt)}</p></div></details>
            <div className="mt-4 flex flex-wrap gap-3"><form action={toggleQuestionAction}><input type="hidden" name="id" value={question.id}/><button className="premium-button premium-button-secondary">{question.active ? <Pause size={15}/> : <Play size={15}/>} {question.active ? "Pausar" : "Ativar"}</button></form><button type="button" disabled={recipientCount === 0} title="O envio individual será conectado ao fluxo operacional na próxima etapa" className="premium-button premium-button-primary disabled:cursor-not-allowed disabled:opacity-40"><Send size={15}/>Enviar agora</button></div>
          </article>;
        })}
      </div>}
    </div>
  </section>;
}
