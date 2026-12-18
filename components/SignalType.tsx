type Mark = "carbon" | "caliper" | "proof" | "eclipse" | "echo" | "leader";

export function SplitLabel({ children, mark }: { children: string; mark: Mark }) {
  return <span className="split-label" data-mark={mark}>{children}<span aria-hidden="true" data-echo={children} /></span>;
}

export function SignalWord({ children, misread }: { children: string; misread?: string }) {
  const match = /[a-z]{2,}/i.exec(children);
  if (!match) return children;
  const word = match[0];
  return <>{children.slice(0, match.index)}<span className="signal-type" data-misread={misread}>
    <span className="signal-source">{word}</span>
    <span className="signal-error" aria-hidden="true" />
  </span>{children.slice(match.index + word.length)}</>;
}
