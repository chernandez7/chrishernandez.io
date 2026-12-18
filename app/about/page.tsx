import { PageInfo } from "../../components/PageInfo";
import { SplitLabel } from "../../components/SignalType";
import { pageMetadata, sectionPage } from "../../lib/site";
import Plate from "../../components/Plate";
import Link from "next/link";

const info = sectionPage("about");
export const metadata = pageMetadata(info);

export default function AboutPage() {
  return (
    <>
      <PageInfo page={info} />
      <section className="sheet" id="about" aria-labelledby="bio-title">
        <div className="bio-spread">
          <div className="bio-margin">
            <Plate
              kind="arch"
              label="Arch construction"
              description="A front elevation of a stone arch. Fine lines run from a single compass point to the joints. The keystone lowers into the gap at the crown, then lifts out again."
            />
          </div>
          <div className="bio-copy">
            <h1 id="bio-title">About me.</h1>
            <p>
              I’m a software engineer in West Michigan. I play and record metal
              on electric guitar and bass, tinker with my car, and run a home
              server for AI experiments. Lately I’ve been getting into
              photography with a Sony a6000.
            </p>
            <p>
              I boulder, do calisthenics, and like a good book with my coffee.
              Right now I’m reading <cite>Dune</cite>. I’m also starting to look
              into ways to share <Link href="/lodge/#lodge-room">Grand Haven’s local history</Link> online.
            </p>
            <Link className="jump" href="/work/">
              <SplitLabel mark="leader">Work and education →</SplitLabel>
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
