import { PageInfo } from "../../components/PageInfo";
import { SignalWord } from "../../components/SignalType";
import CssTape from "../../components/CssTape";
import { pageMetadata, sectionPage } from "../../lib/site";

const info = sectionPage("contact");
export const metadata = pageMetadata(info);

export default function ContactPage() {
  return (
    <>
      <PageInfo page={info} />
      <section className="sheet" id="contact" aria-labelledby="elsewhere-title">
        <div className="folio-leaf">
          <div className="folio-spread contact-spread">
            <div>
              <h1 id="elsewhere-title"><SignalWord misread="Elsewhen">Elsewhere</SignalWord>.</h1>
              <p className="folio-intro">
                For an engineering conversation or an invitation to speak at
                your lodge, LinkedIn is the best place to reach me.
              </p>
              <a
                className="correspondence-link"
                href="https://www.linkedin.com/in/chernandez0/"
              >
                Message me on LinkedIn <span aria-hidden="true">↗</span>
              </a>
              <ul
                className="public-profiles"
                aria-label="Other public profiles"
              >
                <li>
                  <a href="https://github.com/chernandez7">
                    GitHub <small>Public code</small>
                    <span aria-hidden="true">↗</span>
                  </a>
                </li>
                <li>
                  <a href="https://www.youtube.com/channel/UC_gqo1mdnGCVYuNlZ5xCKTw">
                    YouTube <small>Videos</small>
                    <span aria-hidden="true">↗</span>
                  </a>
                </li>
              </ul>
            </div>
            <figure className="folio-study">
              <CssTape tabIndex={-1} className="echo-plate">
                <svg
                  id="echo-drawing"
                  viewBox="0 0 400 212"
                  role="img"
                  aria-label="A whispering gallery: three brass rays leave one focus of an ellipse and meet at the other. Three violet rays trace the reply."
                  fill="none"
                >
                  <defs>
                    <g id="echo-rays">
                      <path pathLength="100" d="M80 106 110 34 320 106" />
                      <path pathLength="100" d="M80 106 200 16 320 106" />
                      <path pathLength="100" d="M80 106 290 34 320 106" />
                    </g>
                  </defs>
                  <path
                    d="M32 106h336M200 6v200"
                    stroke="#655763"
                    strokeDasharray="1 5"
                  />
                  <ellipse
                    cx="200"
                    cy="106"
                    rx="155"
                    ry="95"
                    stroke="#685765"
                    strokeDasharray="1 4"
                  />
                  <ellipse
                    cx="200"
                    cy="106"
                    rx="150"
                    ry="90"
                    stroke="#a48c77"
                  />
                  <use href="#echo-rays" stroke="#bc976a" opacity=".48" />
                  <use
                    href="#echo-rays"
                    transform="rotate(180 200 106)"
                    stroke="#af8ca8"
                    opacity=".48"
                  />
                  <g strokeWidth="2.6" strokeLinecap="round">
                    <use
                      className="echo-pulse"
                      href="#echo-rays"
                      stroke="#f0c98e"
                    />
                    <use
                      className="echo-pulse echo-reply"
                      href="#echo-rays"
                      transform="rotate(180 200 106)"
                      stroke="#d7b6cf"
                    />
                  </g>
                  <g stroke="#d7bd99" fill="var(--base)">
                    <circle cx="80" cy="106" r="4" />
                    <circle cx="320" cy="106" r="4" />
                  </g>
                  <g
                    fill="#dec5a0"
                    fontFamily="ui-monospace,monospace"
                    fontSize="12"
                    textAnchor="middle"
                    aria-hidden="true"
                  >
                    <text x="80" y="130">
                      A
                    </text>
                    <text x="320" y="130">
                      B
                    </text>
                  </g>
                </svg>
                <label
                  className="echo-control"
                  title="Pause or play the signal"
                >
                  <input
                    className="visually-hidden"
                    type="checkbox"
                    aria-label="Pause correspondence animation"
                    aria-controls="echo-drawing"
                  />
                  <svg
                    viewBox="0 0 16 16"
                    width="14"
                    height="14"
                    aria-hidden="true"
                  >
                    <path
                      className="echo-pause"
                      fill="currentColor"
                      d="M4 3h2v10H4zm6 0h2v10h-2z"
                    />
                    <path
                      className="echo-play"
                      fill="currentColor"
                      d="m5 2 8 6-8 6z"
                    />
                  </svg>
                </label>
              </CssTape>
              <figcaption>
                Whispering gallery <i>A signal and its reply.</i>
              </figcaption>
            </figure>
          </div>
        </div>
      </section>
    </>
  );
}
