import { useMemo, useState } from 'react';
import { RefreshCw, Trophy } from 'lucide-react';
import { buildActivityData, getHeatColor } from '../lib/analytics';
import RankBadge from './RankBadge';

export default function ActivityAndLeaderboard({
  userProgress,
  leaderboard,
  userDirectory,
  currentUser,
  rank,
  onSync,
  syncing,
}) {
  const [activeTab, setActiveTab] = useState('activity');
  const [range, setRange] = useState('Current');

  const activity = useMemo(
    () => buildActivityData(userProgress, range),
    [userProgress, range]
  );

  const displayName = currentUser?.name || currentUser?.email?.split('@')[0] || 'coder';

  return (
    <section className="rounded-xl border border-gray-200 dark:border-[#2a2c33] bg-white dark:bg-[#16171b] overflow-hidden">
      {/* Header Tabs + Sync Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-5 border-b border-gray-200 dark:border-[#262830]">
        <div className="flex items-center gap-6">
          <button
            onClick={() => setActiveTab('activity')}
            className={`py-3.5 text-sm font-medium border-b-2 transition-colors ${
              activeTab === 'activity'
                ? 'border-blue-500 text-gray-900 dark:text-white'
                : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200'
            }`}
          >
            Activity Graph
          </button>
          <button
            onClick={() => setActiveTab('leaderboard')}
            className={`py-3.5 text-sm font-medium border-b-2 transition-colors ${
              activeTab === 'leaderboard'
                ? 'border-blue-500 text-gray-900 dark:text-white'
                : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200'
            }`}
          >
            Leaderboard
          </button>
        </div>

        <div className="flex items-center gap-3 py-2">
          <button
            onClick={onSync}
            disabled={syncing}
            className="inline-flex items-center gap-1.5 rounded-md bg-blue-600 hover:bg-blue-500 disabled:opacity-60 px-3 py-1.5 text-xs font-medium text-white transition-colors"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${syncing ? 'animate-spin' : ''}`} />
            Sync Activity
          </button>
          {activeTab === 'activity' && (
            <div className="hidden sm:flex items-center gap-1.5 text-[11px] text-gray-500 dark:text-gray-400">
              <span>Less</span>
              <span className="w-2.5 h-2.5 rounded-[2px] bg-[#1e2027] border border-gray-300 dark:border-transparent" />
              <span className="w-2.5 h-2.5 rounded-[2px] bg-emerald-900" />
              <span className="w-2.5 h-2.5 rounded-[2px] bg-emerald-700" />
              <span className="w-2.5 h-2.5 rounded-[2px] bg-emerald-500" />
              <span className="w-2.5 h-2.5 rounded-[2px] bg-emerald-400" />
              <span>More</span>
            </div>
          )}
        </div>
      </div>

      {activeTab === 'activity' ? (
        <div className="p-5">
          <p className="text-xs text-gray-500 dark:text-gray-400 mb-3">
            Your daily question completion streak
          </p>

          <div className="rounded-xl border border-gray-200 dark:border-[#252730] bg-gray-50 dark:bg-[#131418] p-5">
            <div className="grid grid-cols-1 lg:grid-cols-[1fr_200px] gap-6 items-center">
              {/* Left: Heatmap */}
              <div className="min-w-0">
                <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                  <div className="flex items-center gap-5 text-xs">
                    <span className="text-gray-500 dark:text-gray-400">
                      Max.Streak{' '}
                      <strong className="text-emerald-400 font-bold ml-1">
                        {activity.maxStreak}
                      </strong>
                    </span>
                    <span className="text-gray-500 dark:text-gray-400">
                      Current.Streak{' '}
                      <strong className="text-emerald-400 font-bold ml-1">
                        {activity.currentStreak}
                      </strong>
                    </span>
                  </div>

                  <select
                    value={range}
                    onChange={(e) => setRange(e.target.value)}
                    className="rounded-md border border-gray-300 dark:border-[#2e313a] bg-white dark:bg-[#1a1c22] px-3 py-1.5 text-xs text-gray-900 dark:text-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="Current">Current</option>
                    {activity.availableYears.map((yr) => (
                      <option key={yr} value={yr}>
                        {yr}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Grid */}
                <div className="overflow-x-auto heatmap-scroll pb-2">
                  <div className="inline-flex gap-1">
                    {activity.weeks.map((week, wIdx) => (
                      <div key={wIdx} className="flex flex-col gap-1">
                        {week.map((day) => (
                          <div
                            key={day.key}
                            title={`${day.key}: ${day.count} solved`}
                            className={`w-3 h-3 rounded-[3px] transition-colors ${
                              day.isFuture
                                ? 'bg-transparent'
                                : getHeatColor(day.count)
                            } ${
                              day.isToday
                                ? 'ring-1 ring-rose-500 ring-offset-1 ring-offset-[#131418]'
                                : ''
                            }`}
                          />
                        ))}
                      </div>
                    ))}
                  </div>

                  {/* Month Labels */}
                  <div className="relative h-4 mt-2 text-[10px] text-gray-500 dark:text-gray-400">
                    {activity.monthLabels.map((m, idx) => (
                      <span
                        key={`${m.label}-${idx}`}
                        className="absolute"
                        style={{ left: `${m.weekIndex * 16}px` }}
                      >
                        {m.label}
                      </span>
                    ))}
                  </div>
                </div>

                <p
                  className={`text-xs mt-3 ${
                    activity.solvedToday > 0
                      ? 'text-emerald-400'
                      : 'text-rose-400/90'
                  }`}
                >
                  {activity.solvedToday > 0
                    ? `${activity.solvedToday} question${activity.solvedToday > 1 ? 's' : ''} completed today`
                    : 'No question completed today'}
                </p>
              </div>

              {/* Right: Rank Badge */}
              <div className="border-t lg:border-t-0 lg:border-l border-gray-200 dark:border-[#262830] pt-5 lg:pt-0 lg:pl-6 flex items-center justify-center">
                <RankBadge rank={rank} username={displayName} />
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="p-5">
          {leaderboard.length === 0 ? (
            <div className="text-center py-10 text-sm text-gray-500 dark:text-gray-400">
              No leaderboard rankings yet. Solve a question to appear on the board!
            </div>
          ) : (
            <div className="overflow-x-auto rounded-xl border border-gray-200 dark:border-[#262830]">
              <table className="w-full text-sm text-left">
                <thead className="bg-gray-50 dark:bg-[#121317] text-xs uppercase text-gray-500 dark:text-gray-400">
                  <tr>
                    <th className="px-4 py-3">Rank</th>
                    <th className="px-4 py-3">Coder</th>
                    <th className="px-4 py-3 text-right">Solved</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 dark:divide-[#23252d]">
                  {leaderboard.map((entry) => {
                    const isMe = entry.userId === currentUser?.id;
                    const directoryUser = userDirectory.get(entry.userId);
                    const name = isMe
                      ? `${displayName} (You)`
                      : directoryUser?.name || `User #${entry.userId}`;
                    const rankBadgeClass =
                      entry.rank === 1
                        ? 'text-yellow-400'
                        : entry.rank === 2
                          ? 'text-slate-300'
                          : entry.rank === 3
                            ? 'text-amber-600'
                            : 'text-gray-400';

                    return (
                      <tr
                        key={entry.userId}
                        className={`${
                          isMe
                            ? 'bg-blue-500/10'
                            : 'hover:bg-gray-50 dark:hover:bg-[#1b1d23]'
                        } transition-colors`}
                      >
                        <td className="px-4 py-3 font-semibold">
                          <span className={`inline-flex items-center gap-1.5 ${rankBadgeClass}`}>
                            {entry.rank <= 3 && <Trophy className="w-3.5 h-3.5" />}
                            #{entry.rank}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-gray-900 dark:text-white font-medium">
                          {name}
                        </td>
                        <td className="px-4 py-3 text-right font-semibold text-emerald-400">
                          {entry.solvedCount}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
