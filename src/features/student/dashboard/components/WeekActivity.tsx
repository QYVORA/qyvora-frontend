import { useMemo } from 'react';

interface WeekActivityProps {
  visitDates?: string[];
  visitDurations?: Record<string, number>;
}

const formatMinutes = (minutes: number) => {
  if (minutes >= 60) {
    const hours = Math.floor(minutes / 60);
    const remainder = Math.round(minutes % 60);
    return remainder ? `${hours}h ${remainder}m` : `${hours}h`;
  }
  return `${Math.round(minutes)}m`;
};

const WeekActivity = ({ visitDates = [], visitDurations = {} }: WeekActivityProps) => {
  const { days, activeDays, totalMinutes } = useMemo(() => {
    const today = new Date();
    const monday = new Date(today);
    monday.setHours(0, 0, 0, 0);
    monday.setDate(today.getDate() - ((today.getDay() + 6) % 7));

    const labels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    let active = 0;
    let total = 0;
    const result = labels.map((label, index) => {
      const date = new Date(monday);
      date.setDate(monday.getDate() + index);
      const dateStr = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
      const minutes = Math.max(0, visitDurations[dateStr] ?? (visitDates.includes(dateStr) ? 1 : 0));
      const isToday = date.toDateString() === today.toDateString();
      if (minutes > 0) active += 1;
      total += minutes;
      return { label, date: date.getDate(), minutes, isToday };
    });
    return { days: result, activeDays: active, totalMinutes: total };
  }, [visitDates, visitDurations]);

  if (visitDates.length === 0) return null;

  const activeLabel = `${activeDays} ${activeDays === 1 ? 'day' : 'days'}`;

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="mb-4 flex items-end justify-between gap-3">
        <div>
          <p className="type-meta">Time learning</p>
          <p className="mt-1 text-2xl font-semibold tracking-tight text-text-primary tabular-nums">
            {formatMinutes(totalMinutes)}
          </p>
        </div>
        <span className="mb-1 rounded-full border border-border-subtle bg-surface-raised px-2.5 py-1 type-meta text-text-secondary">
          {activeLabel} active
        </span>
      </div>

      <div
        className="grid grid-cols-7 gap-1.5 sm:gap-2"
        role="img"
        aria-label={`Activity this week: ${activeLabel}, ${formatMinutes(totalMinutes)} total`}
      >
        {days.map((day) => {
          const active = day.minutes > 0;
          return (
            <div
              key={day.label}
              title={`${day.label} ${day.date} · ${active ? formatMinutes(day.minutes) : 'No activity'}`}
              className={`flex min-w-0 flex-col items-center rounded-md border px-1 py-2.5 transition-colors ${
                day.isToday
                  ? 'border-accent/50 bg-accent/5'
                  : 'border-border-subtle bg-surface-raised/50'
              }`}
            >
              <span className={`text-[11px] font-medium ${day.isToday ? 'text-accent' : 'text-text-muted'}`}>
                {day.label}
              </span>
              <span className={`mt-1 text-sm font-semibold tabular-nums ${active ? 'text-text-primary' : 'text-text-muted/50'}`}>
                {day.date}
              </span>
              <span
                aria-hidden="true"
                className={`mt-2 h-2 w-2 rounded-full transition-colors ${
                  active ? (day.isToday ? 'bg-accent' : 'bg-accent/70') : 'bg-border-subtle'
                }`}
              />
              <span className={`mt-1.5 min-h-[14px] whitespace-nowrap text-[10px] tabular-nums ${active ? 'text-text-secondary' : 'text-transparent'}`}>
                {active ? (day.minutes >= 60 ? `${Math.floor(day.minutes / 60)}h` : `${Math.round(day.minutes)}m`) : '0m'}
              </span>
            </div>
          );
        })}
      </div>
      <p className="mt-3 type-meta text-text-muted">A steady rhythm beats a perfect week.</p>
    </div>
  );
};

export default WeekActivity;
