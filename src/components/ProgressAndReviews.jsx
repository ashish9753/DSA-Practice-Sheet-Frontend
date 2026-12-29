import { useMemo, useState } from 'react';
import { Check, Star, MessageSquarePlus, Trash2 } from 'lucide-react';
import { RANKS } from '../lib/constants';

export default function ProgressAndReviews({
  percent,
  reviews,
  questions,
  currentUserId,
  isAdmin,
  onAddWebsiteReview,
  onDeleteReview,
}) {
  const [activeTab, setActiveTab] = useState('progress');
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [selectedQuestionId, setSelectedQuestionId] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const questionMap = useMemo(() => {
    const map = new Map();
    for (const q of questions) {
      map.set(q.id, q);
    }
    return map;
  }, [questions]);

  const avgRating = useMemo(() => {
    const rated = reviews.filter((r) => typeof r.rating === 'number');
    if (rated.length === 0) return null;
    const sum = rated.reduce((acc, r) => acc + r.rating, 0);
    return (sum / rated.length).toFixed(1);
  }, [reviews]);

  // Compute progress bar fill width across the 6 evenly-spaced milestone nodes.
  const barPercent = useMemo(() => {
    const clamped = Math.max(0, Math.min(100, percent));
    if (clamped >= RANKS[RANKS.length - 1].minPercent) return 100;
    for (let i = 0; i < RANKS.length - 1; i++) {
      const start = RANKS[i].minPercent;
      const end = RANKS[i + 1].minPercent;
      if (clamped >= start && clamped <= end) {
        const segment = (clamped - start) / (end - start);
        const step = 100 / (RANKS.length - 1);
        return i * step + segment * step;
      }
    }
    return 0;
  }, [percent]);

  const handleSubmitReview = async (e) => {
    e.preventDefault();
    const targetQuestionId = Number(selectedQuestionId || questions[0]?.id);
    if (!targetQuestionId || !comment.trim()) return;
    setSubmitting(true);
    try {
      await onAddWebsiteReview({
        userId: currentUserId,
        questionId: targetQuestionId,
        rating: Number(rating),
        comment: comment.trim(),
      });
      setComment('');
      setRating(5);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="rounded-xl border border-gray-200 dark:border-[#2a2c33] bg-white dark:bg-[#16171b] overflow-hidden">
      {/* Tab Header */}
      <div className="flex items-center gap-6 px-5 border-b border-gray-200 dark:border-[#262830]">
        <button
          onClick={() => setActiveTab('progress')}
          className={`py-3.5 text-sm font-medium border-b-2 transition-colors ${
            activeTab === 'progress'
              ? 'border-blue-500 text-gray-900 dark:text-white'
              : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200'
          }`}
        >
          Overall Progress
        </button>
        <button
          onClick={() => setActiveTab('reviews')}
          className={`py-3.5 text-sm font-medium border-b-2 transition-colors flex items-center gap-2 ${
            activeTab === 'reviews'
              ? 'border-blue-500 text-gray-900 dark:text-white'
              : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200'
          }`}
        >
          Website Reviews
          {reviews.length > 0 && (
            <span className="text-xs px-1.5 py-0.5 rounded-full bg-gray-100 dark:bg-[#23252d] text-gray-600 dark:text-gray-300">
              {reviews.length}
            </span>
          )}
        </button>
      </div>

      {activeTab === 'progress' ? (
        <div className="p-6">
          <div className="mb-7">
            <div className="text-4xl font-extrabold tracking-tight text-gray-900 dark:text-white">
              {percent}%
            </div>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
              Overall Progress
            </p>
          </div>

          {/* Rank Milestone Bar */}
          <div className="relative pt-1 pb-2 overflow-x-auto">
            <div className="min-w-[520px] relative px-4">
              {/* Background Track */}
              <div className="absolute left-8 right-8 top-4 h-1 rounded-full bg-gray-200 dark:bg-[#2c2f38]" />
              {/* Active Gradient Track */}
              <div
                className="absolute left-8 top-4 h-1 rounded-full transition-all duration-500"
                style={{
                  width: `calc((100% - 4rem) * ${barPercent / 100})`,
                  background:
                    'linear-gradient(90deg, #c27c43 0%, #f59e0b 35%, #facc15 55%, #a855f7 80%, #818cf8 100%)',
                }}
              />

              <div className="relative flex justify-between">
                {RANKS.map((rank) => {
                  const unlocked = percent >= rank.minPercent;
                  return (
                    <div
                      key={rank.name}
                      className="flex flex-col items-center gap-2.5 w-16"
                    >
                      <div
                        className={`w-7 h-7 rounded-full flex items-center justify-center border-2 transition-all ${
                          unlocked
                            ? 'text-slate-900 border-transparent shadow-md'
                            : 'bg-gray-200 dark:bg-[#2e313a] border-gray-300 dark:border-[#3d414d] text-transparent'
                        }`}
                        style={
                          unlocked
                            ? {
                                backgroundColor: rank.color,
                                boxShadow: `0 0 12px ${rank.glow}`,
                              }
                            : undefined
                        }
                      >
                        <Check className="w-4 h-4 stroke-[3]" />
                      </div>
                      <span
                        className={`text-xs font-medium ${
                          unlocked
                            ? 'text-gray-900 dark:text-gray-200'
                            : 'text-gray-400 dark:text-gray-500'
                        }`}
                      >
                        {rank.name}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-semibold text-gray-900 dark:text-white">
                Community Reviews
              </h3>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                {avgRating
                  ? `Average rating: ${avgRating} / 5 across ${reviews.length} reviews`
                  : 'No reviews yet. Share feedback on any DSA question!'}
              </p>
            </div>
            {avgRating && (
              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-500/10 border border-amber-500/30 text-amber-400 text-sm font-semibold">
                <Star className="w-4 h-4 fill-amber-400" />
                {avgRating}
              </div>
            )}
          </div>

          {questions.length > 0 && (
            <form
              onSubmit={handleSubmitReview}
              className="rounded-xl border border-gray-200 dark:border-[#2a2c33] bg-gray-50 dark:bg-[#111216] p-4 space-y-3"
            >
              <div className="flex flex-wrap items-center gap-3">
                <select
                  value={selectedQuestionId || questions[0]?.id || ''}
                  onChange={(e) => setSelectedQuestionId(e.target.value)}
                  className="flex-1 min-w-[200px] rounded-lg border border-gray-300 dark:border-[#2d3038] bg-white dark:bg-[#18191f] px-3 py-2 text-sm text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  {questions.map((q) => (
                    <option key={q.id} value={q.id}>
                      {q.title} ({q.topic || 'General'})
                    </option>
                  ))}
                </select>
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((value) => (
                    <button
                      type="button"
                      key={value}
                      onClick={() => setRating(value)}
                      className="p-1"
                      aria-label={`Rate ${value} stars`}
                    >
                      <Star
                        className={`w-4 h-4 ${
                          value <= rating
                            ? 'text-amber-400 fill-amber-400'
                            : 'text-gray-400 dark:text-gray-600'
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Write your review or tip for this problem..."
                  className="flex-1 rounded-lg border border-gray-300 dark:border-[#2d3038] bg-white dark:bg-[#18191f] px-3 py-2 text-sm text-gray-900 dark:text-white placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <button
                  type="submit"
                  disabled={submitting || !comment.trim()}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-50 px-4 py-2 text-sm font-medium text-white transition-colors"
                >
                  <MessageSquarePlus className="w-4 h-4" />
                  Post
                </button>
              </div>
            </form>
          )}

          <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
            {reviews.length === 0 ? (
              <div className="text-center py-8 text-sm text-gray-500 dark:text-gray-400">
                No reviews submitted yet.
              </div>
            ) : (
              reviews.map((review) => {
                const q = questionMap.get(review.questionId);
                const canDelete = isAdmin || review.userId === currentUserId;
                return (
                  <div
                    key={review.id}
                    className="flex items-start justify-between gap-3 rounded-lg border border-gray-200 dark:border-[#262830] bg-gray-50 dark:bg-[#121317] p-3.5"
                  >
                    <div className="space-y-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-semibold text-blue-500 dark:text-blue-400">
                          {q ? q.title : `Question #${review.questionId}`}
                        </span>
                        <span className="text-xs text-gray-400">
                          • User #{review.userId}
                        </span>
                        {review.rating != null && (
                          <span className="inline-flex items-center gap-0.5 text-xs text-amber-400 font-medium">
                            <Star className="w-3 h-3 fill-amber-400" />
                            {review.rating}
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-gray-700 dark:text-gray-200 break-words">
                        {review.comment}
                      </p>
                    </div>
                    {canDelete && (
                      <button
                        onClick={() => onDeleteReview(review.id)}
                        className="p-1.5 rounded-lg text-gray-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors shrink-0"
                        title="Delete review"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}
    </section>
  );
}
