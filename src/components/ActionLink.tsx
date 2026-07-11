import Link from "next/link";

type ActionLinkProps = {
  href: string;
  title: string;
  description: string;
};

export function ActionLink({ href, title, description }: ActionLinkProps) {
  return (
    <Link href={href} className="premium-card block p-5 transition duration-200 hover:-translate-y-0.5 hover:border-[#C8A34D]/25">
      <p className="font-semibold text-[#F7F6F3]">{title}</p>
      <p className="mt-2 text-sm leading-6 text-[#A7ADB5]">{description}</p>
    </Link>
  );
}
