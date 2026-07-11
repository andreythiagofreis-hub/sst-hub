import { Database, Info } from "lucide-react";
import type { DataSufficiency } from "@/services/intelligence/types";

type DataSufficiencyNoticeProps = {
  data: DataSufficiency;
};

export function DataSufficiencyNotice({ data }: DataSufficiencyNoticeProps) {
  const Icon = data.hasEnoughData ? Database : Info;
  const tone = data.hasEnoughData ? "border-[#556B2F]/30 bg-[#556B2F]/10 text-[#BFD38E]" : "border-[#E0B648]/25 bg-[#E0B648]/10 text-[#F2D47B]";

  return (
    <div className={`flex flex-col gap-3 rounded-2xl border p-4 sm:flex-row sm:items-center sm:justify-between ${tone}`}>
      <div className="flex items-center gap-3">
        <Icon size={18} strokeWidth={1.8} />
        <p className="text-sm font-semibold">{data.message}</p>
      </div>
      <p className="text-sm">
        {data.actualRecords}/{data.minimumRecords} registros mínimos
      </p>
    </div>
  );
}
