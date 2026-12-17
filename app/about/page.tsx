import { PageInfo } from "../../components/PageInfo";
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
              kind="temple"
              label="unfinished temple"
              description="An unfinished temple stands beneath an all-seeing eye. Inside the pupil is a smaller copy of the same engraving; the view follows it inward in a continuous loop."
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
              Right now I’m reading <cite>Dune</cite>. History and philosophy
              drew me to <Link href="/lodge/">lodge work</Link>. I help Michigan
              lodges share their history online.
            </p>
            <Link className="jump" href="/work/">
              Work and education →
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
