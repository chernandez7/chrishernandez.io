/* eslint-disable @next/next/no-img-element -- The print and its two art-directed stills aren't image transformations. */
import FieldMotion from "./FieldMotion";
import { SignalWord } from "./SignalType";

export default function FieldHome({ latest }: { latest: { href: string; title: string } }) {
  return (
    <section className="sheet" id="signal" data-default="" tabIndex={-1} aria-labelledby="field-name">
      <div className="specimen">
        <div className="spec-head">
          <h1 id="field-name">Christopher Hernandez</h1>
          <p><em>Senior Software Engineer II / Tempus AI</em>I solve hard problems and build the <SignalWord misread="signals">systems</SignalWord> around them.</p>
        </div>
        <figure className="field-figure">
          <div className="swarm-bed" id="swarm-bed">
            <div className="field-window" id="field-window" tabIndex={-1}>
              <picture id="impression">
                <source media="(max-width:440px)" srcSet="/art/field-still-phone.webp" width="650" height="520" />
                <img src="/art/field-still.webp" width="1200" height="470" fetchPriority="high"
                  alt="Nineteen equal circles in brass and violet interlace to form the Flower of Life. Fainter arcs continue into the margins." />
              </picture>
              <canvas hidden id="field-canvas" role="img"
                aria-label="The Flower of Life breaks into fractals, flocks and occasional engraved figures. Their lines travel from one drawing into the next." />
              <img hidden id="field-print" alt="A still frame of the generative drawing, captured where its motion stopped." />
              <i className="tape-band" aria-hidden="true" />
              <FieldMotion />
            </div>
          </div>
          <figcaption className="field-rim">
            <span className="art-title">Artwork: <cite>The returning field</cite></span>
            <span id="field-status">Still image</span>
          </figcaption>
        </figure>
      </div>
      <div className="field-end"><a href={latest.href}>Latest writing: {latest.title}</a></div>
    </section>
  );
}
