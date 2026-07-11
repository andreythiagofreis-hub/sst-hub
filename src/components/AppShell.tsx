"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Activity,
  Bell,
  Brain,
  Building2,
  CheckCircle2,
  ClipboardList,
  FileBarChart,
  Gauge,
  Inbox,
  Mail,
  Search,
  Send,
  Settings2,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";

const navGroups = [
  {
    label: "Operação",
    items: [
      { href: "/", label: "Hoje", icon: Activity },
      { href: "/inbox", label: "Central Operacional", icon: Inbox },
      { href: "/dashboard", label: "Dashboard", icon: Gauge },
      { href: "/inteligencia", label: "Inteligência", icon: Brain },
      { href: "/pendencias", label: "Pendências", icon: CheckCircle2 },
    ],
  },
  {
    label: "Gestão",
    items: [
      { href: "/respostas", label: "Caixa de Entrada", icon: Mail },
      { href: "/envios", label: "Envios", icon: Send },
      { href: "/relatorios", label: "Relatórios", icon: FileBarChart },
    ],
  },
  {
    label: "Configuração",
    items: [
      { href: "/colaboradores", label: "Colaboradores", icon: Users },
      { href: "/perguntas", label: "Perguntas", icon: ClipboardList },
      { href: "/onboarding", label: "Onboarding", icon: Settings2 },
    ],
  },
];

function isActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname.startsWith(href);
}

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="min-h-screen bg-[#111315] text-[#F7F6F3]">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[292px] flex-col border-r border-white/[0.08] bg-[#0F1114] px-4 py-5 lg:flex">
        <Link href="/" className="group flex items-center gap-3 rounded-2xl px-3 py-2 transition hover:bg-[#181B1F]">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#C8A34D]/30 bg-[#181B1F] text-[#C8A34D]">
            <ShieldCheck size={20} strokeWidth={1.8} />
          </div>
          <div>
            <p className="text-[15px] font-bold text-[#F7F6F3]">SST Hub</p>
            <p className="text-xs font-medium text-[#7E848C]">Industrial safety cloud</p>
          </div>
        </Link>

        <nav className="mt-8 flex-1 space-y-7 overflow-y-auto pr-1">
          {navGroups.map((group) => (
            <div key={group.label}>
              <p className="px-3 text-[11px] font-bold uppercase tracking-[0.16em] text-[#556B2F]">{group.label}</p>
              <div className="mt-2 space-y-1">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const active = isActive(pathname, item.href);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={`group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition duration-200 ${
                        active ? "bg-[#181B1F] text-[#F7F6F3]" : "text-[#A7ADB5] hover:bg-[#181B1F] hover:text-[#F7F6F3]"
                      }`}
                    >
                      {active ? <span className="absolute left-0 h-5 w-0.5 rounded-full bg-[#C8A34D]" /> : null}
                      <Icon size={17} strokeWidth={1.8} className={active ? "text-[#C8A34D]" : "text-[#7E848C] group-hover:text-[#C8A34D]"} />
                      <span>{item.label}</span>
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        <div className="mt-5">
          <div className="rounded-2xl border border-white/[0.08] bg-[#181B1F] p-4">
            <div className="flex items-center gap-2 text-[#C8A34D]">
              <Sparkles size={16} strokeWidth={1.8} />
              <p className="text-xs font-bold uppercase">Plano Growth</p>
            </div>
            <p className="mt-2 text-sm font-semibold text-[#F7F6F3]">Construtora Horizonte</p>
            <p className="mt-1 text-xs leading-5 text-[#7E848C]">Operação monitorada via WhatsApp.</p>
          </div>
          <div className="mt-3 flex items-center gap-3 rounded-2xl px-3 py-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#21252B] text-sm font-bold text-[#F7F6F3]">AL</div>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-[#F7F6F3]">Andrey</p>
              <p className="text-xs text-[#7E848C]">Administrador</p>
            </div>
          </div>
        </div>
      </aside>

      <div className="lg:pl-[292px]">
        <header className="sticky top-0 z-20 border-b border-white/[0.08] bg-[#111315]/88 px-4 py-4 backdrop-blur-xl sm:px-6 lg:px-8">
          <div className="mx-auto flex max-w-[1440px] items-center gap-4">
            <Link href="/" className="flex items-center gap-2 lg:hidden">
              <ShieldCheck size={22} className="text-[#C8A34D]" />
              <span className="font-bold">SST Hub</span>
            </Link>

            <div className="hidden min-h-11 flex-1 items-center gap-3 rounded-full border border-white/[0.08] bg-[#181B1F] px-4 text-[#7E848C] md:flex">
              <Search size={17} strokeWidth={1.8} />
              <span className="text-sm">Buscar colaborador, pendência ou evidência</span>
            </div>

            <div className="ml-auto flex items-center gap-2">
              <button className="premium-button premium-button-secondary hidden sm:inline-flex" type="button">
                <span>Hoje</span>
              </button>
              <button className="flex h-11 w-11 items-center justify-center rounded-full border border-white/[0.08] bg-[#181B1F] text-[#A7ADB5] transition hover:bg-[#21252B] hover:text-[#F7F6F3]" type="button">
                <Bell size={17} strokeWidth={1.8} />
              </button>
              <div className="hidden items-center gap-3 rounded-full border border-white/[0.08] bg-[#181B1F] py-1.5 pl-2 pr-4 sm:flex">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#556B2F]">
                  <Building2 size={16} strokeWidth={1.8} />
                </div>
                <div>
                  <p className="text-xs font-semibold text-[#F7F6F3]">Horizonte Seguro</p>
                  <p className="text-[11px] text-[#7E848C]">Empresa ativa</p>
                </div>
              </div>
            </div>
          </div>
        </header>

        <main className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 lg:px-8">{children}</main>

        <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-white/[0.08] bg-[#0F1114]/95 px-3 py-2 backdrop-blur-xl lg:hidden">
          <div className="grid grid-cols-5 gap-1">
            {navGroups.flatMap((group) => group.items).slice(0, 5).map((item) => {
              const Icon = item.icon;
              const active = isActive(pathname, item.href);
              return (
                <Link key={item.href} href={item.href} className={`flex flex-col items-center gap-1 rounded-xl px-2 py-2 text-[11px] ${active ? "text-[#C8A34D]" : "text-[#7E848C]"}`}>
                  <Icon size={17} strokeWidth={1.8} />
                  <span className="max-w-full truncate">{item.label}</span>
                </Link>
              );
            })}
          </div>
        </nav>
      </div>
    </div>
  );
}
