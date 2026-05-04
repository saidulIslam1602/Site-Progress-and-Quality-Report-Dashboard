import clsx from 'clsx';

type Tone = 'open' | 'inprogress' | 'closed' | 'onhold' | 'critical' | 'high' | 'medium' | 'low' | 'extreme' | 'active' | 'mitigated' | 'accepted';

const toneMap: Record<Tone, string> = {
  open: 'bg-blue-100 text-blue-800',
  inprogress: 'bg-amber-100 text-amber-800',
  closed: 'bg-green-100 text-green-800',
  onhold: 'bg-gray-100 text-gray-600',
  critical: 'bg-red-100 text-red-800',
  high: 'bg-orange-100 text-orange-800',
  medium: 'bg-yellow-100 text-yellow-800',
  low: 'bg-green-100 text-green-700',
  extreme: 'bg-red-200 text-red-900',
  active: 'bg-orange-100 text-orange-800',
  mitigated: 'bg-green-100 text-green-700',
  accepted: 'bg-gray-100 text-gray-600',
};

function getKey(value: string): Tone {
  return (value.toLowerCase().replace(/\s+/g, '') as Tone) in toneMap
    ? (value.toLowerCase().replace(/\s+/g, '') as Tone)
    : 'onhold';
}

export default function StatusBadge({ value }: { value: string }) {
  return (
    <span className={clsx('inline-flex items-center px-2 py-0.5 rounded text-xs font-medium', toneMap[getKey(value)] ?? 'bg-gray-100 text-gray-600')}>
      {value}
    </span>
  );
}
