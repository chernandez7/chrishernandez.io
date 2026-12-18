import GalleryImage from "../GalleryImage";

function TalkPhoto({ file, alt, width = 960, height = 540 }: { file: string; alt: string; width?: number; height?: number }) {
  const src = `/media/${file}`;
  return <GalleryImage className={`talk-photo${width === 960 ? " slide-cover" : ""}`} src={src}
    alt={alt} width={width} height={height} loading="lazy" />;
}

export default function TalkRegister() {
  return (
    <div className="talk-register">
      <details>
        <summary>Talks given</summary>
        <div className="talk-body" data-photo-gallery="">
          <dl className="index-list">
            <dt><time dateTime="2022">2022</time> Building Software for Multiple Verticals</dt>
            <dd>Accenture invited me back to speak to its Global Technology Group about building software that teams across medical specialties can share.</dd>
            <dt><time dateTime="2019">2019</time> ReasonML and Rely testing framework at production scale</dt>
            <dd>JSCAMP, Chicago’s largest JavaScript conference that year.
              <TalkPhoto file="jscamp-2019.webp" width={1120} height={279} alt="Presenting at a lectern in front of two projection screens and a seated JSCAMP audience." />
            </dd>
            <dt><time dateTime="2019">2019</time> Converting Your React Native App to ReasonML</dt><dd>React Native Chicago.</dd>
          </dl>
        </div>
      </details>
      <details>
        <summary>Available Masonic presentations</summary>
        <div className="talk-body" id="masonic-presentations" tabIndex={-1} data-photo-gallery="">
          <p className="talk-invite"><span>I’m happy to bring either talk to your lodge.</span> <a href="/contact/">Arrange a visit <span aria-hidden="true">→</span></a></p>
          <dl className="index-list">
            <dt id="lost-keys-of-freemasonry" tabIndex={-1}>Recovering the Lost Keys of Freemasonry</dt>
            <dd>A lodge discussion of what Manly P. Hall meant by becoming a Mason, beyond taking the degrees.
              <TalkPhoto file="lost-keys-title.webp" alt="Title slide for Recovering the Lost Keys of Freemasonry, with the cover of Manly P. Hall’s book." />
            </dd>
            <dt id="alchemical-keys-to-masonic-ritual" tabIndex={-1}>The Alchemical Keys to Masonic Ritual</dt>
            <dd>A lodge talk on how alchemical symbols can help us think about the work of shaping our own character.
              <TalkPhoto file="alchemical-keys-title.webp" alt="Title slide for The Alchemical Keys to Masonic Ritual, with an engraving of a figure drawing geometric shapes." />
            </dd>
          </dl>
          <p className="entry-meta">In preparation: <cite>Steering by the Stars</cite>, a community talk on uncovering the history of Grand Haven Lodge No. 139 with digital tools. I’ll show how those tools can modernize local historical research.
            <TalkPhoto file="steering-by-the-stars-title.webp" alt="Title slide for Steering by the Stars: Freemasonry in a Lake Michigan harbor town, 1862 to today, with the Grand Haven lodge emblem under a starry sky." />
          </p>
        </div>
      </details>
    </div>
  );
}
