"use client";

import { useEffect } from "react";

export default function LegacyFragments({
  articles,
}: {
  articles: readonly string[];
}) {
  useEffect(() => {
    function redirect() {
      const fragment = location.hash.slice(1);
      if (articles.includes(fragment))
        location.replace(`/writing/${fragment}/`);
      else if (
        ["about", "work", "writing", "lodge", "contact"].includes(fragment)
      )
        location.replace(`/${fragment}/`);
      else if (fragment === "history") location.replace("/work/");
      else if (fragment === "esoteric") location.replace("/lodge/");
    }
    redirect();
    window.addEventListener("hashchange", redirect);
    return () => window.removeEventListener("hashchange", redirect);
  }, [articles]);
  return null;
}
