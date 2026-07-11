"use client";

import { useMemo, useState } from "react";
import { Check, Sparkles } from "lucide-react";
import { qualifyQuestion } from "@/services/questionQualificationService";

type Options = { employees: Array<{ id: string; name: string; phone: string; registrationNumber: string | null; department: string | null }>; units: string[]; departments: string[]; teams: string[]; roles: string[]; shifts: string[] };
type Props = { action: (formData: FormData) => Promise<void>; options: Options };

const classifications = [["ROUTINE","Pergunta de rotina"],["ALERT","Alerta"],["GUIDANCE","Orientação"],["READ_CONFIRMATION","Confirmação de leitura"],["EVIDENCE_REQUEST","Solicitação de evidência"],["SURVEY","Pesquisa"],["ANNOUNCEMENT","Comunicado"],["DDS","DDS"],["INSPECTION","Inspeção"],["TRAINING","Treinamento"],["OTHER","Outro"]];
const responseTypes = [["YES_NO","Sim ou não"],["TEXT","Texto livre"],["MULTIPLE_CHOICE","Múltipla escolha"],["CONFIRMATION","Confirmação"],["RATING","Escala de avaliação"],["EVIDENCE","Foto ou evidência"],["SYSTEM_OPTIONS","Opções geradas pelo sistema"]];

function MultiSelect({ name, label, options }: { name: string; label: string; options: string[] }) {
  return <label><span className="premium-label">{label}</span><select name={name} multiple className="premium-input min-h-28">{options.map((item) => <option key={item}>{item}</option>)}</select></label>;
}

export function QuestionForm({ action, options }: Props) {
  const [title, setTitle] = useState(""); const [text, setText] = useState("");
  const [targetMode, setTargetMode] = useState("COLLECTIVE"); const [responseType, setResponseType] = useState("YES_NO");
  const [scheduleMode, setScheduleMode] = useState("MANUAL"); const [showSuggestions, setShowSuggestions] = useState(false);
  const suggestion = useMemo(() => qualifyQuestion(title, text), [title, text]);

  return <form action={action} className="premium-card p-6">
    <div className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="text-lg font-semibold text-[#F7F6F3]">Nova pergunta</h2><p className="mt-1 text-sm text-[#7E848C]">Configure conteúdo, público, envio e tratamento.</p></div><button type="button" onClick={() => setShowSuggestions(true)} disabled={title.length < 3 || text.length < 10} className="premium-button premium-button-secondary"><Sparkles size={16}/>Gerar sugestões</button></div>
    <div className="mt-6 grid gap-4 md:grid-cols-2">
      <label><span className="premium-label">Título</span><input name="title" required minLength={3} value={title} onChange={(e)=>setTitle(e.target.value)} className="premium-input" placeholder="Ex.: Uso correto de EPI"/></label>
      <label><span className="premium-label">Tipo atual</span><select name="type" className="premium-input"><option value="YES_NO">Sim ou não</option><option value="TEXT">Texto livre</option><option value="NUMBER">Número</option></select></label>
      <label className="md:col-span-2"><span className="premium-label">Pergunta</span><textarea name="text" required minLength={10} rows={3} value={text} onChange={(e)=>setText(e.target.value)} className="premium-input" placeholder="Digite a comunicação que será enviada pelo WhatsApp."/></label>
      <label><span className="premium-label">Classificação</span><select name="classification" className="premium-input">{classifications.map(([v,l])=><option key={v} value={v}>{l}</option>)}</select></label>
      <label><span className="premium-label">Tipo de resposta</span><select name="responseType" value={responseType} onChange={(e)=>setResponseType(e.target.value)} className="premium-input">{responseTypes.map(([v,l])=><option key={v} value={v}>{l}</option>)}</select></label>
      {responseType === "MULTIPLE_CHOICE" ? <label className="md:col-span-2"><span className="premium-label">Alternativas (uma por linha)</span><textarea name="alternatives" rows={4} className="premium-input"/></label> : <input type="hidden" name="alternatives" value=""/>}
      {responseType === "EVIDENCE" ? <label className="flex items-center gap-3 text-sm text-[#D7D9DC]"><input type="checkbox" name="requiresEvidence"/>Evidência obrigatória</label> : null}
      <label><span className="premium-label">Modalidade de envio</span><select name="targetMode" value={targetMode} onChange={(e)=>setTargetMode(e.target.value)} className="premium-input"><option value="COLLECTIVE">Coletivo</option><option value="SEGMENTED">Segmentado</option><option value="INDIVIDUAL">Individual</option></select></label>
      <label><span className="premium-label">Canal</span><select name="channel" disabled className="premium-input"><option>WhatsApp</option></select></label>
      {targetMode === "SEGMENTED" ? <div className="grid gap-4 md:col-span-2 md:grid-cols-3"><MultiSelect name="units" label="Unidades" options={options.units}/><MultiSelect name="departments" label="Setores" options={options.departments}/><MultiSelect name="teams" label="Times" options={options.teams}/><MultiSelect name="roles" label="Cargos" options={options.roles}/><MultiSelect name="shifts" label="Turnos" options={options.shifts}/></div> : null}
      {targetMode === "INDIVIDUAL" ? <label className="md:col-span-2"><span className="premium-label">Colaboradores</span><select name="employeeIds" multiple required className="premium-input min-h-36">{options.employees.map((item)=><option key={item.id} value={item.id}>{item.name} · {item.registrationNumber ?? item.phone} · {item.department ?? "Sem setor"}</option>)}</select></label> : null}
      <label><span className="premium-label">Programação</span><select name="scheduleMode" value={scheduleMode} onChange={(e)=>setScheduleMode(e.target.value)} className="premium-input"><option value="MANUAL">Envio manual</option><option value="IMMEDIATE">Enviar agora</option><option value="SCHEDULED">Data e horário</option><option value="DAILY">Diariamente</option><option value="WEEKLY">Semanalmente</option><option value="SPECIFIC_DAYS">Dias específicos</option><option value="CUSTOM">Personalizado</option></select></label>
      {scheduleMode !== "MANUAL" && scheduleMode !== "IMMEDIATE" ? <><label><span className="premium-label">Data</span><input type="date" name="scheduleDate" className="premium-input"/></label><label><span className="premium-label">Horário</span><input type="time" name="scheduleTime" className="premium-input"/></label></> : null}
      <label><span className="premium-label">Prazo de resposta</span><select name="deadlineType" className="premium-input"><option value="NONE">Sem prazo</option><option value="MINUTES">Minutos</option><option value="HOURS">Horas</option><option value="DATETIME">Data e horário</option></select></label>
      <label><span className="premium-label">Valor do prazo</span><input name="deadlineValue" className="premium-input" placeholder="Ex.: 8"/></label>
      <label><span className="premium-label">Prioridade</span><select name="priority" className="premium-input"><option value="LOW">Baixa</option><option value="MEDIUM">Média</option><option value="HIGH">Alta</option><option value="CRITICAL">Crítica</option></select></label>
      <label><span className="premium-label">Referência normativa</span><input name="normativeReference" className="premium-input" placeholder="Ex.: NR-6"/></label>
      <fieldset className="md:col-span-2"><legend className="premium-label">Ações automáticas</legend><div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">{[["CREATE_PENDING","Criar pendência"],["REQUEST_PHOTO","Solicitar foto"],["FOLLOW_UP","Pergunta complementar"],["INBOX","Encaminhar para Caixa de Entrada"],["NOTIFY_SAFETY","Notificar Técnico de Segurança"],["NOTIFY_SUPERVISOR","Notificar supervisor"],["TRACK","Abrir acompanhamento"]].map(([v,l])=><label key={v} className="flex items-center gap-2 text-sm text-[#D7D9DC]"><input type="checkbox" name="automaticActions" value={v}/>{l}</label>)}</div></fieldset>
    </div>
    {showSuggestions ? <div className="mt-6 rounded-lg border border-[#C8A34D]/20 bg-[#C8A34D]/[0.06] p-5"><div className="flex items-center gap-2 font-semibold text-[#F7F6F3]"><Sparkles size={16} className="text-[#C8A34D]"/>Sugestões do sistema</div><div className="mt-4 flex flex-wrap gap-2">{[`Categoria: ${suggestion.category}`,`Tipo: ${suggestion.responseType}`,`Público: ${suggestion.audience}`,`Prioridade: ${suggestion.priority}`,`Frequência: ${suggestion.frequency}`,`Prazo: ${suggestion.deadline}`,`Ação: ${suggestion.action}`,suggestion.normativeReference ? `Referência: ${suggestion.normativeReference}` : "Sem referência normativa"].map(item=><span key={item} className="premium-badge border-[#C8A34D]/20 bg-[#181B1F] text-[#D7D9DC]">{item}</span>)}</div><p className="mt-3 text-xs text-[#7E848C]">Sugestões locais. Revise os campos antes de salvar; nenhuma sugestão é aplicada automaticamente.</p></div> : null}
    <div className="mt-6 flex flex-wrap gap-3"><button name="status" value="ACTIVE" className="premium-button premium-button-primary"><Check size={16}/>Cadastrar pergunta</button><button name="status" value="DRAFT" className="premium-button premium-button-secondary">Salvar rascunho</button></div>
  </form>;
}
