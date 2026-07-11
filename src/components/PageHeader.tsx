type PageHeaderProps = {
  title: string;
  description: string;
};

export function PageHeader({ title, description }: PageHeaderProps) {
  return (
    <div className="mb-8 flex flex-col gap-3">
      <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#C8A34D]">SST Hub</p>
      <div className="max-w-4xl">
        <h1 className="text-4xl font-bold leading-tight text-[#F7F6F3] md:text-5xl">{title}</h1>
        <p className="mt-3 max-w-3xl text-base leading-7 text-[#A7ADB5]">{description}</p>
      </div>
    </div>
  );
}
