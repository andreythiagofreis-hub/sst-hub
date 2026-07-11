import type { IntelligenceSeverity } from "@/services/intelligence/types";

export function getSeverityClass(severity: IntelligenceSeverity) {
  const classes = {
    INFO: "border-[#5B8DEF]/25 bg-[#5B8DEF]/10 text-[#9EC0FF]",
    ATTENTION: "border-[#E0B648]/25 bg-[#E0B648]/10 text-[#F2D47B]",
    HIGH: "border-[#C24646]/25 bg-[#C24646]/10 text-[#F09B9B]",
    CRITICAL: "border-[#C24646]/35 bg-[#C24646]/15 text-[#F09B9B]",
  };

  return classes[severity];
}

export function getSeverityLabel(severity: IntelligenceSeverity) {
  const labels = {
    INFO: "Informativo",
    ATTENTION: "Atenção",
    HIGH: "Alto",
    CRITICAL: "Crítico",
  };

  return labels[severity];
}
