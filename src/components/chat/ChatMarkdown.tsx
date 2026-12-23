import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

const linkClass =
  'font-medium break-words underline underline-offset-2 hover:opacity-80';

/**
 * Renders a chat message. GFM turns bare URLs and emails into links, and
 * react-markdown's default URL filter blocks `javascript:` and similar.
 */
export default function ChatMarkdown({
  text,
  onPrimary = false,
}: {
  text: string;
  onPrimary?: boolean;
}) {
  return (
    <ReactMarkdown
      remarkPlugins={[remarkGfm]}
      components={{
        a: ({ href, children }) => (
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className={`${linkClass} ${onPrimary ? 'text-inherit' : 'text-primary'}`}
          >
            {children}
          </a>
        ),
        p: ({ children }) => (
          <p className="m-0 leading-relaxed [&+*]:mt-2">{children}</p>
        ),
        ul: ({ children }) => (
          <ul className="m-0 list-disc space-y-1 pl-4 [&+*]:mt-2">
            {children}
          </ul>
        ),
        ol: ({ children }) => (
          <ol className="m-0 list-decimal space-y-1 pl-4 [&+*]:mt-2">
            {children}
          </ol>
        ),
        li: ({ children }) => <li className="m-0 pl-0">{children}</li>,
        table: ({ children }) => (
          <div className="overflow-x-auto">
            <table className="my-2 text-xs">{children}</table>
          </div>
        ),
      }}
    >
      {text}
    </ReactMarkdown>
  );
}
