import { buildOperationalCsv } from "@/services/reportService";

export async function GET() {
  const csv = await buildOperationalCsv();

  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="sst-hub-relatorio-operacional.csv"',
    },
  });
}

