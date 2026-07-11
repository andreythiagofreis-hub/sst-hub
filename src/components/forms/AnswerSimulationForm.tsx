type AnswerSimulationFormProps = {
  deliveryId: string;
  action: (formData: FormData) => Promise<void>;
};

export function AnswerSimulationForm({ deliveryId, action }: AnswerSimulationFormProps) {
  return (
    <form action={action} className="flex flex-col gap-3 rounded-xl border border-white/[0.08] bg-[#111315] p-3 md:flex-row md:items-center">
      <input type="hidden" name="deliveryId" value={deliveryId} />
      <input
        name="value"
        required
        className="premium-input min-w-0 flex-1"
        placeholder="Ex.: Estou sem luvas"
      />
      <button
        type="submit"
        className="premium-button premium-button-primary"
      >
        Simular resposta
      </button>
    </form>
  );
}
