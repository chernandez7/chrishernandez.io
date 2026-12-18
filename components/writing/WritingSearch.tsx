"use client";

import { useRef, useState, type ReactNode } from "react";
import { searchArticles, searchTerms } from "../../lib/writing/search";
import type { SearchEntry } from "../../lib/writing/types";
import PostFacts from "./PostFacts";

export default function WritingSearch({ index, children }: { index: readonly SearchEntry[]; children: ReactNode }) {
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const terms = searchTerms(query);
  const searching = terms.length > 0;
  const matches = searchArticles(index, terms);
  function reset() {
    setQuery("");
    inputRef.current?.focus();
  }
  return (
    <>
      <header className="edition-head">
        <div>
          <h1 id="writing-title">Writing &amp; talks.</h1>
          <a className="jump" href="/feed.xml" type="application/rss+xml">Subscribe via RSS</a>
        </div>
        <div className="writing-find" role="search" aria-label="Articles">
          <label htmlFor="writing-query">Search writing</label>
          <div className="query-field">
            <input ref={inputRef} value={query} type="search" id="writing-query" placeholder="Title, topic, or keyword"
              aria-controls="writing-results" onChange={(event) => setQuery(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Escape" && query) { event.preventDefault(); reset(); }
              }} />
            <button type="button" className="query-clear" hidden={!query} onClick={reset}>Clear</button>
          </div>
        </div>
      </header>
      <p className="search-count" role="status" aria-atomic="true">
        {searching && (matches.length ? `${matches.length} ${matches.length === 1 ? "article" : "articles"} found.`
          : "No articles found. Try a different title, topic, or keyword.")}
      </p>
      <section id="writing-results" aria-label="Matching articles" hidden={!searching}>
        <ul className="match-list">{matches.map((article) => (
          <li key={article.slug}><a data-reading={article.slug} href={`/writing/${article.slug}/`}>{article.title}</a><PostFacts article={article} /></li>
        ))}</ul>
      </section>
      <div className="writing-browse" hidden={searching}>{children}</div>
    </>
  );
}
