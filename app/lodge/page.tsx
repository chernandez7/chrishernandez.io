import { PageInfo } from "../../components/PageInfo";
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
                History and philosophy drew me to Freemasonry. Some of my work
                happens at Grand Haven Lodge No. 139, and some goes into the
                websites I build for Michigan lodges. Most of it comes down to
                ordinary things: how I treat people and whether I keep my word.
              </p>
            </div>
            <Plate
              kind="wicket"
              label="wicket"
              description="A brass ring knocks three times on a dark door. A shutter slides aside, and an eye looks back through the opening."
              className="folio-study"
            >
              Imagined threshold <i>After the third knock.</i>
            </Plate>
          </header>
          <div className="lodge-register">
            <section aria-labelledby="lodge-sites">
              <h2 id="lodge-sites">Two sites I work on.</h2>
              <dl className="lodge-projects">
                <dt>
                  <a href="https://milodges.com/">
                    MILodges <span aria-hidden="true">↗</span>
                  </a>
                </dt>
                <dd>
                  A directory I’m building to make lodges across Michigan easier
                  to find.
                </dd>
                <dt>
                  <a href="https://ghmasons.com/">
                    GHMasons <span aria-hidden="true">↗</span>
                  </a>
                </dt>
                <dd>
                  Our lodge’s public site: Grand Haven history, scholarships,
                  and events, all in one place.
                </dd>
              </dl>
            </section>
            <section aria-labelledby="lodge-room">
              <h2 id="lodge-room">In the lodge room.</h2>
              <p>
                I hold an officer position at the lodge and take part in degree
                work. In one of my lodge talks, I use Manly P. Hall’s writing to
                ask what it means to become a Mason beyond taking the degrees.
                Another looks at how alchemy in ritual can help us think about
                our own character.
              </p>
              <p>
                I’m also preparing a community talk on using digital tools to
                research the history of our lodge in Grand Haven.
              </p>
            </section>
          </div>
          <p className="folio-note">
            A personal account, not an official lodge publication.
          </p>
        </div>
      </section>
    </>
  );
}
