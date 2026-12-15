import { useMemo } from 'react';
import { Award, Flame, Mountain } from 'lucide-react';
import type { Activity } from '../../types/models';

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
      if (act.category === 'hiking' && act.peakInfo?.group === 'baiyue') {
        if (act.peakInfo.name) {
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
      aria-label="共同戰績統計"
      className="grid grid-cols-3 divide-x divide-[var(--border-subtle)] rounded-[8px] border border-[var(--border-subtle)] bg-[var(--bg-card)]"
    >
      <div className="px-2.5 py-2.5 sm:px-4">
        <div className="flex items-center gap-1 text-[11px] font-medium tracking-tight text-[var(--text-secondary)]">
          <Award className="h-3.5 w-3.5 shrink-0" strokeWidth={1.8} />
          <span className="truncate">總完賽場數</span>
        </div>
        <p className="tabular-nums mt-0.5 text-lg font-bold leading-tight text-[var(--text-primary)] sm:text-xl">
          {stats.totalCompleted}
        </p>
      </div>

      <div className="px-2.5 py-2.5 sm:px-4">
        <div className="flex items-center gap-1 text-[11px] font-medium tracking-tight text-[var(--text-secondary)]">
          <Mountain className="h-3.5 w-3.5 shrink-0" strokeWidth={1.8} />
          <span className="truncate">已完成百岳</span>
        </div>
        <p className="tabular-nums mt-0.5 text-lg font-bold leading-tight text-[var(--cat-hiking-text)] sm:text-xl">
          {stats.baiyueCompleted}
        </p>
      </div>

      <div className="px-2.5 py-2.5 sm:px-4">
        <div className="flex items-center gap-1 text-[11px] font-medium tracking-tight text-[var(--text-secondary)]">
          <Flame className="h-3.5 w-3.5 shrink-0" strokeWidth={1.8} />
          <span className="truncate">馬拉松/HYROX</span>
        </div>
        <p className="tabular-nums mt-0.5 text-lg font-bold leading-tight text-[var(--text-primary)] sm:text-xl">
          {stats.raceCompleted}
        </p>
      </div>
    </section>
  );
}
