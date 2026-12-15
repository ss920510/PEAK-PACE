import { useMemo } from 'react';
import { Award, Flame, Mountain } from 'lucide-react';
import type { Activity } from '../../types/models';
import { isBaiyueActivity } from '../../lib/sportMeta';

interface TeamStatsBarProps {
  activities: Activity[];
}

export function TeamStatsBar({ activities }: TeamStatsBarProps) {
  const stats = useMemo(() => {
    const completed = activities.filter((a) => a.completed);
    const baiyueSet = new Set<string>();
    let baiyueFallbackCount = 0;
    let raceCount = 0;

    for (const act of completed) {
      if (isBaiyueActivity(act)) {
        if (act.peakInfo?.name) {
          baiyueSet.add(act.peakInfo.name);
        } else {
          baiyueFallbackCount += 1;
        }
      }
      if (act.category === 'marathon' || act.category === 'harco') {
        raceCount += 1;
      }
    }

    return {
      totalCompleted: completed.length,
      baiyueCompleted: baiyueSet.size + baiyueFallbackCount,
      raceCompleted: raceCount,
    };
  }, [activities]);

  return (
    <section
      aria-label="團隊累積戰績"
      className="grid grid-cols-3 divide-x divide-[var(--color-border)] rounded-[12px] bg-[var(--color-bg-card)] py-3"
    >
      <div className="px-3 text-center">
        <p className="font-display text-2xl font-bold leading-none text-[var(--color-text-primary)]">
          {stats.totalCompleted}
        </p>
        <div className="mt-1 flex items-center justify-center gap-1 text-[11px] font-medium text-[var(--color-text-secondary)]">
          <Award className="h-3 w-3 shrink-0" strokeWidth={2} />
          <span className="truncate">團隊完賽</span>
        </div>
      </div>

      <div className="px-3 text-center">
        <p className="font-display text-2xl font-bold leading-none text-[var(--cat-hiking-text)]">
          {stats.baiyueCompleted}
        </p>
        <div className="mt-1 flex items-center justify-center gap-1 text-[11px] font-medium text-[var(--color-text-secondary)]">
          <Mountain className="h-3 w-3 shrink-0" strokeWidth={2} />
          <span className="truncate">百岳完登</span>
        </div>
      </div>

      <div className="px-3 text-center">
        <p className="font-display text-2xl font-bold leading-none text-[var(--color-text-primary)]">
          {stats.raceCompleted}
        </p>
        <div className="mt-1 flex items-center justify-center gap-1 text-[11px] font-medium text-[var(--color-text-secondary)]">
          <Flame className="h-3 w-3 shrink-0" strokeWidth={2} />
          <span className="truncate">賽事場數</span>
        </div>
      </div>
    </section>
  );
}
