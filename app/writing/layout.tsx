import type { ReactNode } from "react";
import Lightbox from "../../components/Lightbox";

export default function WritingLayout({ children }: { children: ReactNode }) {
  return (
    <>
      {children}
      <Lightbox />
    </>
  );
}
