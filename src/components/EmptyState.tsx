type EmptyStateProps = {
  title: string;
  description: string;
};

export function EmptyState({ title, description }: EmptyStateProps) {
  return (
    <div className="rounded-2xl border border-dashed border-white/[0.12] bg-[#181B1F]/60 p-8 text-center">
      <h2 className="text-lg font-semibold text-[#F7F6F3]">{title}</h2>
      <p className="mt-2 text-sm leading-6 text-[#7E848C]">{description}</p>
    </div>
  );
}
