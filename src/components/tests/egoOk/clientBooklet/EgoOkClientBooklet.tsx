'use client';

import type { BookletBlock, BookletScaleId, ClientBooklet, ClientBookletProfile } from '@/lib/egoOkClientBooklet/types';
import { plus243StageExponentGlyph, rawScoreToPlus243Tier, type Plus243Stage } from '@/lib/egogram243Plus';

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
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 0.55rem 0.75rem;
  margin: 0.35rem 0 0.9rem;
  font-size: 1.35rem;
  line-height: 1.35;
  font-weight: 750;
}
.ego-client-book .book-plus {
  display: inline-flex;
  align-items: center;
  gap: 1px; /* Plus243Display PLUS243_CODE_LETTER_GAP_CLASS (gap-px) */
  padding: 0.22rem 0.42rem 0.28rem;
  border-radius: 10px;
  background: rgba(255,255,255,0.08);
  box-shadow: inset 0 1px 0 rgba(255,255,255,.14), 0 2px 0 rgba(0,0,0,.28);
}
.ego-client-book .book-plus-cell {
  position: relative;
  box-sizing: border-box;
  width: 1.55rem;
  height: 1.45rem;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: transparent;
  color: rgba(231,238,248,.62);
  font-size: 1.05rem;
  font-weight: 750;
  line-height: 1;
}
.ego-client-book .book-plus-exp {
  position: absolute;
  top: -0.02rem;
  right: -0.02rem;
  color: #fff;
  font-size: 0.78rem;
  font-weight: 900;
  line-height: 1;
  opacity: 1;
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
.ego-client-book .book-note {
  margin: 0 0 0.8rem;
  font-size: 1rem;
  line-height: 1.55;
  font-weight: 650;
}
.ego-client-book .book-note.meta {
  margin: 0 0 0.55rem;
  color: var(--muted);
  font-size: 0.78rem;
  font-weight: 550;
  line-height: 1.4;
}
.ego-client-book .stat-grid,
.ego-client-book .light-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 0.45rem; margin: 0 0 0.75rem; }
.ego-client-book .stat-card,
.ego-client-book .light-card,
.ego-client-book .quad-cell {
  background: var(--box);
  border: 1px solid var(--line);
  border-radius: 12px;
  padding: 0.65rem 0.75rem;
  break-inside: avoid;
}
.ego-client-book .stat-card span,
.ego-client-book .light-card span { display: block; color: var(--muted); font-size: 0.72rem; }
.ego-client-book .stat-card strong { font-size: 0.98rem; font-weight: 700; }
.ego-client-book .lamp {
  width: 0.65rem; height: 0.65rem; border-radius: 999px; display: inline-block; margin-right: 0.35rem;
}
.ego-client-book .lamp-normal { background: #34d399; }
.ego-client-book .lamp-caution { background: #fbbf24; }
.ego-client-book .lamp-invalid { background: #fb7185; }
.ego-client-book .vbars {
  display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 0.45rem;
  align-items: end; height: 9.5rem; margin: 0 0 0.85rem; padding: 0.4rem 0.2rem 0;
}
.ego-client-book .vcol { display: flex; flex-direction: column; align-items: center; height: 100%; }
.ego-client-book .vscore { font-size: 0.75rem; font-weight: 700; margin-bottom: 0.2rem; }
.ego-client-book .vtrack {
  flex: 1; width: 100%; max-width: 2.4rem; background: var(--track); border-radius: 999px;
  display: flex; align-items: flex-end; overflow: hidden;
}
.ego-client-book .vfill { width: 100%; border-radius: 999px; background: var(--mark, var(--fill)); min-height: 4px; }
.ego-client-book .vlabel { margin-top: 0.3rem; font-size: 0.72rem; color: var(--muted); text-align: center; }
.ego-client-book .tone-rose { --mark: #fb7185; }
.ego-client-book .tone-green { --mark: #34d399; }
.ego-client-book .tone-sky { --mark: #7dd3fc; }
.ego-client-book .tone-amber { --mark: #fbbf24; }
.ego-client-book .tone-violet { --mark: #c4b5fd; }
.ego-client-book .versus { margin: 0 0 0.75rem; }
.ego-client-book .versus .book-bars { margin-bottom: 0.35rem; }
.ego-client-book .versus p { margin: 0; color: var(--muted); font-size: 0.85rem; }
.ego-client-book .quad { display: grid; grid-template-columns: 1fr 1fr; gap: 0.45rem; margin: 0 0 0.75rem; }
.ego-client-book .quad-cell.on { box-shadow: inset 0 0 0 2px var(--accent); }
.ego-client-book .quad-cell b { display: block; font-size: 0.92rem; }
.ego-client-book .meter-cap { margin: 0.35rem 0 0; color: var(--muted); font-size: 0.85rem; }
.ego-client-book .dual { display: grid; grid-template-columns: 1fr 1fr; gap: 0.5rem; margin: 0 0 0.75rem; }
.ego-client-book .dual article {
  background: var(--box); border: 1px solid var(--line); border-radius: 12px; padding: 0.7rem 0.75rem; break-inside: avoid;
}
.ego-client-book .dual .for-client { box-shadow: inset 3px 0 0 #fb7185; }
.ego-client-book .dual .for-counsel { box-shadow: inset 3px 0 0 #7dd3fc; }
.ego-client-book .dual em { display: block; font-style: normal; font-size: 0.68rem; letter-spacing: 0.08em; font-weight: 700; margin-bottom: 0.25rem; }
.ego-client-book .for-client em { color: #fb7185; }
.ego-client-book .for-counsel em { color: #7dd3fc; }
.ego-client-book .dual p { margin: 0; font-size: 0.84rem; line-height: 1.5; word-break: keep-all; }
.ego-client-book .stack { margin: 0 0 0.75rem; }
.ego-client-book .stack-row { display: grid; grid-template-columns: 4.2rem 1fr auto; gap: 0.4rem; align-items: center; margin: 0.35rem 0; font-size: 0.78rem; }
.ego-client-book .stack-track { display: flex; height: 0.7rem; border-radius: 999px; overflow: hidden; background: var(--track); }
.ego-client-book .stack-pos { background: #7dd3fc; }
.ego-client-book .stack-neg { background: #fb923c; }
.ego-client-book .stack-key { color: var(--muted); font-size: 0.75rem; margin: 0 0 0.35rem; }
.ego-client-book .terms { width: 100%; border-collapse: collapse; margin: 0 0 0.75rem; font-size: 0.78rem; }
.ego-client-book .terms th, .ego-client-book .terms td { border-bottom: 1px solid var(--line); text-align: left; padding: 0.35rem 0.3rem; vertical-align: top; }
.ego-client-book .terms th { color: var(--muted); font-weight: 650; }
.ego-client-book .glance {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  grid-template-rows: auto minmax(8.4rem, 1fr) auto auto;
  column-gap: 0.85rem;
  margin: 0 0 0.75rem;
  align-items: stretch;
}
.ego-client-book .glance-values {
  grid-column: 1;
  grid-row: 1 / 5;
  display: flex;
  flex-direction: column;
  min-height: 0;
  padding-bottom: 0.2rem;
}
.ego-client-book .glance-gap { flex: 0 0 0.85rem; }
.ego-client-book .glance-fact,
.ego-client-book .glance-score {
  flex: 1 1 0;
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  gap: 0.4rem;
  align-items: center;
  min-height: 0;
  padding: 0;
  border-bottom: 1px solid var(--line);
}
.ego-client-book .glance-fact {
  font-size: 0.8rem;
}
.ego-client-book .glance-fact span { color: var(--muted); }
.ego-client-book .glance-fact b { font-weight: 750; text-align: right; }
.ego-client-book .validity-chip { display: inline-block; min-width: 2.6rem; padding: 0.12rem 0.45rem; border-radius: 7px; text-align: center; font-weight: 800; }
.ego-client-book .validity-normal { background: #34d399; color: #052e16; }
.ego-client-book .validity-caution { background: #fbbf24; color: #422006; }
.ego-client-book .validity-invalid { background: #fb7185; color: #fff; }
.ego-client-book .energy-a { color: #fb7185; }
.ego-client-book .energy-b { color: #7dd3fc; }
.ego-client-book .energy-c { color: #facc15; }
.ego-client-book .glance-score { font-size: 0.72rem; }
.ego-client-book .glance-score b { font-weight: 750; text-align: right; }
.ego-client-book .energy-dot { width: 0.45rem; height: 0.45rem; border-radius: 999px; display: inline-block; margin-right: 0.35rem; }
.ego-client-book .glance-chart {
  grid-column: 2;
  grid-row: 1 / 5;
  display: grid;
  grid-template-rows: subgrid;
  background: var(--box);
  border: 1px solid var(--line);
  border-radius: 14px;
  padding: 0.7rem 0.8rem 0.55rem;
}
.ego-client-book .shape-name { margin: 0; font-size: 1.2rem; font-weight: 750; letter-spacing: 0.02em; align-self: end; }
.ego-client-book .shape-plot { position: relative; height: 100%; min-height: 8.4rem; display: flex; align-items: flex-end; gap: 0.35rem; }
.ego-client-book .shape-col { position: relative; flex: 1; height: 100%; }
.ego-client-book .shape-bar,
.ego-client-book .shape-shadow { position: absolute; bottom: 0; min-height: 4px; border-radius: 2px 2px 0 0; }
.ego-client-book .shape-bar { left: 0; width: 68%; z-index: 2; }
.ego-client-book .shape-shadow { left: 24%; width: 68%; z-index: 1; bottom: 5px; background: #94a3b8; }
.ego-client-book .band-A { background: #fb7185; }
.ego-client-book .band-B { background: #7dd3fc; }
.ego-client-book .band-C { background: #facc15; }
.ego-client-book .shape-labels { display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); margin-top: 0.28rem; }
.ego-client-book .shape-labels span { text-align: center; color: var(--muted); font-size: 0.68rem; white-space: nowrap; }
.ego-client-book .shape-plain { margin: 0.45rem 0 0; color: var(--muted); font-size: 0.72rem; line-height: 1.45; text-align: center; word-break: keep-all; }
@media (max-width: 640px) {
  .ego-client-book .dual { grid-template-columns: 1fr; }
  .ego-client-book .glance { grid-template-columns: 1fr; grid-template-rows: auto; }
  .ego-client-book .glance-values,
  .ego-client-book .glance-chart { grid-column: auto; grid-row: auto; }
  .ego-client-book .glance-chart { display: block; }
  .ego-client-book .shape-plot { height: 9.2rem; }
}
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
  .ego-client-book .tone-rose { --mark: #e11d48; }
  .ego-client-book .tone-green { --mark: #059669; }
  .ego-client-book .tone-sky { --mark: #0369a1; }
  .ego-client-book .tone-amber { --mark: #b45309; }
  .ego-client-book .tone-violet { --mark: #6d28d9; }
  .ego-client-book .book-plus { background: #f5f5f4; box-shadow: inset 0 1px 0 #fff; }
  .ego-client-book .book-plus-cell { color: rgba(28,25,23,.55); }
  .ego-client-book .book-plus-exp { color: #1c1917; }
  .ego-client-book .validity-normal { background: #059669; color: #fff; }
  .ego-client-book .validity-caution { background: #d97706; color: #fff; }
  .ego-client-book .validity-invalid { background: #e11d48; color: #fff; }
  .ego-client-book .energy-a { color: #db2777; }
  .ego-client-book .energy-b { color: #0369a1; }
  .ego-client-book .energy-c { color: #a16207; }
  .ego-client-book .for-client em { color: #be123c; }
  .ego-client-book .for-counsel em { color: #0369a1; }
  .ego-client-book .stack-pos { background: #0284c7; }
  .ego-client-book .stack-neg { background: #ea580c; }
  .ego-client-book .band-A { background: #db2777; }
  .ego-client-book .band-B { background: #0284c7; }
  .ego-client-book .band-C { background: #ca8a04; }
  .ego-client-book .shape-shadow { background: #a8a29e; }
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

function widthOf(value: number, max: number): string {
  return `${Math.max(4, Math.min(100, (value / max) * 100))}%`;
}

function heightOf(value: number, max: number): string {
  return `${Math.max(6, Math.min(100, (value / max) * 100))}%`;
}

function skylinePercent(value: number): number {
  const clamped = Math.min(50, Math.max(10, value));
  return ((clamped - 10) / 40) * 100;
}

function GlanceChart({
  scores,
  title,
}: {
  scores: { label: string; axis: string; value: number; band: 'A' | 'B' | 'C'; okValue: number | null }[];
  title: string;
}) {
  return (
    <div className="glance-chart">
      <p className="shape-name">{title}</p>
      <div className="shape-plot" aria-label={title}>
        {scores.map((item) => (
          <span className="shape-col" key={item.label}>
            {item.okValue != null ? (
              <span
                className="shape-shadow"
                style={{ height: `${Math.max(4, skylinePercent(item.okValue))}%` }}
              />
            ) : null}
            <span className={`shape-bar band-${item.band}`} style={{ height: `${Math.max(6, skylinePercent(item.value))}%` }} />
          </span>
        ))}
      </div>
      <div className="shape-labels">
        {scores.map((item) => (
          <span key={item.label}>{item.axis}</span>
        ))}
      </div>
      <p className="shape-plain">(앞)막대그래프 : [이고그램]  ,  (뒤)막대그래프 : [오케이그램]</p>
    </div>
  );
}

function HBars({
  title,
  items,
}: {
  title?: string;
  items: { label: string; value: number; max: number; tone: string }[];
}) {
  return (
    <section className="book-bars">
      {title ? <h3>{title}</h3> : null}
      {items.map((item) => (
        <div className="bar-row" key={item.label}>
          <span>{item.label}</span>
          <span className="bar-track" aria-hidden>
            <span className={`bar-fill tone-${item.tone}`} style={{ width: widthOf(item.value, item.max), background: 'var(--mark)' }} />
          </span>
          <span>{item.value}</span>
        </div>
      ))}
    </section>
  );
}

function BlockView({ block }: { block: BookletBlock }) {
  if (block.type === 'p') return <p className="book-p">{block.text}</p>;
  if (block.type === 'note') {
    return <p className={block.variant === 'meta' ? 'book-note meta' : 'book-note'}>{block.text}</p>;
  }
  if (block.type === 'stats') {
    return (
      <div className="stat-grid">
        {block.items.map((item) => (
          <div className="stat-card" key={item.label}>
            <span>{item.label}</span>
            <strong>{item.value}</strong>
          </div>
        ))}
      </div>
    );
  }
  if (block.type === 'lights') {
    return (
      <div className="light-grid">
        {block.items.map((item) => (
          <div className="light-card" key={item.label}>
            <strong>
              <i className={`lamp lamp-${item.status}`} aria-hidden />
              {item.label}
            </strong>
            <span>{item.status === 'normal' ? '안정' : item.status === 'caution' ? '살펴보기' : '다시 확인'}</span>
          </div>
        ))}
      </div>
    );
  }
  if (block.type === 'glance') {
    return (
      <div className="glance">
        <div className="glance-values">
          {block.facts.map((item) => (
            <div className="glance-fact" key={item.label}>
              <span>{item.label}</span>
              {item.tone ? <b className={`validity-chip validity-${item.tone}`}>{item.value}</b> : <b>{item.value}</b>}
            </div>
          ))}
          <div className="glance-gap" aria-hidden />
          {block.scores.map((item) => (
            <div className="glance-score" key={item.label}>
              <span>
                <i className={`energy-dot band-${item.band}`} aria-hidden />
                {item.label}
              </span>
              <b className={`energy-${item.band.toLowerCase()}`}>{item.energy}</b>
            </div>
          ))}
        </div>
        <GlanceChart scores={block.scores} title={block.title} />
      </div>
    );
  }
  if (block.type === 'vbars') {
    return (
      <div className="vbars" aria-label="세로 막대">
        {block.items.map((item) => (
          <div className="vcol" key={item.label}>
            <span className="vscore">{item.value}</span>
            <span className="vtrack">
              <span className={`vfill tone-${item.tone}`} style={{ height: heightOf(item.value, item.max) }} />
            </span>
            <span className="vlabel">{item.label}</span>
          </div>
        ))}
      </div>
    );
  }
  if (block.type === 'hbars') return <HBars title={block.title} items={block.items} />;
  if (block.type === 'versus') {
    return (
      <div className="versus">
        <HBars
          items={[
            { label: block.leftLabel, value: block.leftValue, max: block.max, tone: 'rose' },
            { label: block.rightLabel, value: block.rightValue, max: block.max, tone: 'sky' },
          ]}
        />
        <p>{block.caption}</p>
      </div>
    );
  }
  if (block.type === 'quad') {
    const cells = [
      { id: 'pp', title: '나도 괜찮고 너도 괜찮다', hint: '자기긍정 · 타인긍정' },
      { id: 'pn', title: '나는 괜찮고 너는 어렵다', hint: '자기긍정 · 타인부정' },
      { id: 'np', title: '나는 어렵고 너는 괜찮다', hint: '자기부정 · 타인긍정' },
      { id: 'nn', title: '나도 너도 어렵다', hint: '자기부정 · 타인부정' },
    ] as const;
    return (
      <div className="quad">
        {cells.map((cell) => (
          <div className={`quad-cell${cell.id === block.active ? ' on' : ''}`} key={cell.id}>
            <b>{cell.id === block.active ? '● 이번 위치' : '○'}</b>
            <strong>{cell.title}</strong>
            <span className="book-muted">{cell.hint}</span>
          </div>
        ))}
      </div>
    );
  }
  if (block.type === 'dual') {
    return (
      <div className="dual">
        <article className="for-client">
          <em>{block.clientTitle ?? '내담자와 함께'}</em>
          <p>{block.client}</p>
        </article>
        <article className="for-counsel">
          <em>{block.counselorTitle ?? '상담 설명'}</em>
          <p>{block.counselor}</p>
        </article>
      </div>
    );
  }
  if (block.type === 'stack') {
    return (
      <div className="stack">
        <p className="stack-key">하늘 = 긍정 동의 · 주황 = 부정 동의 (각 5~25)</p>
        {block.items.map((item) => {
          const total = Math.max(item.positive + item.negative, 1);
          return (
            <div className="stack-row" key={item.label}>
              <span>{item.label}</span>
              <span className="stack-track" aria-hidden>
                <span className="stack-neg" style={{ width: `${(item.negative / total) * 100}%` }} />
                <span className="stack-pos" style={{ width: `${(item.positive / total) * 100}%` }} />
              </span>
              <span>
                {item.negative}/{item.positive}
              </span>
            </div>
          );
        })}
      </div>
    );
  }
  if (block.type === 'terms') {
    return (
      <table className="terms">
        <thead>
          <tr>
            <th>쉬운 말</th>
            <th>검사 용어</th>
            <th>이번 결과</th>
          </tr>
        </thead>
        <tbody>
          {block.rows.map((row) => (
            <tr key={row.easy}>
              <td>{row.easy}</td>
              <td>{row.pro}</td>
              <td>{row.now}</td>
            </tr>
          ))}
        </tbody>
      </table>
    );
  }
  if (block.type === 'meter') {
    return (
      <section className="book-bars">
        <HBars items={[{ label: block.label, value: block.value, max: block.max, tone: block.tone }]} />
        <p className="meter-cap">{block.caption}</p>
      </section>
    );
  }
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

const PLUS_ORDER: BookletScaleId[] = ['CP', 'NP', 'A', 'FC', 'AC'];

function glanceExponent(stage: Plus243Stage): '+' | '−' | '' {
  const glyph = plus243StageExponentGlyph(stage);
  if (glyph === 'plus') return '+';
  if (glyph === 'minus') return '−';
  return '';
}

function GlancePlusMark({ profile }: { profile: ClientBookletProfile }) {
  const cells = PLUS_ORDER.map((id) => {
    const tier = rawScoreToPlus243Tier(profile.scales.find((scale) => scale.id === id)?.raw ?? 0);
    const mark = glanceExponent(tier.stage);
    return { id, letter: tier.letter, mark };
  });
  const spoken = cells.map((cell) => `${cell.letter}${cell.mark}`).join('');
  return (
    <span className="book-plus" aria-label={`243+ ${spoken}`}>
      {cells.map((cell) => (
        <span className="book-plus-cell" key={cell.id}>
          {cell.letter}
          {cell.mark ? <sup className="book-plus-exp">{cell.mark}</sup> : null}
        </span>
      ))}
    </span>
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
          <h2 className="book-title">
            <span>{page.title}</span>
            {page.no === 1 ? <GlancePlusMark profile={profile} /> : null}
          </h2>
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
