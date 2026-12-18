import type { ArticleMeta } from "../../lib/writing/types";
import { SignalWord } from "../SignalType";

const dateLabel = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

export default function PostFacts({ article }: { article: ArticleMeta }) {
  const { date, updated, minutes, tags } = article;
  return (
    <div className="post-facts">
      <p>
        <time dateTime={date}>{dateLabel.format(new Date(date))}</time>
        {updated && <> (updated <time dateTime={updated}>{dateLabel.format(new Date(updated))}</time>)</>}
        {" · "}<span title="Estimated at 225 words per minute">{minutes} min read</span>
      </p>
      <ul aria-label="Topics">{tags.map((tag) => <li key={tag}><SignalWord>{tag}</SignalWord></li>)}</ul>
    </div>
  );
}
