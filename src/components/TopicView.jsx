import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Circle,
  ExternalLink,
  MessageSquare,
  Search,
  Shuffle,
  Star,
} from 'lucide-react';
import { DIFFICULTY_STYLES, getTopicStyle } from '../lib/constants';

export default function TopicView({
  topic,
  questions,
  progressByQuestionId,
  avgRatingByQuestionId,
  reviewCountByQuestionId,
  onBack,
  onToggleSolved,
  onOpenReviews,
}) {
  const [search, setSearch] = useState('');
  const [difficulty, setDifficulty] = useState('ALL');
  const [shuffleSeed, setShuffleSeed] = useState(0);

  const isDpp = topic === 'DPP';
  const style = getTopicStyle(topic, 0);

  const filteredQuestions = useMemo(() => {
    let list = isDpp
      ? [...questions]
      : questions.filter(
          (q) => (q.topic || 'General').toLowerCase() === topic.toLowerCase()
        );

    if (difficulty !== 'ALL') {
      list = list.filter((q) => q.difficulty === difficulty);
    }

    if (search.trim()) {
      const term = search.trim().toLowerCase();
      list = list.filter(
        (q) =>
          (q.title || '').toLowerCase().includes(term) ||
          (q.topic || '').toLowerCase().includes(term) ||
          (q.platform || '').toLowerCase().includes(term)
      );
    }

    if (isDpp && shuffleSeed > 0) {
      // Deterministic Fisher-Yates shuffle keyed on shuffleSeed.
      let seed = shuffleSeed * 9301 + 49297;
      for (let i = list.length - 1; i > 0; i--) {
        seed = (seed * 9301 + 49297) % 233280;
        const j = Math.floor((seed / 233280) * (i + 1));
        [list[i], list[j]] = [list[j], list[i]];
      }
    }

    return list;
  }, [questions, topic, isDpp, difficulty, search, shuffleSeed]);

  const solvedInView = useMemo(
    () =>
      filteredQuestions.filter(
        (q) => progressByQuestionId.get(q.id)?.status === 'SOLVED'
      ).length,
    [filteredQuestions, progressByQuestionId]
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            onClick={onBack}
            className="inline-flex items-center gap-1.5 rounded-lg border border-gray-300 dark:border-[#2e313a] bg-white dark:bg-[#18191f] px-3 py-2 text-sm font-medium text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-[#22242c] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Back
          </button>
          <div>
            <h2 className={`text-2xl font-bold ${style.titleColor}`}>{topic}</h2>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              {solvedInView} / {filteredQuestions.length} solved
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {isDpp && (
            <button
              onClick={() => setShuffleSeed((s) => s + 1)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-sky-600 hover:bg-sky-500 px-3 py-2 text-xs font-medium text-white transition-colors"
            >
              <Shuffle className="w-3.5 h-3.5" />
              Shuffle Random
            </button>
          )}
          <div className="relative">
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search questions..."
              className="rounded-lg border border-gray-300 dark:border-[#2e313a] bg-white dark:bg-[#18191f] pl-9 pr-3 py-2 text-sm text-gray-900 dark:text-white placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <select
            value={difficulty}
            onChange={(e) => setDifficulty(e.target.value)}
            className="rounded-lg border border-gray-300 dark:border-[#2e313a] bg-white dark:bg-[#18191f] px-3 py-2 text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="ALL">All Difficulties</option>
            <option value="EASY">Easy</option>
            <option value="MEDIUM">Medium</option>
            <option value="HARD">Hard</option>
          </select>
        </div>
      </div>

      {filteredQuestions.length === 0 ? (
        <div className="rounded-xl border border-gray-200 dark:border-[#2a2c33] bg-white dark:bg-[#16171b] p-10 text-center text-sm text-gray-500 dark:text-gray-400">
          No questions match your current filters.
        </div>
      ) : (
        <div className="rounded-xl border border-gray-200 dark:border-[#2a2c33] bg-white dark:bg-[#16171b] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-gray-50 dark:bg-[#121317] text-xs uppercase text-gray-500 dark:text-gray-400 border-b border-gray-200 dark:border-[#262830]">
                <tr>
                  <th className="px-4 py-3 w-14">Status</th>
                  <th className="px-4 py-3">Problem</th>
                  {isDpp && <th className="px-4 py-3">Topic</th>}
                  <th className="px-4 py-3">Difficulty</th>
                  <th className="px-4 py-3">Platform</th>
                  <th className="px-4 py-3">Rating</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 dark:divide-[#23252d]">
                {filteredQuestions.map((q) => {
                  const isSolved = progressByQuestionId.get(q.id)?.status === 'SOLVED';
                  const avg = avgRatingByQuestionId.get(q.id);
                  const reviewCount = reviewCountByQuestionId.get(q.id) || 0;
                  const diffStyle =
                    DIFFICULTY_STYLES[q.difficulty] ||
                    'bg-gray-500/15 text-gray-400 border-gray-500/30';

                  return (
                    <tr
                      key={q.id}
                      className="hover:bg-gray-50 dark:hover:bg-[#1c1e25] transition-colors"
                    >
                      <td className="px-4 py-3.5">
                        <button
                          onClick={() => onToggleSolved(q)}
                          className="transition-transform hover:scale-110"
                          title={isSolved ? 'Mark as unsolved' : 'Mark as solved'}
                        >
                          {isSolved ? (
                            <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                          ) : (
                            <Circle className="w-5 h-5 text-gray-400 dark:text-gray-600 hover:text-gray-200" />
                          )}
                        </button>
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="font-medium text-gray-900 dark:text-white">
                          {q.title}
                        </div>
                        {q.description && (
                          <div className="text-xs text-gray-500 dark:text-gray-400 mt-0.5 line-clamp-1">
                            {q.description}
                          </div>
                        )}
                      </td>
                      {isDpp && (
                        <td className="px-4 py-3.5 text-xs text-gray-500 dark:text-gray-400">
                          {q.topic || 'General'}
                        </td>
                      )}
                      <td className="px-4 py-3.5">
                        <span
                          className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-medium border ${diffStyle}`}
                        >
                          {q.difficulty || 'MEDIUM'}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-xs text-gray-500 dark:text-gray-400">
                        {q.platform || '—'}
                      </td>
                      <td className="px-4 py-3.5">
                        {avg ? (
                          <span className="inline-flex items-center gap-1 text-xs font-medium text-amber-400">
                            <Star className="w-3.5 h-3.5 fill-amber-400" />
                            {Number(avg).toFixed(1)}
                          </span>
                        ) : (
                          <span className="text-xs text-gray-500">—</span>
                        )}
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => onOpenReviews(q)}
                            className="inline-flex items-center gap-1 rounded-lg border border-gray-300 dark:border-[#2e313a] px-2.5 py-1.5 text-xs text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-[#252832] transition-colors"
                          >
                            <MessageSquare className="w-3.5 h-3.5" />
                            {reviewCount}
                          </button>
                          {q.problemUrl && (
                            <a
                              href={q.problemUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 rounded-lg bg-blue-600/15 hover:bg-blue-600/25 border border-blue-500/30 px-2.5 py-1.5 text-xs font-medium text-blue-500 dark:text-blue-400 transition-colors"
                              title="Open problem link"
                            >
                              {q.platform || 'Solve'}
                              <ExternalLink className="w-3 h-3" />
                            </a>
                          )}
                          {q.gfgUrl && (
                            <a
                              href={q.gfgUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 rounded-lg bg-emerald-600/15 hover:bg-emerald-600/25 border border-emerald-500/30 px-2.5 py-1.5 text-xs font-medium text-emerald-600 dark:text-emerald-400 transition-colors"
                              title="Open GeeksforGeeks link"
                            >
                              GFG
                              <ExternalLink className="w-3 h-3" />
                            </a>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
