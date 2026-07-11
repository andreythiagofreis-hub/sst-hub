import Link from "next/link";
import { AlertTriangle } from "lucide-react";

export default function NotFound() {
  return (
    <section className="flex min-h-[60vh] items-center justify-center">
      <div className="premium-card max-w-lg p-8 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-[#E0B648]/25 bg-[#E0B648]/10 text-[#E0B648]">
          <AlertTriangle size={22} strokeWidth={1.8} />
        </div>
        <h1 className="mt-5 text-2xl font-bold text-[#F7F6F3]">Página não encontrada</h1>
        <p className="mt-3 text-sm leading-6 text-[#A7ADB5]">
          O endereço acessado não existe no SST Hub ou ainda não está disponível neste MVP.
        </p>
        <Link href="/" className="premium-button premium-button-primary mt-6">
          Voltar para Hoje
        </Link>
      </div>
    </section>
  );
}
