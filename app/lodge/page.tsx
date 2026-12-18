import { PageInfo } from "../../components/PageInfo";
import GalleryImage from "../../components/GalleryImage";
import InkTrace from "../../components/InkTrace";
import Lightbox from "../../components/Lightbox";
import { pageMetadata, sectionPage } from "../../lib/site";
import Plate from "../../components/Plate";

const info = sectionPage("lodge");
export const metadata = pageMetadata(info);

export default function LodgePage() {
  return (
    <>
      <PageInfo page={info} />
      <section className="sheet" id="lodge" aria-labelledby="lodge-title">
        <div className="folio-leaf">
          <header className="folio-spread">
            <div>
              <p className="folio-mark">Grand Haven, Michigan</p>
              <h1 id="lodge-title">Lodge work.</h1>
              <p className="folio-intro">
                History and philosophy drew me to Freemasonry. I’m an officer at
                Grand Haven Lodge No. 139, where I take part in degree work.
                Most of it comes down to ordinary things: how I treat people
                and whether I keep my word.
              </p>
            </div>
            <Plate
              kind="inscription"
              label="Toward a perfect measure"
              description="A brass triangle touches a graduated circle at three points. A violet square fits inside the triangle and encloses a smaller circle. The three inner forms turn together against the fixed scale."
              className="folio-study"
            >
              Toward a perfect measure
            </Plate>
          </header>
          <div className="lodge-register">
            <InkTrace />
            <section aria-labelledby="lodge-sites">
              <h2 id="lodge-sites">On my workbench</h2>
              <dl className="lodge-projects" data-photo-gallery="">
                <div>
                  <dt>
                    <a href="https://milodges.com/" data-sign="bearing">
                      MILodges.com <span aria-hidden="true">↗</span>
                    </a>
                  </dt>
                  <dd>
                    <GalleryImage src="/media/milodges-directory.webp" width={960} height={432}
                      alt="MILodges directory with options to browse Michigan lodges by city, district, region, or charter date."
                      loading="lazy" decoding="async" />
                    A directory I’m building to make lodges across Michigan easier to find.
                  </dd>
                </div>
                <div>
                  <dt>
                    <a href="https://ghmasons.com/" data-sign="rubbing">
                      GHMasons.com <span aria-hidden="true">↗</span>
                    </a>
                  </dt>
                  <dd>
                    <GalleryImage src="/media/ghmasons-history.webp" width={960} height={432}
                      alt="GHMasons history timeline: the Grey Block entry above an 1874 bird’s-eye map of Grand Haven and its harbor."
                      loading="lazy" decoding="async" />
                    Our lodge’s public site for Grand Haven history, scholarships, and events.
                  </dd>
                </div>
              </dl>
              <Lightbox />
            </section>
            <section id="lodge-room" aria-labelledby="masonic-presentations">
              <h2 id="masonic-presentations">
                <a className="folio-permalink" href="#masonic-presentations">
                  Masonic presentations <span aria-hidden="true">§</span>
                </a>
              </h2>
              {/* eslint-disable @next/next/no-html-link-for-pages -- Native fragment navigation opens the target's closed details; client routing does not. */}
              <p>
                I can bring either talk to your lodge:{" "}
                <a href="/writing/#lost-keys-of-freemasonry">Recovering the Lost Keys of Freemasonry</a>
                {" "}or{" "}
                <a href="/writing/#alchemical-keys-to-masonic-ritual">The Alchemical Keys to Masonic Ritual</a>.
              </p>
              <p>
                I’m also preparing <cite>Steering by the Stars</cite>, a community
                talk on researching our lodge’s history. I’m just starting to
                explore how we might share that history online.
              </p>
              <a className="jump" href="/writing/#masonic-presentations">
                Talk descriptions and booking <span aria-hidden="true">→</span>
              </a>
              {/* eslint-enable @next/next/no-html-link-for-pages */}
            </section>
          </div>
        </div>
      </section>
    </>
  );
}
