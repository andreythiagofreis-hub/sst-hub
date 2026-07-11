type EmployeeFormProps = {
  action: (formData: FormData) => Promise<void>;
};

export function EmployeeForm({ action }: EmployeeFormProps) {
  return (
    <form action={action} className="premium-card p-6">
      <h2 className="text-lg font-semibold text-[#F7F6F3]">Novo colaborador</h2>

      <div className="mt-5 grid gap-4 md:grid-cols-2">
        <label className="block">
          <span className="premium-label">Nome</span>
          <input
            name="name"
            required
            minLength={2}
            className="premium-input"
            placeholder="Ex.: Carlos Almeida"
          />
        </label>

        <label className="block">
          <span className="premium-label">Telefone com DDD</span>
          <input
            name="phone"
            required
            className="premium-input"
            placeholder="Ex.: +55 11 98888-1001"
          />
        </label>

        <label className="block">
          <span className="premium-label">Documento</span>
          <input
            name="document"
            className="premium-input"
            placeholder="CPF ou matrícula"
          />
        </label>

        <label className="block">
          <span className="premium-label">Função</span>
          <input
            name="role"
            className="premium-input"
            placeholder="Ex.: Eletricista"
          />
        </label>

        <label className="block">
          <span className="premium-label">Setor</span>
          <input
            name="department"
            className="premium-input"
            placeholder="Ex.: Manutenção"
          />
        </label>

        <label className="flex min-h-11 items-center gap-3 self-end rounded-xl border border-white/[0.08] bg-[#111315] px-4 py-2 text-sm text-[#A7ADB5]">
          <input name="active" type="checkbox" defaultChecked className="h-4 w-4 accent-[#556B2F]" />
          Ativo
        </label>
      </div>

      <button
        type="submit"
        className="premium-button premium-button-primary mt-6"
      >
        Cadastrar colaborador
      </button>
    </form>
  );
}
