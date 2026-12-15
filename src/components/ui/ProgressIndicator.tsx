interface ProgressIndicatorProps {
  value: number;
  max: number;
  color?: string;
  size?: 'sm' | 'md';
  variant?: 'bar' | 'ring';
  label?: string;
}

export function ProgressIndicator({
  value,
  max,
  color = 'var(--color-brand)',
  size = 'md',
  variant = 'bar',
  label,
}: ProgressIndicatorProps) {
  const safeMax = max > 0 ? max : 1;
  const pct = Math.min(100, Math.max(0, Math.round((value / safeMax) * 100)));

  if (variant === 'ring') {
    const dim = size === 'sm' ? 48 : 64;
    const stroke = size === 'sm' ? 4.5 : 5.5;
    const radius = (dim - stroke) / 2;
    const circumference = 2 * Math.PI * radius;
    const offset = circumference - (pct / 100) * circumference;

    return (
      <div
        className="relative inline-flex shrink-0 items-center justify-center"
        style={{ width: dim, height: dim }}
        role="progressbar"
        aria-valuenow={value}
        aria-valuemin={0}
        aria-valuemax={max}
        aria-label={label}
      >
        <svg width={dim} height={dim} className="-rotate-90">
          <circle
            cx={dim / 2}
            cy={dim / 2}
            r={radius}
            fill="none"
            stroke="var(--color-border)"
            strokeWidth={stroke}
          />
          <circle
            cx={dim / 2}
            cy={dim / 2}
            r={radius}
            fill="none"
            stroke={color}
            strokeWidth={stroke}
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            strokeLinecap="round"
            className="transition-all duration-300"
          />
        </svg>
        <span className="font-display absolute text-sm font-bold text-[var(--color-text-primary)]">
          {pct}%
        </span>
      </div>
    );
  }

  return (
    <div
      className={`w-full overflow-hidden rounded-full bg-[var(--color-border)] ${
        size === 'sm' ? 'h-1.5' : 'h-2'
      }`}
      role="progressbar"
      aria-valuenow={value}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-label={label}
    >
      <div
        style={{ width: `${pct}%`, backgroundColor: color }}
        className="h-full rounded-full transition-all duration-300"
      />
    </div>
  );
}
