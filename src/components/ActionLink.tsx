import type { ReactNode } from "react";

type Props = { href: string; children: ReactNode; /** The one that leads, on red-orange. */ isLead?: boolean; /** The file's name once downloaded, for a link to a file. */ download?: string };

/** A link that acts: a button's look, outlined, or on red-orange when it leads. */
export function ActionLink({ href, children, isLead = false, download }: Props) {
  const look = isLead ? "border-red-orange bg-red-orange text-ink shadow-[0_4px_0_var(--color-red-orange-deep)]" : "border-current hover:text-lime";
  return (
    <a href={href} download={download} className={`inline-block border-2 px-3 py-2 font-pixel text-sm ${look}`}>
      {children}
    </a>
  );
}
