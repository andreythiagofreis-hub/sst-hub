import { FileText } from "lucide-react";

type ExecutiveSummaryProps = {
  summary: string;
  generatedAt: Date;
};

export function ExecutiveSummary({ summary, generatedAt }: ExecutiveSummaryProps) {
  return (
    <section className="premium-card p-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#C8A34D]/25 bg-[#C8A34D]/10 text-[#C8A34D]">
            <FileText size={18} strokeWidth={1.8} />
          </div>
          <div>
            <h2 className="text-lg font-semibold text-[#F7F6F3]">Resumo executivo</h2>
            <p className="text-sm text-[#7E848C]">Gerado em {generatedAt.toLocaleString("pt-BR")}</p>
          </div>
        </div>
        <span className="premium-badge premium-badge-neutral w-fit">Sem IA</span>
      </div>
      <p className="mt-5 text-base leading-8 text-[#D7D9DC]">{summary}</p>
    </section>
  );
}
