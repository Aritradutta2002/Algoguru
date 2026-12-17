"use client";

import { memo } from "react";
import ReactMarkdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";
import { CodeBlock } from "@/components/CodeBlock";

const COMPONENTS: Components = {
  h1: ({ children }) => (
    <h2 className="mt-8 mb-3 flex items-center gap-3 text-xl font-semibold tracking-tight text-foreground first:mt-0">
      <span className="h-5 w-1 rounded-full bg-primary" aria-hidden="true" />
      {children}
    </h2>
  ),
  h2: ({ children }) => (
    <h2 className="mt-8 mb-3 flex items-center gap-3 text-xl font-semibold tracking-tight text-foreground first:mt-0">
      <span className="h-5 w-1 rounded-full bg-primary" aria-hidden="true" />
      {children}
    </h2>
  ),
  h3: ({ children }) => (
    <h3 className="mt-6 mb-2 text-base font-semibold tracking-tight text-foreground">
      {children}
    </h3>
  ),
  h4: ({ children }) => (
    <h4 className="mt-5 mb-2 text-sm font-semibold tracking-tight text-foreground">
      {children}
    </h4>
  ),
  p: ({ children }) => (
    <p className="my-3 text-[1rem] leading-[1.9] text-foreground/90 first:mt-0 last:mb-0">
      {children}
    </p>
  ),
  strong: ({ children }) => (
    <strong className="font-semibold text-foreground">{children}</strong>
  ),
  em: ({ children }) => <em className="italic text-foreground/95">{children}</em>,
  ul: ({ children }) => (
    <ul className="my-3 space-y-2 pl-5 text-[1rem] leading-[1.85] text-foreground/90 marker:text-primary/70">
      {children}
    </ul>
  ),
  ol: ({ children }) => (
    <ol className="my-3 space-y-2 pl-5 text-[1rem] leading-[1.85] text-foreground/90 marker:text-primary/70">
      {children}
    </ol>
  ),
  li: ({ children }) => <li className="pl-1">{children}</li>,
  blockquote: ({ children }) => (
    <blockquote className="my-5 rounded-r-xl border-l-4 border-primary/60 bg-primary/5 py-3 pl-5 pr-4 text-[0.9375rem] leading-[1.8] text-foreground/90 [&>p]:my-1">
      {children}
    </blockquote>
  ),
  hr: () => <hr className="my-7 border-border/60" />,
  a: ({ href, children }) => {
    const external = Boolean(href && /^https?:/i.test(href));
    return (
      <a
        href={href}
        target={external ? "_blank" : undefined}
        rel={external ? "noopener noreferrer nofollow" : undefined}
        className="font-medium text-primary underline decoration-primary/35 underline-offset-2 transition-colors hover:text-primary/80"
      >
        {children}
      </a>
    );
  },
  table: ({ children }) => (
    <div className="my-5 w-full overflow-x-auto rounded-xl border border-border/60">
      <table className="w-full min-w-[520px] border-collapse text-left text-[0.875rem] leading-relaxed">
        {children}
      </table>
    </div>
  ),
  thead: ({ children }) => (
    <thead className="bg-muted/60 text-foreground">{children}</thead>
  ),
  tbody: ({ children }) => (
    <tbody className="divide-y divide-border/50">{children}</tbody>
  ),
  tr: ({ children }) => (
    <tr className="transition-colors hover:bg-muted/20">{children}</tr>
  ),
  th: ({ children }) => (
    <th className="border-b border-border/60 px-3 py-2.5 align-top text-[0.75rem] font-semibold uppercase tracking-wide text-muted-foreground">
      {children}
    </th>
  ),
  td: ({ children }) => (
    <td className="px-3 py-2.5 align-top text-foreground/85">{children}</td>
  ),
  code: ({ className, children }) => {
    const text = String(children).replace(/\n$/, "");
    const language = /language-([\w-]+)/.exec(className ?? "")?.[1];
    const isBlock = Boolean(language) || text.includes("\n");

    if (isBlock) {
      return (
        <span className="my-4 block">
          <CodeBlock
            language={language ?? "javascript"}
            code={text}
            title="Example"
          />
        </span>
      );
    }

    return (
      <code className="mx-0.5 rounded-md border border-primary/20 bg-primary/10 px-1.5 py-0.5 font-mono text-[0.85em] font-medium text-primary">
        {children}
      </code>
    );
  },
  pre: ({ children }) => <>{children}</>,
};

export const FrontendQuestionAnswer = memo(function FrontendQuestionAnswer({
  content,
}: {
  content: string;
}) {
  if (!content.trim()) return null;

  return (
    <div className="frontend-answer max-w-none">
      <ReactMarkdown remarkPlugins={[remarkGfm]} components={COMPONENTS}>
        {content}
      </ReactMarkdown>
    </div>
  );
});
