type FeedbackMessageProps = {
  success?: string;
  error?: string;
};

export function FeedbackMessage({ success, error }: FeedbackMessageProps) {
  if (!success && !error) return null;

  const className = error
    ? "border-[#C24646]/25 bg-[#C24646]/10 text-[#F7F6F3]"
    : "border-[#4FA06A]/25 bg-[#4FA06A]/10 text-[#F7F6F3]";

  return (
    <div className={`mb-5 rounded-xl border px-4 py-3 text-sm font-medium shadow-[0_10px_30px_rgba(0,0,0,0.16)] ${className}`}>
      {error ?? success}
    </div>
  );
}
