import { Check, Lock } from 'lucide-react';

interface MajorCityMedalProps {
  majorId: string;
  cityName: string;
  unlocked: boolean;
  year?: string | null;
  size?: 'sm' | 'md';
}

function CityLandmarkIcon({
  majorId,
  className,
}: {
  majorId: string;
  className?: string;
}) {
  switch (majorId) {
    case 'major-tokyo':
      // 東京鐵塔
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M12 3v3M9.5 11h5M8 16h8M12 6l-4.5 14M12 6l4.5 14M9.5 20a2.5 2.5 0 0 1 5 0"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'major-boston':
      // 波士頓斜張橋／州議會圓頂
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M4 19h16M7 19V13a5 5 0 0 1 10 0v6M12 5v3M9 13h6"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'major-london':
      // 倫敦大笨鐘
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M12 3l2.5 4h-5L12 3ZM9.5 7h5v13h-5V7Z"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinejoin="round"
          />
          <circle cx="12" cy="11.5" r="1.4" stroke="currentColor" strokeWidth="1.5" />
        </svg>
      );
    case 'major-sydney':
      // 雪梨歌劇院帆船屋頂
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M3 18h18M4.5 18C5.5 12.5 8.5 9 11 7.5c-.5 4 0 7.5 1.5 10.5M10.5 18c1.2-4.5 3.5-7 6-8-.4 3.2 0 5.8 1.2 8M16 18c.8-2.5 2-4 3.5-4.5-.2 1.8 0 3.2.5 4.5"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'major-berlin':
      // 柏林布蘭登堡門
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M4 19h16M5 9h14M6 7h12M7 9v10M10.3 9v10M13.7 9v10M17 9v10M10 7l2-2.5L14 7"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'major-chicago':
      // 芝加哥雲門（The Bean）與天際線
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M4 18.5h16M6.5 18.5V10h3v8.5M14.5 18.5V7h3v11.5M9.5 18.5V12h5v6.5"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'major-nyc':
    default:
      // 紐約自由女神火炬與皇冠
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M12 4c1 1.4 1.5 2.4 0 3.8-1.5-1.4-1-2.4 0-3.8ZM9 9.5h6l-1 2.5h-4l-1-2.5ZM10 12l-.8 8h5.6L14 12"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
  }
}

export function MajorCityMedal({
  majorId,
  cityName,
  unlocked,
  year,
  size = 'md',
}: MajorCityMedalProps) {
  const isSmall = size === 'sm';

  return (
    <div className="flex flex-col items-center text-center">
      <div className="relative flex flex-col items-center">
        <span
          aria-hidden="true"
          className={`rounded-t-[2px] ${
            isSmall ? 'h-1.5 w-4' : 'h-2 w-5'
          } ${unlocked ? 'bg-[#2563EB]' : 'bg-neutral-300'}`}
        />
        <div
          className={`-mt-0.5 flex items-center justify-center rounded-full border-2 transition ${
            isSmall ? 'h-9 w-9' : 'h-12 w-12'
          } ${
            unlocked
              ? 'border-[#2563EB] bg-[#EFF6FF] text-[#1D4ED8]'
              : 'border-dashed border-neutral-300 bg-[var(--color-bg-page)] text-neutral-400'
          }`}
        >
          <CityLandmarkIcon
            majorId={majorId}
            className={isSmall ? 'h-4 w-4' : 'h-5 w-5'}
          />
        </div>

        <span
          aria-label={unlocked ? '已解鎖' : '未解鎖'}
          className={`absolute -bottom-0.5 -right-0.5 flex items-center justify-center rounded-full ring-2 ring-white ${
            isSmall ? 'h-3.5 w-3.5' : 'h-4 w-4'
          } ${
            unlocked
              ? 'bg-[#2563EB] text-white'
              : 'bg-neutral-400 text-white'
          }`}
        >
          {unlocked ? (
            <Check
              className={isSmall ? 'h-2 w-2' : 'h-2.5 w-2.5'}
              strokeWidth={3}
            />
          ) : (
            <Lock
              className={isSmall ? 'h-2 w-2' : 'h-2.5 w-2.5'}
              strokeWidth={2.5}
            />
          )}
        </span>
      </div>

      <span
        className={`mt-1 whitespace-nowrap font-semibold leading-tight ${
          isSmall ? 'text-[11px]' : 'text-xs'
        } ${
          unlocked
            ? 'text-[var(--color-text-primary)]'
            : 'text-[var(--color-text-secondary)]'
        }`}
      >
        {cityName}
      </span>

      {unlocked && year && !isSmall && (
        <span className="tabular-nums text-[10px] font-medium text-[#2563EB]">
          {year}
        </span>
      )}
    </div>
  );
}
