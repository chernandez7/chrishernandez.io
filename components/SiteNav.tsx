"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export default function SiteNav({ footer = false }: { footer?: boolean }) {
  const path = usePathname().replace(/\/$/, "");
  const entries = footer
    ? [
        ["Lodge", "/lodge/"],
        ["Contact", "/contact/"],
      ]
    : [
        ["About", "/about/"],
        ["Work", "/work/"],
        ["Writing & Talks", "/writing/"],
      ];
  return (
    <nav
      className={footer ? "footlinks" : "nav"}
      aria-label={footer ? "Additional pages" : "Main"}
    >
      {entries.map(([label, href]) => (
        <Link
          key={href}
          href={href}
          prefetch={false}
          aria-current={
            href === `${path}/`
              ? "page"
              : path.startsWith(href)
                ? "location"
                : undefined
          }
        >
          {label}
        </Link>
      ))}
    </nav>
  );
}
