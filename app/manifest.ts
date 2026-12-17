import type { MetadataRoute } from "next";
import { author, sections } from "../lib/site";

export const dynamic = "force-static";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    start_url: "/",
    scope: "/",
    name: author,
    short_name: "CH",
    description: sections.home[1],
    lang: "en-US",
    display: "standalone",
    background_color: "#0b0a0b",
    theme_color: "#0b0a0b",
    icons: [192, 512].flatMap((size) =>
      (["any", "maskable"] as const).map((purpose) => ({
        src: `/icons/icon-${size}.png`,
        sizes: `${size}x${size}`,
        type: "image/png",
        purpose,
      })),
    ),
  };
}
