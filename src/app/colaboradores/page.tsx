import { EmptyState } from "@/components/EmptyState";
import { FeedbackMessage } from "@/components/FeedbackMessage";
import { PageHeader } from "@/components/PageHeader";
import { EmployeeForm } from "@/components/forms/EmployeeForm";
import { createEmployeeAction } from "@/app/colaboradores/actions";
import { listEmployees } from "@/services/employeeService";

export const dynamic = "force-dynamic";

type EmployeesPageProps = {
  searchParams?: Promise<{
    created?: string;
    error?: string;
  }>;
};

export default async function EmployeesPage({ searchParams }: EmployeesPageProps) {
  const params = await searchParams;
  const employees = await listEmployees();
  const success = params?.created ? "Colaborador cadastrado com sucesso." : undefined;

  return (
    <section>
      <PageHeader
        title="Colaboradores"
        description="Cadastre quem receberá perguntas pelo WhatsApp e acompanhe quem está ativo na operação."
      />

      <FeedbackMessage success={success} error={params?.error} />

      <EmployeeForm action={createEmployeeAction} />

      <div className="mt-8">
      {employees.length === 0 ? (
        <EmptyState title="Nenhum colaborador cadastrado" description="Cadastre o primeiro colaborador para iniciar a rotina diária de SST." />
      ) : (
        <div className="premium-card overflow-hidden">
          <table className="premium-table">
            <thead>
              <tr>
                <th>Nome</th>
                <th>Telefone</th>
                <th>Função</th>
                <th>Setor</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {employees.map((employee) => (
                <tr key={employee.id}>
                  <td className="font-semibold text-[#F7F6F3]">{employee.name}</td>
                  <td>{employee.phone}</td>
                  <td>{employee.role ?? "-"}</td>
                  <td>{employee.department ?? "-"}</td>
                  <td>
                    <span className={`premium-badge ${employee.active ? "border-[#4FA06A]/25 bg-[#4FA06A]/10 text-[#4FA06A]" : "border-white/[0.08] bg-[#21252B] text-[#7E848C]"}`}>
                      {employee.active ? "Ativo" : "Inativo"}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      </div>
    </section>
  );
}
