"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { SplitLabel } from "./SignalType";

export default function SiteNav({ footer = false }: { footer?: boolean }) {
  const path = usePathname().replace(/\/$/, "");
  const entries = footer
    ? [
        ["Lodge", "/lodge/", "eclipse"],
        ["Contact", "/contact/", "echo"],
      ] as const
    : [
        ["About", "/about/", "carbon"],
        ["Work", "/work/", "caliper"],
        ["Writing & Talks", "/writing/", "proof"],
      ] as const;
  return (
    <nav
      className={footer ? "footlinks" : "nav"}
      aria-label={footer ? "Additional pages" : "Main"}
    >
      {entries.map(([label, href, mark]) => (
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
          <SplitLabel mark={mark}>{label}</SplitLabel>
        </Link>
      ))}
    </nav>
  );
}
