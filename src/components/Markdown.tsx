// Tiny, safe Markdown renderer for CMS content: headings (##, ###), bullet/numbered lists,
// paragraphs, **bold** and [links](url). Produces React elements, never raw HTML.
import Link from 'next/link';
import { Fragment } from 'react';

function inline(text: string, key: string) {
  const parts: React.ReactNode[] = [];
  const re = /(\*\*[^*]+\*\*|\[[^\]]+\]\([^)\s]+\))/g;
  let last = 0;
  let m: RegExpExecArray | null;
  let i = 0;
  while ((m = re.exec(text))) {
    if (m.index > last) parts.push(text.slice(last, m.index));
    const tok = m[0];
    if (tok.startsWith('**')) parts.push(<strong key={`${key}-${i++}`}>{tok.slice(2, -2)}</strong>);
    else {
      const [, label, href] = tok.match(/\[([^\]]+)\]\(([^)]+)\)/)!;
      const safe = /^(https?:\/\/|\/|mailto:)/.test(href) ? href : '#';
      parts.push(safe.startsWith('/') ? <Link key={`${key}-${i++}`} href={safe}>{label}</Link> : <a key={`${key}-${i++}`} href={safe} rel="noopener">{label}</a>);
    }
    last = m.index + tok.length;
  }
  if (last < text.length) parts.push(text.slice(last));
  return parts;
}

export function Markdown({ source }: { source: string }) {
  const blocks = source.replace(/\r\n/g, '\n').split(/\n{2,}/);
  return (
    <div className="prose">
      {blocks.map((block, bi) => {
        const lines = block.split('\n').filter(Boolean);
        if (!lines.length) return null;
        const k = `b${bi}`;
        if (lines[0].startsWith('### ')) return <h3 key={k}>{lines[0].slice(4)}</h3>;
        if (lines[0].startsWith('## ')) {
          const rest = lines.slice(1);
          return (
            <Fragment key={k}>
              <h2>{lines[0].slice(3)}</h2>
              {rest.length > 0 && <Markdown source={rest.join('\n')} />}
            </Fragment>
          );
        }
        if (lines.every((l) => /^[-*] /.test(l))) return <ul key={k}>{lines.map((l, i) => <li key={i}>{inline(l.slice(2), `${k}-${i}`)}</li>)}</ul>;
        if (lines.every((l) => /^\d+\. /.test(l))) return <ol key={k}>{lines.map((l, i) => <li key={i}>{inline(l.replace(/^\d+\. /, ''), `${k}-${i}`)}</li>)}</ol>;
        return <p key={k}>{inline(lines.join(' '), k)}</p>;
      })}
    </div>
  );
}
