import type { ElementContent, Root } from "hast";
import { toJsxRuntime } from "hast-util-to-jsx-runtime";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { getArticle } from "../../lib/writing";
import type { OutlineEntry } from "../../lib/writing/types";
import Plate from "../Plate";
import ContentsDisclosure from "./ContentsDisclosure";
import Cover from "./Cover";
import PostFacts from "./PostFacts";

function Body({ tree }: { tree: Root }) {
  return toJsxRuntime(tree, {
    Fragment, jsx, jsxs, passNode: true,
    components: {
      figure({ node, children, ...props }) {
        if (node?.properties.dataPlate) {
          const caption = node.children.find((child: ElementContent) => child.type === "element" && child.tagName === "figcaption");
          return (
            <Plate kind={String(node.properties.dataPlate)} variant="article-plate"
              description={String(node.properties.ariaLabel)} label={String(node.properties.dataMotionLabel)}>
              {caption?.type === "element" && toJsxRuntime({ type: "root", children: caption.children }, { Fragment, jsx, jsxs })}
            </Plate>
          );
        }
        return <figure {...props}>{children}</figure>;
      },
    },
  });
}

function Contents({ entries }: { entries: readonly OutlineEntry[] }) {
  return <ul>{entries.map(({ id, title, children }) => (
    <li key={id}><a href={`#${id}`} id={`toc-${id}`}>{title}</a>
      {children.length > 0 && <Contents entries={children} />}
    </li>
  ))}</ul>;
}

function BackToWriting({ className }: { className?: string }) {
  return <Link prefetch={false} className={className} href="/writing/"><span aria-hidden="true">←</span> Back to writing</Link>;
}

export default async function Article({ slug }: { slug: string }) {
  const article = await getArticle(slug);
  if (!article) notFound();
  const { meta, body, outline } = article;
  const prose = (
    <article className="entry-prose">
      <header>
        {!outline.length && <BackToWriting className="entry-back" />}
        <p className="stamp">{meta.category}</p><h1 id={`${slug}-title`}>{meta.title}</h1>
        <PostFacts article={meta} />
      </header>
      <Cover slug={slug} />
      <Body tree={body} />
      <p className="entry-meta entry-tail"><BackToWriting /></p>
    </article>
  );
  return (
    <section className="sheet" id={slug} data-parent="writing" tabIndex={-1} aria-labelledby={`${slug}-title`}>
      {outline.length ? <div className="entry-layout">
        <nav className="entry-contents" aria-label="On this page">
          <BackToWriting />
          <ContentsDisclosure><Contents entries={outline} /></ContentsDisclosure>
        </nav>
        {prose}
      </div> : prose}
    </section>
  );
}
