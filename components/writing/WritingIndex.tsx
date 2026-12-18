import { getPublishedArticles, getWritingSearchIndex, type ArticleMeta } from "../../lib/writing";
import Cover from "./Cover";
import PostFacts from "./PostFacts";
import TalkRegister from "./TalkRegister";
import WritingSearch from "./WritingSearch";

function Preview({ article, lead = false }: { article: ArticleMeta; lead?: boolean }) {
  const Heading = lead ? "h2" : "h3";
  return (
    <article className="post-preview">
      <Cover slug={article.slug} linked />
      <Heading><a data-reading={article.slug} href={`/writing/${article.slug}/`}>{article.title}</a></Heading>
      <PostFacts article={article} />
      {lead && <p className="post-deck">{article.description}</p>}
    </article>
  );
}

export default async function WritingIndex() {
  const [articles, index] = await Promise.all([getPublishedArticles(), getWritingSearchIndex()]);
  const recent = articles.slice(1, 4), archive = articles.slice(4);
  return (
    <section className="sheet" id="writing" tabIndex={-1} aria-labelledby="writing-title">
      <div className="edition">
        <WritingSearch index={index}>
          {articles[0] && <section className="lead-post" aria-label="Latest post"><Preview article={articles[0]} lead /></section>}
          {recent.length > 0 && <section aria-labelledby="recent-posts">
            <h2 className="edition-rule" id="recent-posts">Recent posts</h2>
            <div className="recent-posts">{recent.map((article) => <Preview key={article.slug} article={article} />)}</div>
          </section>}
          {archive.length > 0 && <section className="archive-section" aria-labelledby="archive-posts">
            <h2 id="archive-posts">From the archive</h2>
            <div className="archive-posts">{archive.map((article) => <Preview key={article.slug} article={article} />)}</div>
          </section>}
        </WritingSearch>
        <TalkRegister />
      </div>
    </section>
  );
}
