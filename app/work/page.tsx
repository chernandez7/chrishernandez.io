import { PageInfo } from "../../components/PageInfo";
import { SignalWord } from "../../components/SignalType";
import { pageMetadata, sectionPage } from "../../lib/site";
import Plate from "../../components/Plate";
import Image from "../../components/GalleryImage";
import Lightbox from "../../components/Lightbox";

const info = sectionPage("work");
export const metadata = pageMetadata(info);

export default function WorkPage() {
  return (
    <>
      <PageInfo page={info} />
      <section className="sheet" id="work" aria-labelledby="work-title">
        <div className="record-top">
          <h1 id="work-title">Work.</h1>
        </div>
        <div className="records">
          <div>
            <div className="record">
              <ol className="role-rail" aria-label="Roles at Tempus AI">
                <li>
                  <span>2025–present</span>Senior Software Engineer II
                </li>
                <li>
                  <span>2022–2025</span>Senior Software Engineer
                </li>
              </ol>
              <div>
                <h2>
                  <a className="org-link" data-sign="lens" href="https://www.tempus.com/">
                    Tempus AI
                  </a>
                </h2>
                <p>
                  I was the sole engineer on the infectious disease team and
                  contributed to frameworks used across engineering. I’ve also
                  served as an AI engineering lead. My current work is on
                  customer identity and access management (CIAM).
                </p>
                <ul className="skills" aria-label="Tempus skills">
                  <li><SignalWord>Frontend Systems</SignalWord></li>
                  <li>Backend Architecture</li>
                  <li>Cloud Platforms</li>
                  <li>Scalable Data</li>
                  <li>Technical Leadership</li>
                </ul>
              </div>
              <Plate
                kind="tissue"
                label="Tempus AI"
                description="A scan window moves over an illustrated tissue slide. The lens shows the same field enlarged, with a count of the nuclei inside it."
              >
                Tempus AI works in precision medicine. Its digital pathology
                work turns glass slides into images that pathologists can
                examine alongside clinical and molecular data.
              </Plate>
            </div>
            <div className="record">
              <ol className="role-rail" aria-label="Roles at Liquid Studios">
                <li>
                  <span>2020–2021</span>Advanced App Engineering Specialist
                </li>
                <li>
                  <span>2019–2020</span>Advanced App Engineering Senior Analyst
                </li>
              </ol>
              <div>
                <h2>
                  <a
                    className="org-link"
                    data-sign="axes"
                    href="https://www.accenture.com/en/about/accenture-innovation/connected-innovation-centers?country=US"
                  >
                    Liquid Studios
                  </a>{" "}
                  <small>at Accenture</small>
                </h2>
                <p>
                  Our Chicago team took prototypes into production for Fortune
                  500 companies, including airline vaccine passports and machine
                  vision systems.
                </p>
                <ul className="skills" aria-label="Liquid Studios skills">
                  <li><SignalWord>Computer Vision</SignalWord></li>
                  <li>AR &amp; VR</li>
                  <li>Rapid Prototyping</li>
                </ul>
              </div>
              <Plate
                kind="studio"
                label="Liquid Studios at Accenture"
                description="A camera tracks a rotating object beside its 3D model. Two traces plot the highlighted corner’s horizontal and vertical camera coordinates."
              >
                Liquid Studios was Accenture’s in-house lab for testing emerging
                technology in working prototypes.
              </Plate>
            </div>
            <div className="record">
              <ol className="role-rail" aria-label="Roles at Alluxo">
                <li>
                  <span>2020–2021</span>Head of Engineering
                </li>
                <li>
                  <span>2018–2020</span>Full Stack Developer (contract)
                </li>
              </ol>
              <div>
                <h2>Alluxo</h2>
                <p>
                  I helped design and build the dashboard, then led its
                  engineering team.
                </p>
                <ul className="skills" aria-label="Alluxo skills">
                  <li>Product Design</li>
                  <li><SignalWord>Systems Design</SignalWord></li>
                  <li>Engineering Leadership</li>
                </ul>
              </div>
              <Plate
                kind="finance"
                label="Alluxo"
                description="QuickBooks Online (QBO), Stripe, and Square each have a sparkline. The dashboard compares actuals with a dashed budget line; bars show the variance. All figures are illustrative."
              >
                Alluxo brought QuickBooks Online, Stripe, and Square data into
                live dashboards with prebuilt and custom charts.
              </Plate>
            </div>
            <div className="record">
              <ol
                className="role-rail"
                aria-label="Role at Own It Technologies"
              >
                <li>
                  <span>2017–2020</span>Co-owner &amp; Full Stack Engineer
                </li>
              </ol>
              <div>
                <h2>
                  <a
                    className="org-link"
                    data-sign="ollie"
                    href="https://www.youtube.com/watch?v=W6vzzWpSz74"
                    aria-label="Own It Technologies: watch the archived Own the Spot video"
                  >
                    Own It Technologies
                  </a>
                </h2>
                <p>
                  We grew Own the Spot to about 30,000 users by word of mouth.
                  We hosted skatepark events and made merch as Own It SB.
                </p>
                <figure className="role-media skate-photos">
                  <figcaption>
                    Own It SB <span>/ Contact sheet</span>
                  </figcaption>
                  <figure>
                    <Image
                      unoptimized
                      src="/media/own-it-decks.webp"
                      width={768}
                      height={768}
                      loading="lazy"
                      decoding="async"
                      alt="Six Own It skateboard deck designs, including floral illustrations on wood, white, and black."
                    />
                    <figcaption>
                      <span aria-hidden="true">01</span> Decks
                    </figcaption>
                  </figure>
                  <figure>
                    <Image
                      unoptimized
                      src="/media/own-it-skatepark.webp"
                      width={720}
                      height={531}
                      loading="lazy"
                      decoding="async"
                      alt="Skaters holding boards and an Own It prize check at an outdoor skatepark."
                    />
                    <figcaption>
                      <span aria-hidden="true">02</span> Prize check
                    </figcaption>
                  </figure>
                  <figure>
                    <Image
                      unoptimized
                      src="/media/own-it-oak-lawn.webp"
                      width={768}
                      height={512}
                      loading="lazy"
                      decoding="async"
                      alt="Group photo with skateboards at the Own the Spot event in Oak Lawn."
                    />
                    <figcaption>
                      <span aria-hidden="true">03</span> Oak Lawn
                    </figcaption>
                  </figure>
                </figure>
                <ul className="skills" aria-label="Own It Technologies skills">
                  <li>Mobile &amp; API Systems</li>
                  <li><SignalWord>Community Growth</SignalWord></li>
                </ul>
              </div>
              <Plate
                kind="spots"
                label="Own It Technologies"
                description="A pin marks a skate spot, a board rides its halfpipe, and two example clips trade the top ranking as their votes change."
              >
                Skaters mapped spots and posted clips. The highest-rated clip
                won its skater the spot.
              </Plate>
            </div>
            <details className="group">
              <summary>Other engineering roles</summary>
              <div className="record">
                <ol
                  className="role-rail"
                  aria-label="Role at The Authentic Company"
                >
                  <li>
                    <span>2018–2019</span>Full Stack Engineer (contract)
                  </li>
                </ol>
                <div>
                  <h2>The Authentic Company</h2>
                  <ul
                    className="skills"
                    aria-label="The Authentic Company skills"
                  >
                    <li>Rapid Prototyping</li>
                    <li>Mobile Development</li>
                    <li>Music Product Innovation</li>
                    <li>Experience Redesign</li>
                  </ul>
                </div>
                <figure
                  className="role-media app-screens"
                  aria-label="The Authentic Company app"
                >
                  <Image
                    unoptimized
                    src="/media/authentic-requests.webp"
                    width={512}
                    height={447}
                    loading="lazy"
                    decoding="async"
                    alt="Concert request screen showing an artist’s top city, song, and a Request Concert button."
                  />
                  <Image
                    unoptimized
                    src="/media/authentic-collection.webp"
                    width={512}
                    height={729}
                    loading="lazy"
                    decoding="async"
                    alt="Song collection screen showing 7 Rings, a coin balance, and the Collect action."
                  />
                </figure>
              </div>
              <div className="record">
                <ol className="role-rail" aria-label="Role at Tandlr">
                  <li>
                    <span>2017–2019</span>Full Stack Engineer (contract)
                  </li>
                </ol>
                <div>
                  <h2>Tandlr</h2>
                  <ul className="skills" aria-label="Tandlr skills">
                    <li>Education Platform</li>
                    <li>Tutor Marketplace</li>
                    <li>Payments and Booking</li>
                    <li>Student Experience</li>
                  </ul>
                </div>
                <figure
                  className="role-media app-screens"
                  aria-label="Tandlr app"
                >
                  <Image
                    unoptimized
                    src="/media/tandlr-booking.webp"
                    width={750}
                    height={930}
                    loading="lazy"
                    decoding="async"
                    alt="Tandlr tutor profile and booking form side by side, with meeting time, location, and session details."
                  />
                </figure>
              </div>
              <div className="record">
                <ol className="role-rail" aria-label="Role at NGHT LLC">
                  <li>
                    <span>2016–2018</span>Full Stack Engineer (contract)
                  </li>
                </ol>
                <div>
                  <h2>NGHT LLC</h2>
                  <ul className="skills" aria-label="NGHT skills">
                    <li>POS Integrations</li>
                    <li>Location Discovery</li>
                    <li>Nightlife Ordering</li>
                    <li>Mobile Product Delivery</li>
                  </ul>
                </div>
              </div>
            </details>
            <section className="record education" aria-labelledby="loyola-name">
              <ol className="role-rail" aria-label="Education at Loyola">
                <li>
                  <span>2013–2017</span>Bachelor’s degree in Computer Science
                </li>
              </ol>
              <div>
                <h2 id="loyola-name">
                  <a className="org-link" data-sign="cells" href="https://www.luc.edu/">
                    Loyola University Chicago
                  </a>
                </h2>
                <p>
                  For my senior independent study I took a{" "}
                  <a href="https://github.com/chernandez7/Boids">
                    C++ flocking simulation
                  </a>{" "}
                  into 3D with{" "}
                  <a href="https://github.com/chernandez7/cuda-boids">
                    CUDA and OpenGL
                  </a>
                  .
                </p>
                <p>
                  I studied operating systems, networks, discrete mathematics,
                  graphics, and high-performance computing alongside philosophy
                  and astronomy. I was treasurer of Loyola’s{" "}
                  <a href="https://www.acm.org/">ACM</a> student chapter.
                </p>
                <ul className="skills" aria-label="Computer science studies">
                  <li>C++</li>
                  <li><SignalWord>GPU Programming</SignalWord></li>
                  <li>Distributed Simulation</li>
                </ul>
              </div>
              <Plate
                kind="loyola"
                label="Loyola University Chicago"
                description="A Game of Life grid is divided among three MPI ranks. As a glider crosses their boundaries, the counts of live cells in each partition change."
              >
                I ran my{" "}
                <a href="https://github.com/chernandez7/Game-of-Life">
                  C++/MPI Game of Life
                </a>{" "}
                on the original Stampede in Texas. It ranked{" "}
                <a href="https://www.top500.org/system/177931/">
                  sixth worldwide in 2013
                </a>
                ;{" "}
                <a href="https://tacc.utexas.edu/systems/stampede3/">
                  Stampede3
                </a>{" "}
                is its successor.
              </Plate>
            </section>
            <section
              className="work-credentials group"
              aria-labelledby="past-credentials"
            >
              <details>
                <summary>
                  <h2 id="past-credentials">Certifications</h2>
                </summary>
                <dl className="index-list">
                  <dt>
                    <a href="https://www.credly.com/badges/073ae3f7-4ccf-4501-848e-802cc1df1c62">
                      AWS Certified Solutions Architect – Associate
                    </a>
                  </dt>
                  <dd>Issued May 2021 · Expired May 2024</dd>
                  <dt>
                    <a href="https://www.credly.com/badges/1dd49f69-cca0-408c-8cf3-4aa427b762f1">
                      AWS Certified Developer – Associate
                    </a>
                  </dt>
                  <dd>Issued July 2020 · Expired July 2023</dd>
                  <dt>
                    <a href="https://www.credly.com/badges/7f3bc92d-f23e-410a-9b34-8e82625752cb/linked_in_profile">
                      AWS Certified Cloud Practitioner
                    </a>
                  </dt>
                  <dd>Issued February 2020 · Expired February 2023</dd>
                </dl>
              </details>
            </section>
          </div>
        </div>
      </section>
      <Lightbox />
    </>
  );
}
