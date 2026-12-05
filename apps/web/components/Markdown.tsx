import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

export default function Markdown({ children, inline = false }: { children: string; inline?: boolean }) {
  return (
    <ReactMarkdown
      remarkPlugins={[remarkGfm]}
      components={{
        ...(inline ? { p: ({ children: c }: { children?: React.ReactNode }) => <>{c}</> } : {}),
        a: ({ href, children: c }) => <a href={href} target={href?.startsWith('http') ? '_blank' : undefined} rel="noreferrer">{c}</a>,
        table: ({ children: c }) => <div className="table-wrap"><table>{c}</table></div>,
      }}
    >
      {children}
    </ReactMarkdown>
  );
}
