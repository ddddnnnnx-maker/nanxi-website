"use client";

import { usePathname, useRouter } from "next/navigation";
import { useLang } from "@/lib/i18n";

/* Transparent top menu, centred in the top row. mix-blend-difference so the
   labels invert with each page's background. Jumps to a page section on the
   homepage; from other routes (e.g. project detail) it navigates home first. */
export default function TopNav() {
  const { t } = useLang();
  const router = useRouter();
  const pathname = usePathname();
  const LINKS = [
    { href: "/", label: t.nav.home },
    { href: "/about", label: t.nav.about },
  ];
  const go = (href: string) => {
    if (pathname !== href) router.push(href);
  };

  return (
    <nav className="pointer-events-none fixed inset-x-0 top-5 z-[200] mix-blend-difference sm:top-7">
      <div className="flex justify-center gap-7">
        {LINKS.map((l) => (
          <button
            key={l.href}
            onClick={() => go(l.href)}
            className="label pointer-events-auto text-white transition-opacity duration-300 hover:opacity-60"
          >
            {l.label}
          </button>
        ))}
      </div>
    </nav>
  );
}
