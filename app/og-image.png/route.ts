import { renderShareImage } from "../../lib/share-image";
import { sectionPage } from "../../lib/site";

export const dynamic = "force-static";

export function GET() {
  return renderShareImage(sectionPage("home"));
}
