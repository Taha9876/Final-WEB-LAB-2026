import { useDashboard, TIME_RANGES } from '../context/DashboardContext.jsx';

export default function TimeRangeBar() {
  const { timeRange, setTimeRange } = useDashboard();
  return (
    <div className="time-bar">
      {TIME_RANGES.map((t) => (
        <button
          key={t}
          className={'time-btn' + (timeRange === t ? ' active' : '')}
          onClick={() => setTimeRange(t)}
        >
          {t}
        </button>
      ))}
    </div>
  );
}
