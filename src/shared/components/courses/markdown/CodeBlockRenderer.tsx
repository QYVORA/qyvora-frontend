import React from 'react';
import type { Element, ElementContent } from 'hast';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeSanitize from 'rehype-sanitize';
import { SANITIZE_SCHEMA, isSafeUrl } from './sanitize';
import FencedCodeBlock from './FencedCodeBlock';
import InlineCode from './InlineCode';
import { Heading, PARA_CLASS, LIST_CLASS } from './typography';
import { normalizeProse } from './normalizeProse';

// Extract the raw text of a Markdown node (used to read code content before we
// replace it with our own rendering).
function nodeText(node: ElementContent | Element | null | undefined): string {
  if (!node) return '';
  if (node.type === 'text') return node.value;
  if ('children' in node && Array.isArray(node.children)) {
    return node.children.map(nodeText).join('');
  }
  return '';
}

// ── Canonical renderer ─────────────────────────────────────────────────────────
// Renders Markdown through React Markdown. QYVORA-specific components are wired
// into `components` so the semantics come from a standards parser while the
// visual language stays on-brand.
const CodeBlockRenderer: React.FC<{ text: string }> = ({ text }) => {
  return (
    <ReactMarkdown
      remarkPlugins={[remarkGfm]}
      rehypePlugins={[[rehypeSanitize, SANITIZE_SCHEMA]]}
      components={{
        // Fenced code: react-markdown wraps the code node in <pre>. We unwrap
        // <pre> so our FencedCodeBlock (which owns its own <pre>) is not nested
        // inside another <pre>. Language-less / indented code blocks fall back
        // to a plain bash-styled block.
        pre: ({ node, children }) => {
          const codeNode = (node?.children ?? []).find(
            (c) => c.type === 'element' && c.tagName === 'code',
          );
          const codeClassName = codeNode && 'properties' in codeNode ? codeNode.properties.className : '';
          const hasLanguage = /language-[\w-]+/.test(String(codeClassName || ''));
          if (!hasLanguage) {
            return <FencedCodeBlock code={nodeText(codeNode).replace(/\n$/, '')} lang="bash" />;
          }
          return <>{children}</>;
        },
        code: ({ className, children }) => {
          const lang = (className || '').match(/language-([\w-]+)/)?.[1];
          if (lang) {
            return <FencedCodeBlock code={String(children).replace(/\n$/, '')} lang={lang} />;
          }
          return <InlineCode code={String(children)} copyable />;
        },
        h1: ({ children }) => <Heading level={1}>{children}</Heading>,
        h2: ({ children }) => <Heading level={2}>{children}</Heading>,
        h3: ({ children }) => <Heading level={3}>{children}</Heading>,
        h4: ({ children }) => <Heading level={4}>{children}</Heading>,
        p: ({ children }) => <p className={PARA_CLASS}>{children}</p>,
        ul: ({ children }) => <ul className={LIST_CLASS}>{children}</ul>,
        ol: ({ children }) => <ol className={LIST_CLASS}>{children}</ol>,
        li: ({ children }) => (
          <li className="leading-7 sm:leading-8">{children}</li>
        ),
        blockquote: ({ children }) => (
          <blockquote className="mb-5 max-w-none border-l-2 border-accent/40 pl-4 font-mono text-sm italic leading-7 text-text-secondary sm:text-[15px] sm:leading-8 md:pl-5">
            {children}
          </blockquote>
        ),
        hr: () => <div className="my-10 md:my-12" data-role="divider" aria-hidden="true" />,
        table: ({ children }) => (
          <div className="wc-table my-6 overflow-x-auto rounded-xl border border-border/50 bg-bg-card md:my-8">
            <table className="w-full min-w-[520px] border-collapse text-left font-mono text-sm sm:text-[15px]">
              {children}
            </table>
          </div>
        ),
        thead: ({ children }) => (
          <thead className="border-b border-border/60 bg-bg-elevated">{children}</thead>
        ),
        tr: ({ children }) => <tr className="border-b border-border/30 last:border-b-0 even:bg-bg-elevated/40">{children}</tr>,
        th: ({ children }) => (
          <th className="whitespace-nowrap px-4 py-2.5 text-[10px] font-black uppercase tracking-[0.16em] text-accent">
            {children}
          </th>
        ),
        td: ({ children }) => (
          <td className="px-4 py-2.5 align-top leading-6 text-text-secondary">{children}</td>
        ),
        a: ({ node, href, children }) => {
          const safe = isSafeUrl(href);
          return safe ? (
            <a
              href={href}
              target={href?.startsWith('http') ? '_blank' : undefined}
              rel={href?.startsWith('http') ? 'noopener noreferrer' : undefined}
              className="text-accent underline decoration-accent/40 underline-offset-4 hover:decoration-accent"
            >
              {children}
            </a>
          ) : (
            <span className="text-accent">{children}</span>
          );
        },
        img: ({ node, src, alt, title }) => {
          if (!isSafeUrl(src)) return null;
          return (
            <img
              src={src}
              alt={alt ?? ''}
              title={title}
              className="my-6 md:my-8 max-w-full rounded-xl border border-border/50"
            />
          );
        },
        strong: ({ children }) => <strong className="font-bold text-text-primary">{children}</strong>,
        em: ({ children }) => <em className="italic text-text-primary">{children}</em>,
        del: ({ children }) => <del className="text-text-muted">{children}</del>,
      }}
    >
      {normalizeProse(text)}
    </ReactMarkdown>
  );
};

// Backwards-compatible alias: this IS the shared walkthrough/lesson renderer.
const EducationalMarkdownRenderer = CodeBlockRenderer;

export default CodeBlockRenderer;
export { EducationalMarkdownRenderer, isSafeUrl };