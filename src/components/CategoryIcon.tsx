import type { IconKind } from '@/lib/types';

const common = {
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.7,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
};

export default function CategoryIcon({ kind, size = 40 }: { kind: IconKind; size?: number }) {
  const svgProps = { ...common, width: size, height: size, viewBox: '0 0 24 24' };
  switch (kind) {
    case 'info':
      return (
        <svg {...svgProps}>
          <circle cx={12} cy={12} r={9} />
          <line x1={12} y1={10.5} x2={12} y2={16.5} />
          <circle cx={12} cy={7.5} r={0.4} fill="currentColor" />
        </svg>
      );
    case 'cart':
      return (
        <svg {...svgProps}>
          <circle cx={9} cy={20} r={1.4} />
          <circle cx={18} cy={20} r={1.4} />
          <path d="M2 3h3l2.6 12.5h11.2L21 7H6" />
        </svg>
      );
    case 'atm':
      return (
        <svg {...svgProps}>
          <rect x={3} y={5} width={18} height={13} rx={1.5} />
          <line x1={3} y1={9.5} x2={21} y2={9.5} />
          <line x1={7} y1={14.5} x2={12} y2={14.5} />
        </svg>
      );
    case 'refund':
      return (
        <svg {...svgProps}>
          <path d="M3 12a9 9 0 1 0 2.6-6.3" />
          <polyline points="3 3 3 8 8 8" />
          <path d="M12 8v8M14.5 9.8c-.6-.8-4.9-1.2-4.9.9 0 2.3 4.8 1.2 4.8 3.4 0 1.9-3.7 1.9-4.8.7" />
        </svg>
      );
    case 'hand':
      return (
        <svg {...svgProps}>
          <path d="M3 16.5l4-1c1.5-.4 3 .2 4.2 1l2.3 1.5c.8.5 1.9.4 2.6-.3l4.4-4.2" />
          <circle cx={14} cy={7} r={4} />
          <path d="M14 5.2v3.6M15.4 6c-.4-.5-2.9-.7-2.9.5 0 1.4 2.9.7 2.9 2 0 1.1-2.2 1.1-2.9.4" />
        </svg>
      );
    case 'user':
      return (
        <svg {...svgProps}>
          <circle cx={10.5} cy={8.5} r={3.5} />
          <path d="M4 20c.8-3.2 3.4-5 6.5-5 1.2 0 2.3.3 3.3.8" />
          <circle cx={17.5} cy={17.5} r={3} />
          <path d="M17.5 16v3M16 17.5h3" />
        </svg>
      );
    case 'phone':
      return (
        <svg {...svgProps}>
          <rect x={7.5} y={2.5} width={9} height={19} rx={1.8} />
          <path d="M12 8.5v7M13.6 9.8c-.5-.6-3.2-.8-3.2.6 0 1.6 3.2.8 3.2 2.3 0 1.3-2.5 1.3-3.2.5" />
        </svg>
      );
    case 'chart':
      return (
        <svg {...svgProps}>
          <path d="M3 20l6-6 4 3 8-8" />
          <polyline points="15 9 21 9 21 15" />
          <circle cx={6} cy={7} r={3} />
          <path d="M6 5.6v2.8" />
        </svg>
      );
    case 'promo':
      return (
        <svg {...svgProps}>
          <path d="M3 11l14-6v14L3 13v-2z" />
          <path d="M17 8.5c2 .5 2 4.5 0 5" />
          <path d="M7 13.5V18a1.5 1.5 0 0 0 3 0v-3" />
        </svg>
      );
    default:
      return (
        <svg {...svgProps}>
          <circle cx={12} cy={12} r={9} />
        </svg>
      );
  }
}
