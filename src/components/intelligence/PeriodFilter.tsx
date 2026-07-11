import { SlidersHorizontal } from "lucide-react";
import type { IntelligencePeriod } from "@/services/intelligence/types";

type PeriodFilterProps = {
  period: IntelligencePeriod;
};

export function PeriodFilter({ period }: PeriodFilterProps) {
  const start = period.start.toISOString().slice(0, 10);
  const end = new Date(period.end.getTime() - 1).toISOString().slice(0, 10);

  return (
    <form className="premium-card flex flex-col gap-4 p-4 lg:flex-row lg:items-end lg:justify-between" action="/inteligencia">
      <div>
        <div className="flex items-center gap-2 text-[#C8A34D]">
          <SlidersHorizontal size={16} strokeWidth={1.8} />
          <p className="text-xs font-bold uppercase tracking-[0.16em]">Período de análise</p>
        </div>
        <p className="mt-2 text-sm text-[#A7ADB5]">{period.label}</p>
      </div>

      <div className="grid gap-3 sm:grid-cols-4 lg:w-[720px]">
        <label className="text-sm font-medium text-[#D7D9DC]">
          Visão
          <select className="premium-input mt-2 w-full" name="preset" defaultValue={period.preset}>
            <option value="today">Hoje</option>
            <option value="7d">7 dias</option>
            <option value="30d">30 dias</option>
            <option value="month">Mês atual</option>
            <option value="custom">Personalizado</option>
          </select>
        </label>
        <label className="text-sm font-medium text-[#D7D9DC]">
          Início
          <input className="premium-input mt-2 w-full" type="date" name="start" defaultValue={start} />
        </label>
        <label className="text-sm font-medium text-[#D7D9DC]">
          Fim
          <input className="premium-input mt-2 w-full" type="date" name="end" defaultValue={end} />
        </label>
        <button className="premium-button premium-button-primary h-12 self-end" type="submit">
          Aplicar
        </button>
      </div>
    </form>
  );
}
