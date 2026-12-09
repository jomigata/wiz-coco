import type { PrimaryEgoRow, PrimaryReadout, PrimaryValidityRow } from '@/lib/egoOkPrimaryReadout/build';
import type { BookletValidityStatus } from '@/lib/egoOkClientBooklet/types';

const CSS = `
.primary-readout {
  --paper: #101826;
  --ink: #e7eef8;
  --muted: #a9b7cb;
  --line: rgba(255,255,255,.12);
  --box: #182338;
  --accent: #7dd3fc;
  color: var(--ink);
}
.primary-readout .sheet {
  background: var(--paper);
  border: 1px solid var(--line);
  border-radius: 16px;
  padding: 1.15rem 1.1rem 1rem;
  margin: 0 auto 0.9rem;
  max-width: 52rem;
  break-inside: avoid;
}
.primary-readout h2 { margin: 0.15rem 0 0.55rem; font-size: 1.15rem; }
.primary-readout .kicker { color: var(--accent); font-size: 0.72rem; letter-spacing: 0.12em; font-weight: 700; }
.primary-readout .lead { margin: 0 0 0.7rem; color: var(--muted); font-size: 0.88rem; line-height: 1.5; }
.primary-readout table { width: 100%; border-collapse: collapse; font-size: 0.78rem; }
.primary-readout th, .primary-readout td { border-bottom: 1px solid var(--line); text-align: left; padding: 0.38rem 0.28rem; vertical-align: top; }
.primary-readout th { color: var(--muted); font-weight: 650; }
.primary-readout table.tight th, .primary-readout table.tight td:not(:last-child) { white-space: nowrap; }
.primary-readout .tag { font-weight: 700; }
.primary-readout .tag-normal { color: #34d399; }
.primary-readout .tag-caution { color: #fbbf24; }
.primary-readout .tag-invalid { color: #fb7185; }
.primary-readout .vbars { display: grid; grid-template-columns: repeat(5, minmax(0,1fr)); gap: 0.4rem; align-items: end; margin: 0.4rem 0 0.85rem; }
.primary-readout .vcol { display: flex; flex-direction: column; align-items: center; justify-content: flex-end; }
.primary-readout .vtrack { height: 6.4rem; width: 100%; max-width: 2.2rem; background: rgba(255,255,255,.08); border-radius: 999px; display: flex; align-items: flex-end; overflow: hidden; }
.primary-readout .vfill { width: 100%; min-height: 0.35rem; background: #7dd3fc; border-radius: 999px; }
.primary-readout .vlabel { margin-top: 0.25rem; font-size: 0.7rem; color: var(--muted); text-align: center; }
.primary-readout .stack-row { display: grid; grid-template-columns: 2.2rem 1fr 4.5rem; gap: 0.4rem; align-items: center; margin: 0.28rem 0; font-size: 0.75rem; }
.primary-readout .stack-track { display: flex; height: 0.65rem; border-radius: 999px; overflow: hidden; background: rgba(255,255,255,.08); }
.primary-readout .neg { background: #fb923c; }
.primary-readout .pos { background: #38bdf8; }
.primary-readout .quad { display: grid; grid-template-columns: 1fr 1fr; gap: 0.4rem; margin-bottom: 0.7rem; }
.primary-readout .quad div { border: 1px solid var(--line); border-radius: 12px; padding: 0.55rem 0.65rem; background: var(--box); font-size: 0.82rem; }
.primary-readout .quad .on { box-shadow: inset 0 0 0 2px #f9a8d4; }
.primary-readout .bars { margin: 0.2rem 0 0.6rem; }
.primary-readout .bar { display: grid; grid-template-columns: 6.5rem 1fr 2.2rem; gap: 0.35rem; align-items: center; font-size: 0.75rem; margin: 0.2rem 0; }
.primary-readout .track { height: 0.45rem; background: rgba(255,255,255,.08); border-radius: 999px; overflow: hidden; }
.primary-readout .fill { height: 100%; background: #34d399; }
.primary-readout ul.limits { margin: 0; padding-left: 1.1rem; color: var(--muted); font-size: 0.8rem; line-height: 1.45; }
@media print {
  .primary-readout {
    --paper: #fff; --ink: #1c1917; --muted: #44403c; --line: #e7e5e4; --box: #fafaf9; --accent: #0369a1;
  }
  .no-print { display: none !important; }
  body * { visibility: hidden; }
  .primary-readout, .primary-readout * { visibility: visible; }
  .primary-readout { position: absolute; left: 0; top: 0; width: 100%; background: #fff !important; }
  .primary-readout .sheet { box-shadow: none; border: none; border-radius: 0; max-width: none; break-after: page; page-break-after: always; }
  .primary-readout .sheet:last-child { break-after: auto; page-break-after: auto; }
  .primary-readout .vtrack, .primary-readout .stack-track, .primary-readout .track { background: #e7e5e4; }
  @page { size: A4; margin: 12mm; }
}
`;

function statusClass(status: BookletValidityStatus): string {
  return `tag tag-${status}`;
}

function statusKo(status: BookletValidityStatus): string {
  if (status === 'invalid') return '무효';
  if (status === 'caution') return '주의';
  return '정상';
}

function ProfileBars({ rows }: { rows: PrimaryEgoRow[] }) {
  return (
    <div className="vbars" aria-label="이고그램 프로파일">
      {rows.map((row) => (
        <div className="vcol" key={row.id}>
          <span>{row.raw}</span>
          <span className="vtrack">
            <span className="vfill" style={{ height: `${Math.max(8, row.slot)}%` }} />
          </span>
          <span className="vlabel">
            {row.id}
            <br />
            {row.level}/{row.plusDigit}
          </span>
        </div>
      ))}
    </div>
  );
}

function ValidityTable({ rows }: { rows: PrimaryValidityRow[] }) {
  return (
    <table className="tight">
      <thead>
        <tr>
          <th>척도</th>
          <th>수치</th>
          <th>절단</th>
          <th>판정</th>
          <th>1차 읽기</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => (
          <tr key={row.code}>
            <td>
              {row.code} {row.name}
            </td>
            <td>{row.value}</td>
            <td>{row.cut}</td>
            <td className={statusClass(row.status)}>{statusKo(row.status)}</td>
            <td>{row.read}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export default function EgoOkPrimaryReadout({ readout }: { readout: PrimaryReadout }) {
  const { profile, egoRows } = readout;
  const ok = profile.ok;
  const selfOk = ok.selfPlus >= ok.selfMinus;
  const otherOk = ok.otherPlus >= ok.otherMinus;
  const quad = [
    { id: 'pp', on: selfOk && otherOk, title: 'I+ U+', text: '자기긍정 · 타인긍정' },
    { id: 'pn', on: selfOk && !otherOk, title: 'I+ U−', text: '자기긍정 · 타인부정' },
    { id: 'np', on: !selfOk && otherOk, title: 'I− U+', text: '자기부정 · 타인긍정' },
    { id: 'nn', on: !selfOk && !otherOk, title: 'I− U−', text: '자기부정 · 타인부정' },
  ];

  return (
    <article className="primary-readout">
      <style>{CSS}</style>
      <section className="sheet">
        <p className="kicker">1차 판독 · {profile.clientName} · {profile.reportDate}</p>
        <h2>종합 타당도</h2>
        <p className="lead">{readout.trustLine} 출처 {profile.sourceLabel}.</p>
        <ValidityTable rows={readout.validityRows} />
      </section>

      <section className="sheet">
        <p className="kicker">이고그램 · 합계 10~50 · 막대 높이는 척도 위치</p>
        <h2>CP · NP · A · FC · AC</h2>
        <ProfileBars rows={egoRows} />
        <p className="lead">막대 높이는 합계의 척도 위치이고, 아래 글자는 243패턴 / 243+ 단계입니다. 가로 막대는 주황이 부정, 하늘이 긍정 문항 합입니다.</p>
        {egoRows.map((row) => {
          const total = Math.max(row.positive + row.negative, 1);
          return (
            <div className="stack-row" key={row.id}>
              <span>{row.id}</span>
              <span className="stack-track" aria-hidden>
                <span className="neg" style={{ width: `${(row.negative / total) * 100}%` }} />
                <span className="pos" style={{ width: `${(row.positive / total) * 100}%` }} />
              </span>
              <span>
                {row.negative}/{row.positive}
              </span>
            </div>
          );
        })}
        <table>
          <thead>
            <tr>
              <th>척도</th>
              <th>합</th>
              <th>위치</th>
              <th>구간</th>
              <th>243</th>
              <th>243+</th>
              <th>긍정</th>
              <th>부정</th>
              <th>부정%</th>
            </tr>
          </thead>
          <tbody>
            {egoRows.map((row) => (
              <tr key={row.id}>
                <td>{row.id}</td>
                <td>{row.raw}</td>
                <td>{row.slot}</td>
                <td>{row.band}</td>
                <td>{row.level}</td>
                <td>
                  {row.plusDigit} {row.plusLabel}
                </td>
                <td>{row.positive}</td>
                <td>{row.negative}</td>
                <td>{row.negPercent}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="sheet">
        <p className="kicker">오케이그램 · I± 자기 · U± 타인</p>
        <h2>OK 좌표</h2>
        <div className="quad">
          {quad.map((cell) => (
            <div className={cell.on ? 'on' : ''} key={cell.id}>
              <strong>{cell.on ? '● ' : ''}{cell.title}</strong>
              <div>{cell.text}</div>
            </div>
          ))}
        </div>
        <div className="bars">
          {[
            ['I+ 자기긍정', ok.selfPlus],
            ['I− 자기부정', ok.selfMinus],
            ['U+ 타인긍정', ok.otherPlus],
            ['U− 타인부정', ok.otherMinus],
          ].map(([label, value]) => (
            <div className="bar" key={String(label)}>
              <span>{label}</span>
              <span className="track">
                <span className="fill" style={{ width: `${Math.max(8, slotOfNumber(Number(value)))}%` }} />
              </span>
              <span>{value}</span>
            </div>
          ))}
        </div>
        <p className="lead">현재 표기: {ok.position}. 상위 이고 {readout.loudId} · 하위 이고 {readout.quietId}.</p>
      </section>

      <section className="sheet">
        <p className="kicker">결과 · 원인 · 간략 개입</p>
        <h2>핵심 소견</h2>
        <table>
          <thead>
            <tr>
              <th>영역</th>
              <th>결과</th>
              <th>원인</th>
              <th>개입 초점</th>
            </tr>
          </thead>
          <tbody>
            {readout.findings.map((row) => (
              <tr key={row.area}>
                <td>{row.area}</td>
                <td>{row.result}</td>
                <td>{row.cause}</td>
                <td>{row.brief}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="sheet">
        <p className="kicker">참조 · 1차 해석 한계</p>
        <h2>기준과 한계</h2>
        <ul className="limits">
          {readout.limits.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
      </section>
    </article>
  );
}

function slotOfNumber(raw: number): number {
  const clamped = Math.min(50, Math.max(10, raw));
  return Math.round(((clamped - 10) / 40) * 100);
}
