import type { ReactNode } from "react";

type Props = { href: string; isPlaceholder?: boolean; children: ReactNode };

/** A real link, or a visibly disabled one while André hasn't provided the target (spec OQ10). */
export function ActionLink({ href, isPlaceholder, children }: Props) {
  const base = "inline-block border-2 border-current px-3 py-2 font-pixel text-sm";
  if (isPlaceholder) {
    return (
      <a aria-disabled="true" className={`${base} cursor-not-allowed opacity-60`}>
        {children}
      </a>
    );
  }
  return (
    <a href={href} className={`${base} hover:bg-ink hover:text-paper`}>
      {children}
    </a>
  );
}
