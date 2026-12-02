import Link from "next/link";
import { ArrowRight } from "lucide-react";

/* Enlace al final de una sección del inicio hacia su página completa. */
export default function SectionMore({
  href,
  children,
}: {
  href: string;
  children: string;
}) {
  return (
    <div className="section-more" data-reveal>
      <Link href={href} className="section-more-link">
        {children}
        <ArrowRight size={16} strokeWidth={2} aria-hidden="true" />
      </Link>
    </div>
  );
}
