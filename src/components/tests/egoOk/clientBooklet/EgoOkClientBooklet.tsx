import type { BookletBlock, ClientBooklet } from '@/lib/egoOkClientBooklet/types';

const PRINT_CSS = `
.ego-client-book {
  --paper: #101826;
  --ink: #e7eef8;
  --muted: #a9b7cb;
  --line: rgba(255, 255, 255, 0.12);
  --box: #182338;
  --accent: #f9a8d4;
  --track: rgba(255, 255, 255, 0.08);
  --fill: #7dd3fc;
  color: var(--ink);
}
.ego-client-book .book-page {
  background: var(--paper);
  border: 1px solid var(--line);
  border-radius: 18px;
  padding: 1.5rem 1.35rem 1.2rem;
  margin: 0 auto 1.25rem;
  max-width: 46rem;
  box-shadow: 0 16px 40px rgba(0, 0, 0, 0.28);
}
.ego-client-book .book-kicker {
  color: var(--accent);
  font-size: 0.72rem;
  letter-spacing: 0.14em;
  font-weight: 700;
}
.ego-client-book .book-title {
  margin: 0.35rem 0 0.9rem;
  font-size: 1.35rem;
  line-height: 1.35;
  font-weight: 750;
}
.ego-client-book .book-p,
.ego-client-book .book-box,
.ego-client-book .book-check,
.ego-client-book .book-bars,
.ego-client-book .book-write {
  color: var(--ink);
  font-size: 0.95rem;
  line-height: 1.7;
}
.ego-client-book .book-p { margin: 0 0 0.75rem; }
.ego-client-book .book-box,
.ego-client-book .book-check,
.ego-client-book .book-bars,
.ego-client-book .book-write {
  background: var(--box);
  border: 1px solid var(--line);
  border-radius: 14px;
  padding: 0.85rem 0.95rem;
  margin: 0 0 0.75rem;
  break-inside: avoid;
}
.ego-client-book .book-box h3,
.ego-client-book .book-check h3,
.ego-client-book .book-bars h3,
.ego-client-book .book-write h3 {
  margin: 0 0 0.4rem;
  font-size: 0.82rem;
  letter-spacing: 0.04em;
  color: var(--accent);
}
.ego-client-book .book-box li,
.ego-client-book .book-check li { margin: 0.2rem 0; }
.ego-client-book .book-muted { color: var(--muted); font-size: 0.8rem; }
.ego-client-book .book-foot {
  display: flex;
  justify-content: space-between;
  margin-top: 0.4rem;
  color: var(--muted);
  font-size: 0.72rem;
}
.ego-client-book .bar-row { display: grid; grid-template-columns: 9.5rem 1fr auto; gap: 0.45rem; align-items: center; margin: 0.28rem 0; }
.ego-client-book .bar-track { height: 0.45rem; border-radius: 999px; background: var(--track); overflow: hidden; }
.ego-client-book .bar-fill { height: 100%; background: var(--fill); }
.ego-client-book .write-line { border-bottom: 1px solid var(--line); height: 1.55rem; }
@media print {
  .ego-client-book {
    --paper: #ffffff;
    --ink: #1c1917;
    --muted: #57534e;
    --line: #e7e5e4;
    --box: #fafaf9;
    --accent: #9d174d;
    --track: #e7e5e4;
    --fill: #0f766e;
  }
  .no-print { display: none !important; }
  body * { visibility: hidden; }
  .ego-client-book, .ego-client-book * { visibility: visible; }
  .ego-client-book {
    position: absolute;
    left: 0;
    top: 0;
    width: 100%;
    background: #fff !important;
  }
  .ego-client-book .book-page {
    box-shadow: none;
    border: none;
    border-radius: 0;
    max-width: none;
    margin: 0;
    padding: 0 0 8mm;
    break-after: page;
    page-break-after: always;
  }
  .ego-client-book .book-page:last-child {
    break-after: auto;
    page-break-after: auto;
  }
  @page { size: A4; margin: 14mm; }
}
`;

function BlockView({ block }: { block: BookletBlock }) {
  if (block.type === 'p') return <p className="book-p">{block.text}</p>;
  if (block.type === 'box') {
    return (
      <section className="book-box">
        <h3>{block.title}</h3>
        <ul>
          {block.lines.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
      </section>
    );
  }
  if (block.type === 'checks') {
    return (
      <section className="book-check">
        <h3>{block.title}</h3>
        <ul>
          {block.items.map((item) => (
            <li key={item}>☐ {item}</li>
          ))}
        </ul>
      </section>
    );
  }
  if (block.type === 'bars') {
    return (
      <section className="book-bars">
        <h3>{block.title}</h3>
        {block.items.map((item) => (
          <div className="bar-row" key={item.label}>
            <span>{item.label}</span>
            <span className="bar-track" aria-hidden>
              <span className="bar-fill" style={{ width: `${Math.min(100, (item.value / item.max) * 100)}%` }} />
            </span>
            <span>{item.value}</span>
          </div>
        ))}
      </section>
    );
  }
  return (
    <section className="book-write">
      <h3>{block.title}</h3>
      <p className="book-muted">{block.hint}</p>
      {Array.from({ length: block.rows }, (_, index) => (
        <div className="write-line" key={index} />
      ))}
    </section>
  );
}

export default function EgoOkClientBooklet({ booklet }: { booklet: ClientBooklet }) {
  const { profile, pages } = booklet;
  return (
    <article className="ego-client-book">
      <style>{PRINT_CSS}</style>
      {pages.map((page) => (
        <section className="book-page" key={page.no} aria-label={`${page.no}쪽 ${page.title}`}>
          <p className="book-kicker">
            {page.chapter} · {profile.clientName}
          </p>
          <h2 className="book-title">{page.title}</h2>
          {page.blocks.map((block, index) => (
            <BlockView key={`${page.no}-${index}`} block={block} />
          ))}
          <footer className="book-foot">
            <span>이고-오케이 마음 지도</span>
            <span>
              {page.no} / {pages.length}
            </span>
          </footer>
        </section>
      ))}
    </article>
  );
}
