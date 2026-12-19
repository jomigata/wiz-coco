'use client';

import type { HeartCrewMember, HeartCrewPropId } from '@/lib/egoOkHeartCrewScene';
import { HEART_CREW_DISPLAY_ORDER } from '@/lib/egoOkHeartCrewScene';
import { plus243StageDigitColor } from '@/lib/egogram243Plus';

const TAG_COLOR: Record<string, string> = {
  FC: '#ca8a04',
  CP: '#92400e',
  NP: '#e11d48',
  A: '#2563eb',
  AC: '#78716c',
};

function PropGlyph({ prop, x, y }: { prop: HeartCrewPropId; x: number; y: number }) {
  const common = { transform: `translate(${x},${y})` };
  switch (prop) {
    case 'thermos':
      return (
        <g {...common}>
          <rect x={-5} y={-14} width={10} height={18} rx={3} fill="#b45309" stroke="#78350f" strokeWidth={0.6} />
          <rect x={-3} y={-18} width={6} height={4} rx={1} fill="#d97706" />
          <path d="M0 -8 Q4 -4 0 0 Q-4 -4 0 -8" fill="none" stroke="#fef3c7" strokeWidth={0.8} opacity={0.7} />
        </g>
      );
    case 'lantern':
      return (
        <g {...common}>
          <rect x={-4} y={-6} width={8} height={10} rx={1.5} fill="#fde68a" stroke="#b45309" strokeWidth={0.5} />
          <ellipse cx={0} cy={-1} rx={3} ry={4} fill="#fbbf24" opacity={0.85} />
        </g>
      );
    case 'rulebook':
      return (
        <g {...common}>
          <rect x={-6} y={-10} width={12} height={14} rx={1} fill="#78350f" />
          <line x1={-2} y1={-6} x2={4} y2={-6} stroke="#fcd34d" strokeWidth={0.6} />
          <line x1={-2} y1={-2} x2={4} y2={-2} stroke="#fcd34d" strokeWidth={0.6} />
        </g>
      );
    case 'tablet':
      return (
        <g {...common}>
          <rect x={-7} y={-9} width={14} height={16} rx={2} fill="#334155" stroke="#94a3b8" strokeWidth={0.5} />
          <rect x={-5} y={-7} width={10} height={10} fill="#0ea5e9" opacity={0.35} />
        </g>
      );
    case 'sketchbook':
      return (
        <g {...common}>
          <rect x={-7} y={-5} width={14} height={10} rx={1} fill="#fef9c3" stroke="#ca8a04" strokeWidth={0.5} />
          <path d="M-4 0 L2 -3 L5 2" fill="none" stroke="#a16207" strokeWidth={0.7} />
        </g>
      );
    case 'blanket':
      return (
        <g {...common} opacity={0.9}>
          <path d="M-10 4 Q0 -2 10 4 L8 8 Q0 2 -8 8 Z" fill="#d6d3d1" stroke="#a8a29e" strokeWidth={0.4} />
        </g>
      );
    case 'hearts':
      return (
        <g {...common}>
          <text x={0} y={0} textAnchor="middle" fontSize={7} fill="#fb7185">
            ♥
          </text>
          <text x={6} y={-6} textAnchor="middle" fontSize={5} fill="#fda4af">
            ♥
          </text>
        </g>
      );
    case 'leaves':
      return (
        <g {...common}>
          <ellipse cx={-4} cy={0} rx={3} ry={5} fill="#4ade80" opacity={0.7} transform="rotate(-25)" />
          <ellipse cx={5} cy={-2} rx={2.5} ry={4} fill="#22c55e" opacity={0.6} transform="rotate(20)" />
        </g>
      );
    case 'folded-hands':
      return (
        <g {...common}>
          <path d="M-4 2 L0 -4 L4 2" fill="none" stroke="#e7e5e4" strokeWidth={1.2} strokeLinecap="round" />
        </g>
      );
    default:
      return null;
  }
}

function CrewFigure({ member, slotX }: { member: HeartCrewMember; slotX: number }) {
  const tag = TAG_COLOR[member.id] ?? '#64748b';
  const stageColor = plus243StageDigitColor(member.stage);
  const yLift = (member.platformLevel - 1) * 18;
  const x = slotX + member.xBias * 28;
  const baseY = 168 - yLift;
  const s = member.figureScale;
  const glow =
    member.role === 'lead' ? (
      <ellipse cx={x} cy={baseY - 42 * s} rx={34 * s} ry={48 * s} fill={tag} opacity={0.12} />
    ) : null;
  const skin = member.id === 'NP' || member.id === 'AC' ? '#fcd9c2' : '#e8c4a8';
  const outfit =
    member.id === 'FC'
      ? '#eab308'
      : member.id === 'CP'
        ? '#92400e'
        : member.id === 'NP'
          ? '#a8a29e'
          : member.id === 'A'
            ? '#d6d3d1'
            : '#1e3a5f';

  return (
    <g
      style={{ filter: `brightness(${member.luminance})` }}
      aria-label={`${member.code} ${member.scoreLine}`}
    >
      {glow}
      {/* 플랫폼 발판 */}
      <ellipse cx={x} cy={baseY + 8} rx={26 * s} ry={6} fill="#d6d3d1" opacity={0.55} />
      {/* 다리 */}
      <rect x={x - 7 * s} y={baseY - 22 * s} width={5 * s} height={22 * s} rx={2} fill="#57534e" />
      <rect x={x + 2 * s} y={baseY - 22 * s} width={5 * s} height={22 * s} rx={2} fill="#57534e" />
      {/* 몸 */}
      <rect x={x - 12 * s} y={baseY - 48 * s} width={24 * s} height={28 * s} rx={6} fill={outfit} />
      {/* 머리 */}
      <circle cx={x} cy={baseY - 56 * s} r={10 * s} fill={skin} />
      {member.id === 'CP' || member.id === 'A' ? (
        <rect x={x - 9 * s} y={baseY - 60 * s} width={18 * s} height={5 * s} rx={1} fill="#1e293b" opacity={0.7} />
      ) : null}
      {member.props.slice(0, 3).map((prop, i) => (
        <PropGlyph key={prop} prop={prop} x={x + (i - 1) * 14 * s} y={baseY - 38 * s} />
      ))}
      {/* 코드 태그 */}
      <rect x={x - 16} y={baseY - 78 * s} width={32} height={14} rx={3} fill={tag} opacity={0.92} />
      <text x={x} y={baseY - 68 * s} textAnchor="middle" fontSize={9} fontWeight={700} fill="#fff">
        {member.code}
      </text>
      {member.role === 'lead' ? (
        <text x={x} y={baseY - 88 * s} textAnchor="middle" fontSize={7} fill="#fda4af">
          주력
        </text>
      ) : null}
      {member.role === 'soft-edge' ? (
        <text x={x} y={baseY - 88 * s} textAnchor="middle" fontSize={7} fill="#7dd3fc">
          한 단계↑
        </text>
      ) : null}
      <text x={x} y={baseY + 22} textAnchor="middle" fontSize={7} fill={stageColor}>
        {member.scoreLine}
      </text>
    </g>
  );
}

export function HeartCrewSvgStage({
  members,
  className,
}: {
  members: HeartCrewMember[];
  className?: string;
}) {
  const slots = [52, 112, 172, 232, 292];
  const sorted = [...members].sort((a, b) => a.zRank - b.zRank);

  return (
    <svg
      viewBox="0 0 344 200"
      className={className}
      role="img"
      aria-label="다섯 자아 크루 일러스트"
    >
      <defs>
        <linearGradient id="heartCrewSky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fef3c7" />
          <stop offset="55%" stopColor="#fde68a" />
          <stop offset="100%" stopColor="#e7e5e4" />
        </linearGradient>
      </defs>
      <rect width="344" height="200" fill="url(#heartCrewSky)" rx={8} />
      {/* 계단식 플랫폼 */}
      <path d="M20 175 L324 175 L324 190 L20 190 Z" fill="#d4d4d8" />
      <path d="M40 158 L304 158 L304 175 L40 175 Z" fill="#e4e4e7" />
      <path d="M68 142 L276 142 L276 158 L68 158 Z" fill="#f4f4f5" />
      <text x={318} y={152} fontSize={7} fill="#78716c" textAnchor="end">
        A
      </text>
      <text x={318} y={168} fontSize={7} fill="#78716c" textAnchor="end">
        B
      </text>
      <text x={318} y={184} fontSize={7} fill="#78716c" textAnchor="end">
        C
      </text>
      {sorted.map((member) => {
        const idx = HEART_CREW_DISPLAY_ORDER.indexOf(member.id);
        return <CrewFigure key={member.id} member={member} slotX={slots[idx] ?? 172} />;
      })}
    </svg>
  );
}