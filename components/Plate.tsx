import { useId, type ReactNode } from "react";
import { plateMarkup } from "../lib/art/server.mjs";
import PlateMotion from "./PlateMotion";

type Props = {
  kind: string;
  description: string;
  label: string;
  variant?: "work-study" | "post-plate" | "article-plate";
  className?: string;
  href?: string;
  children?: ReactNode;
};

export default function Plate({ kind, description, label, variant = "work-study", className, href, children }: Props) {
  const id = `plate-${kind}-${useId().replace(/[^\w-]/g, "-")}`;
  const svg = (
    <svg id={id} viewBox="0 0 480 230" role="img" aria-label={description}
      dangerouslySetInnerHTML={{ __html: plateMarkup(kind, id) }} />
  );
  const category = variant === "article-plate" ? "post-plate article-plate" : variant;
  return (
    <figure className={[category, className].filter(Boolean).join(" ")} data-plate={kind} data-motion-label={label}>
      <div tabIndex={-1} className="study-frame">
        {href ? <a href={href} tabIndex={-1} aria-label={`Read the ${label} essay`}>{svg}</a> : svg}
        <i className="tape-band" aria-hidden="true" />
        <PlateMotion id={id} kind={kind} label={label} />
      </div>
      {children && <figcaption>{children}</figcaption>}
    </figure>
  );
}
