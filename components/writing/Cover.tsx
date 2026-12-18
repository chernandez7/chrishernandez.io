import Plate from "../Plate";
import { edition } from "../../lib/writing/edition";

export default function Cover({ slug, linked = false }: { slug: string; linked?: boolean }) {
  const cover = edition.find((entry) => entry.slug === slug)?.cover;
  return cover ? <Plate kind={slug} {...cover} variant="post-plate" href={linked ? `/writing/${slug}/` : undefined} /> : null;
}
