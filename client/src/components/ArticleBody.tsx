import type { ReactNode } from 'react';

type Block = { t: 'h'; x: string } | { t: 'p'; x: string } | { t: 'ul'; x: string[] };

/** Turns the plain text written in the admin panel into blocks: "## Heading", "- bullet" and normal paragraphs. */
function parse(text: string): Block[] {
  const out: Block[] = [];
  let para: string[] = [];
  let list: string[] | null = null;
  const flush = () => {
    if (para.length) { out.push({ t: 'p', x: para.join(' ') }); para = []; }
    if (list) { out.push({ t: 'ul', x: list }); list = null; }
  };
  for (const raw of text.replace(/\r/g, '').split('\n')) {
    const l = raw.trim();
    if (!l) { flush(); continue; }
    if (l.startsWith('## ')) { flush(); out.push({ t: 'h', x: l.slice(3) }); continue; }
    if (l.startsWith('- ')) {
      if (para.length) { out.push({ t: 'p', x: para.join(' ') }); para = []; }
      (list ??= []).push(l.slice(2));
      continue;
    }
    if (list) { out.push({ t: 'ul', x: list }); list = null; }
    para.push(l);
  }
  flush();
  return out;
}

export const readingMinutes = (text: string) => Math.max(1, Math.round(text.split(/\s+/).filter(Boolean).length / 200));

export function ArticleBody({ text }: { text: string }) {
  const nodes: ReactNode[] = parse(text).map((b, i) =>
    b.t === 'h' ? <h2 key={i} className="font-display pt-4 text-xl text-forest-deep md:text-2xl">{b.x}</h2>
    : b.t === 'ul' ? <ul key={i} className="ml-5 list-disc space-y-1.5 marker:text-coral">{b.x.map((li, j) => <li key={j}>{li}</li>)}</ul>
    : <p key={i}>{b.x}</p>);
  return <div className="space-y-4 text-base leading-[1.75] text-foreground/80">{nodes}</div>;
}
