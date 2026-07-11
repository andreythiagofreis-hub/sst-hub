type HealthPanelProps = {
  label: string;
  description: string;
  tone: string;
  responseRate: number;
};

const toneClasses: Record<string, string> = {
  healthy: "border-[#4FA06A]/25",
  warning: "border-[#E0B648]/25",
  critical: "border-[#C24646]/25",
};

export function HealthPanel({ label, description, tone, responseRate }: HealthPanelProps) {
  return (
    <section className={`premium-card overflow-hidden p-6 ${toneClasses[tone] ?? toneClasses.warning}`}>
      <div className="absolute pointer-events-none" />
      <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#C8A34D]">Saúde da operação</p>
      <div className="mt-5 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <div>
          <h2 className="text-3xl font-bold text-[#F7F6F3]">{label}</h2>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-[#A7ADB5]">{description}</p>
        </div>
        <div className="md:text-right">
          <p className="text-6xl font-bold tracking-tight text-[#F7F6F3]">{responseRate}%</p>
          <p className="mt-2 text-sm font-medium text-[#7E848C]">responderam hoje</p>
        </div>
      </div>
    </section>
  );
}
