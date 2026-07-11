import Link from "next/link";
import { FeedbackMessage } from "@/components/FeedbackMessage";
import { completeOnboardingAction } from "@/app/onboarding/actions";
import { getOnboardingState } from "@/services/onboardingService";

export const dynamic = "force-dynamic";

const segments = ["Construção Civil", "Indústria", "Logística", "Manutenção", "Serviços em Campo", "Consultoria SST"];
const modules = ["Perguntas diárias", "Pendências", "Relatórios", "DDS", "EPIs", "Incidentes"];

type OnboardingPageProps = {
  searchParams?: Promise<{
    error?: string;
  }>;
};

export default async function OnboardingPage({ searchParams }: OnboardingPageProps) {
  const params = await searchParams;
  const { company } = await getOnboardingState();

  return (
    <section className="mx-auto max-w-5xl">
      <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#C8A34D]">Primeiro acesso</p>
          <h1 className="mt-3 text-4xl font-bold text-[#F7F6F3]">Bem-vindo ao SST Hub</h1>
          <p className="mt-3 max-w-2xl text-base leading-7 text-[#A7ADB5]">
            Configure a operação inicial da empresa e saia com o dashboard pronto para acompanhar respostas,
            pendências e ações do técnico.
          </p>
        </div>

        <Link
          href="/dashboard"
          className="premium-button premium-button-secondary"
        >
          Pular por enquanto
        </Link>
      </div>

      <FeedbackMessage error={params?.error} />

      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <form action={completeOnboardingAction} className="premium-card p-6">
          <div className="grid gap-6">
            <fieldset>
              <legend className="text-lg font-semibold text-[#F7F6F3]">1. Empresa</legend>
              <div className="mt-4 grid gap-4 md:grid-cols-2">
                <label className="block">
                  <span className="premium-label">Nome da empresa</span>
                  <input
                    name="companyName"
                    required
                    defaultValue={company?.name ?? ""}
                    className="premium-input"
                    placeholder="Ex.: Construtora Horizonte Seguro"
                  />
                </label>

                <label className="block">
                  <span className="premium-label">Telefone principal</span>
                  <input
                    name="companyPhone"
                    defaultValue={company?.phone ?? ""}
                    className="premium-input"
                    placeholder="Ex.: +55 11 4002-8922"
                  />
                </label>
              </div>
            </fieldset>

            <fieldset>
              <legend className="text-lg font-semibold text-[#F7F6F3]">2. Gestor responsável</legend>
              <div className="mt-4 grid gap-4 md:grid-cols-2">
                <label className="block">
                  <span className="premium-label">Nome</span>
                  <input
                    name="managerName"
                    required
                    defaultValue={company?.contactName ?? ""}
                    className="premium-input"
                    placeholder="Ex.: Marina Lopes"
                  />
                </label>

                <label className="block">
                  <span className="premium-label">E-mail</span>
                  <input
                    name="managerEmail"
                    type="email"
                    required
                    className="premium-input"
                    placeholder="gestor@empresa.com.br"
                  />
                </label>
              </div>
            </fieldset>

            <fieldset>
              <legend className="text-lg font-semibold text-[#F7F6F3]">3. Operação</legend>
              <div className="mt-4 grid gap-4 md:grid-cols-2">
                <label className="block">
                  <span className="premium-label">Colaboradores esperados</span>
                  <input
                    name="expectedEmployees"
                    type="number"
                    min={1}
                    required
                    defaultValue={company?.expectedEmployees ?? 50}
                    className="premium-input"
                  />
                </label>

                <label className="block">
                  <span className="premium-label">Segmento</span>
                  <select
                    name="segment"
                    required
                    defaultValue={company?.segment ?? "Construção Civil"}
                    className="premium-input"
                  >
                    {segments.map((segment) => (
                      <option key={segment} value={segment}>
                        {segment}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
            </fieldset>

            <fieldset>
              <legend className="text-lg font-semibold text-[#F7F6F3]">4. Módulos prioritários</legend>
              <div className="mt-4 grid gap-3 md:grid-cols-3">
                {modules.map((module) => (
                  <label key={module} className="flex items-center gap-2 rounded-xl border border-white/[0.08] bg-[#111315] px-3 py-2 text-sm text-[#A7ADB5]">
                    <input
                      name="desiredModules"
                      type="checkbox"
                      value={module}
                      defaultChecked={company?.desiredModules.includes(module) ?? ["Perguntas diárias", "Pendências", "Relatórios"].includes(module)}
                      className="h-4 w-4 accent-[#556B2F]"
                    />
                    {module}
                  </label>
                ))}
              </div>
            </fieldset>

            <fieldset>
              <legend className="text-lg font-semibold text-[#F7F6F3]">5. Colaboradores</legend>
              <div className="mt-4 grid gap-3 md:grid-cols-2">
                <label className="flex items-center gap-2 rounded-xl border border-white/[0.08] bg-[#111315] px-3 py-2 text-sm text-[#A7ADB5]">
                  <input name="importMode" type="radio" value="MANUAL" defaultChecked className="h-4 w-4 accent-[#556B2F]" />
                  Cadastrar manualmente
                </label>
                <label className="flex items-center gap-2 rounded-xl border border-white/[0.08] bg-[#111315] px-3 py-2 text-sm text-[#A7ADB5]">
                  <input name="importMode" type="radio" value="SPREADSHEET" className="h-4 w-4 accent-[#556B2F]" />
                  Preparar importação por planilha
                </label>
              </div>
            </fieldset>

            <fieldset>
              <legend className="text-lg font-semibold text-[#F7F6F3]">6. Primeira pergunta</legend>
              <div className="mt-4 grid gap-4">
                <label className="block">
                  <span className="premium-label">Título</span>
                  <input
                    name="firstQuestionTitle"
                    required
                    defaultValue="Uso de EPI"
                    className="premium-input"
                  />
                </label>
                <label className="block">
                  <span className="premium-label">Pergunta</span>
                  <textarea
                    name="firstQuestionText"
                    required
                    rows={3}
                    defaultValue="Você está usando todos os EPIs necessários para sua atividade hoje?"
                    className="premium-input"
                  />
                </label>
              </div>
            </fieldset>
          </div>

          <button
            type="submit"
            className="premium-button premium-button-primary mt-6"
          >
            Concluir configuração
          </button>
        </form>

        <aside className="premium-card p-5">
          <h2 className="text-lg font-semibold text-[#F7F6F3]">Em menos de 5 minutos</h2>
          <div className="mt-5 space-y-4 text-sm leading-6 text-[#A7ADB5]">
            <p>1. Identifique a empresa e o responsável.</p>
            <p>2. Defina o tamanho e segmento da operação.</p>
            <p>3. Escolha os módulos mais importantes.</p>
            <p>4. Crie a primeira pergunta diária.</p>
            <p>5. Abra o dashboard e acompanhe a rotina.</p>
          </div>
        </aside>
      </div>
    </section>
  );
}
