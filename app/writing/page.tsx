import { PageInfo } from "../../components/PageInfo";
import WritingIndex from "../../components/writing/WritingIndex";
import { pageMetadata, sectionPage } from "../../lib/site";

const page = sectionPage("writing");
export const metadata = pageMetadata(page);

export default function WritingPage() {
  return (
    <>
      <PageInfo page={page} />
      <WritingIndex />
    </>
  );
}
