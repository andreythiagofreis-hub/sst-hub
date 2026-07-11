import type { ReactNode } from "react";

type StatCardProps = {
  label: string;
  value: string | number;
  hint?: string;
  icon?: ReactNode;
};

export function StatCard({ label, value, hint, icon }: StatCardProps) {
  return (
    <div className="premium-card group p-5 transition duration-200 hover:-translate-y-0.5 hover:border-[#C8A34D]/25 hover:bg-[#1B1F24]">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-[#A7ADB5]">{label}</p>
          <p className="mt-4 text-4xl font-bold tracking-tight text-[#F7F6F3]">{value}</p>
        </div>
        {icon ? <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/[0.08] bg-[#111315] text-[#C8A34D]">{icon}</div> : null}
      </div>
      {hint ? <p className="mt-4 text-sm leading-6 text-[#7E848C]">{hint}</p> : null}
    </div>
  );
}
