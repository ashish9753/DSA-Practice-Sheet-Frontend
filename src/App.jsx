import { useCallback, useEffect, useMemo, useState } from 'react';
import { BookOpen, CheckCircle2, Loader2, Moon, Sun } from 'lucide-react';
import {
  decodeToken,
  dsaApi,
  getStoredToken,
  isTokenExpired,
  keepAliveAllServices,
  leaderboardApi,
  progressApi,
  reviewApi,
  setStoredToken,
  setUnauthorizedHandler,
  userApi,
} from './lib/api';
import { getTopicStyle } from './lib/constants';
import { getRankForPercent } from './lib/analytics';
import AuthScreen from './components/AuthScreen';
import ProgressAndReviews from './components/ProgressAndReviews';
import ActivityAndLeaderboard from './components/ActivityAndLeaderboard';
import TopicView from './components/TopicView';
import AdminConsole from './components/AdminConsole';
import {
  ChangePasswordModal,
  EditProfileModal,
  QuestionReviewsModal,
} from './components/Modals';

const REFRESH_SECONDS = 30;

export default function App() {
  const [darkMode, setDarkMode] = useState(true);
  const [token, setToken] = useState(() => getStoredToken());
  const [currentUser, setCurrentUser] = useState(null);

  const [questions, setQuestions] = useState([]);
  const [allProgress, setAllProgress] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [leaderboard, setLeaderboard] = useState([]);
  const [userDirectory, setUserDirectory] = useState(() => new Map());

  const [loading, setLoading] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');
  const [countdown, setCountdown] = useState(REFRESH_SECONDS);

  const [selectedTopic, setSelectedTopic] = useState(null);
  const [showAdmin, setShowAdmin] = useState(false);
  const [showEditProfile, setShowEditProfile] = useState(false);
  const [showChangePassword, setShowChangePassword] = useState(false);
  const [reviewQuestion, setReviewQuestion] = useState(null);

  const decoded = useMemo(() => decodeToken(token), [token]);
  const isAuthenticated = Boolean(token && decoded && !isTokenExpired(decoded));
  const isAdmin = decoded?.role === 'ADMIN';

  const showToast = useCallback((message) => {
    setToast(message);
    window.setTimeout(() => {
      setToast((prev) => (prev === message ? '' : prev));
    }, 3000);
  }, []);

  const handleLogout = useCallback(() => {
    setStoredToken(null);
    setToken(null);
    setCurrentUser(null);
    setSelectedTopic(null);
    setShowAdmin(false);
  }, []);

  useEffect(() => {
    setUnauthorizedHandler(handleLogout);
  }, [handleLogout]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
  }, [darkMode]);

  useEffect(() => {
    if (token && (!decoded || isTokenExpired(decoded))) {
      handleLogout();
    }
  }, [token, decoded, handleLogout]);

  const fetchAllData = useCallback(
    async ({ silent = false } = {}) => {
      if (!isAuthenticated || !decoded?.userId) return;
      if (silent) {
        setSyncing(true);
      } else {
        setLoading(true);
      }
      setError('');

      try {
        const results = await Promise.allSettled([
          userApi.getUser(decoded.userId),
          dsaApi.getAllQuestions(),
          progressApi.getAllProgress(),
          reviewApi.getAllReviews(),
          leaderboardApi.getLeaderboard(100),
          isAdmin ? userApi.getAllUsers() : Promise.resolve([]),
        ]);

        const [userRes, qRes, pRes, rRes, lRes, usersRes] = results;

        if (userRes.status === 'fulfilled' && userRes.value) {
          setCurrentUser(userRes.value);
        } else {
          setCurrentUser((prev) =>
            prev || { id: decoded.userId, email: decoded.email, name: decoded.email?.split('@')[0] }
          );
        }

        if (qRes.status === 'fulfilled') {
          setQuestions(Array.isArray(qRes.value) ? qRes.value : []);
        }
        if (pRes.status === 'fulfilled') {
          setAllProgress(Array.isArray(pRes.value) ? pRes.value : []);
        }
        if (rRes.status === 'fulfilled') {
          setReviews(Array.isArray(rRes.value) ? rRes.value : []);
        }
        if (lRes.status === 'fulfilled') {
          setLeaderboard(Array.isArray(lRes.value) ? lRes.value : []);
        }
        if (usersRes.status === 'fulfilled' && Array.isArray(usersRes.value)) {
          const map = new Map();
          for (const u of usersRes.value) map.set(u.id, u);
          setUserDirectory(map);
        }

        const firstFailure = results.find(
          (res, idx) => idx < 4 && res.status === 'rejected'
        );
        if (firstFailure && !silent) {
          setError(firstFailure.reason?.message || 'Some services are still waking up.');
        }
      } finally {
        setLoading(false);
        setSyncing(false);
        setCountdown(REFRESH_SECONDS);
      }
    },
    [isAuthenticated, decoded?.userId, decoded?.email, isAdmin]
  );

  useEffect(() => {
    if (isAuthenticated) {
      fetchAllData();
    }
  }, [isAuthenticated, fetchAllData]);

  // Keep all Render services awake with a lightweight GET ping every 30s
  // (works even when the user is on the login screen).
  useEffect(() => {
    keepAliveAllServices();
    const id = window.setInterval(() => {
      keepAliveAllServices();
    }, REFRESH_SECONDS * 1000);
    return () => window.clearInterval(id);
  }, []);

  // Auto-refresh countdown timer matching the screenshot widget.
  useEffect(() => {
    if (!isAuthenticated) return;
    const id = window.setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          fetchAllData({ silent: true });
          return REFRESH_SECONDS;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [isAuthenticated, fetchAllData]);

  const userProgress = useMemo(
    () => allProgress.filter((p) => p.userId === decoded?.userId),
    [allProgress, decoded?.userId]
  );

  const progressByQuestionId = useMemo(() => {
    const map = new Map();
    for (const p of userProgress) {
      if (p.questionId == null) continue;
      const existing = map.get(p.questionId);
      if (!existing || (p.id ?? 0) >= (existing.id ?? 0)) {
        map.set(p.questionId, p);
      }
    }
    return map;
  }, [userProgress]);

  const solvedCount = useMemo(() => {
    let count = 0;
    for (const p of progressByQuestionId.values()) {
      if (p.status === 'SOLVED') {
        count += 1;
      }
    }
    return count;
  }, [progressByQuestionId]);

  const totalQuestions = questions.length;
  const percent =
    totalQuestions > 0 ? Math.round((solvedCount / totalQuestions) * 100) : 0;
  const rank = useMemo(() => getRankForPercent(percent), [percent]);

  const topics = useMemo(() => {
    const counts = new Map();
    for (const q of questions) {
      const topic = (q.topic || 'General').trim();
      counts.set(topic, (counts.get(topic) || 0) + 1);
    }
    return Array.from(counts.entries()).map(([name, count]) => ({
      name,
      count,
    }));
  }, [questions]);

  const { avgRatingByQuestionId, reviewCountByQuestionId } = useMemo(() => {
    const sums = new Map();
    const counts = new Map();
    for (const r of reviews) {
      if (r.questionId == null) continue;
      counts.set(r.questionId, (counts.get(r.questionId) || 0) + 1);
      if (typeof r.rating === 'number') {
        sums.set(r.questionId, (sums.get(r.questionId) || 0) + r.rating);
      }
    }
    const avgs = new Map();
    for (const [qId, sum] of sums.entries()) {
      const c = reviews.filter((r) => r.questionId === qId && typeof r.rating === 'number').length;
      if (c > 0) avgs.set(qId, sum / c);
    }
    return { avgRatingByQuestionId: avgs, reviewCountByQuestionId: counts };
  }, [reviews]);

  const handleAuthenticated = (newToken) => {
    setStoredToken(newToken);
    setToken(newToken);
  };

  const handleToggleSolved = async (question) => {
    const matchingRecords = userProgress.filter((p) => p.questionId === question.id);
    const existing = progressByQuestionId.get(question.id);
    const nextStatus = existing?.status === 'SOLVED' ? 'UNSOLVED' : 'SOLVED';

    // Optimistic UI update so the count & checkmark change immediately.
    const previousProgress = allProgress;
    if (existing) {
      setAllProgress((prev) =>
        prev.map((p) =>
          p.userId === decoded.userId && p.questionId === question.id
            ? {
                ...p,
                status: nextStatus,
                solvedAt: nextStatus === 'SOLVED' ? p.solvedAt || new Date().toISOString() : null,
              }
            : p
        )
      );
    }

    try {
      if (nextStatus === 'UNSOLVED' && matchingRecords.length > 0) {
        // Update every matching SOLVED row in case duplicates exist for this question.
        const toUpdate = matchingRecords.filter((r) => r.status === 'SOLVED');
        await Promise.all(
          (toUpdate.length > 0 ? toUpdate : [existing]).map((record) =>
            progressApi.updateProgress(record.id, {
              status: 'UNSOLVED',
              questionId: question.id,
            })
          )
        );
      } else if (existing) {
        await progressApi.updateProgress(existing.id, {
          status: nextStatus,
          questionId: question.id,
        });
      } else {
        await progressApi.addProgress({
          userId: decoded.userId,
          questionId: question.id,
          status: nextStatus,
        });
      }
      await fetchAllData({ silent: true });
      showToast(
        nextStatus === 'SOLVED'
          ? `Marked "${question.title}" as solved!`
          : `Marked "${question.title}" as unsolved.`
      );
    } catch (err) {
      setAllProgress(previousProgress);
      showToast(err.message || 'Could not update progress.');
    }
  };

  const handleUpdateProfile = async (payload) => {
    const updated = await userApi.updateUser(decoded.userId, payload);
    setCurrentUser(updated);
    showToast('Profile updated successfully.');
  };

  const handleChangePassword = async (newPassword) => {
    await userApi.updateUser(decoded.userId, { password: newPassword });
    showToast('Password changed successfully.');
  };

  const handleAddWebsiteReview = async (payload) => {
    await reviewApi.addReview(payload);
    await fetchAllData({ silent: true });
    showToast('Review posted!');
  };

  const handleDeleteReview = async (reviewId) => {
    await reviewApi.deleteReview(reviewId);
    await fetchAllData({ silent: true });
    showToast('Review deleted.');
  };

  if (!isAuthenticated) {
    return (
      <AuthScreen
        onAuthenticated={handleAuthenticated}
        darkMode={darkMode}
        onToggleTheme={() => setDarkMode((d) => !d)}
      />
    );
  }

  const displayName =
    currentUser?.name || decoded?.email?.split('@')[0] || 'coder';
  const ringCircumference = 2 * Math.PI * 15;
  const ringOffset =
    ringCircumference * (1 - countdown / REFRESH_SECONDS);

  return (
    <div className="min-h-screen pb-16">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-6 space-y-5">
        {/* Top Header */}
        <header className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight text-gray-900 dark:text-white">
              DSA Practice Sheet
            </h1>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
              Welcome,{' '}
              <span className="font-semibold text-blue-500 dark:text-blue-400">
                {displayName}
              </span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setDarkMode((d) => !d)}
              className="p-2 rounded-full border border-gray-300 dark:border-[#2a2c33] bg-white dark:bg-[#18191e] text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-[#23252d] transition-colors"
              title="Toggle theme"
            >
              {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            {isAdmin && (
              <button
                onClick={() => setShowAdmin(true)}
                className="rounded-lg border border-gray-300 dark:border-[#2a2c33] bg-white dark:bg-[#18191e] hover:bg-gray-100 dark:hover:bg-[#23252d] px-3.5 py-2 text-xs font-medium text-gray-800 dark:text-gray-200 transition-colors"
              >
                Admin Console
              </button>
            )}

            <button
              onClick={() => setShowEditProfile(true)}
              className="rounded-lg border border-gray-300 dark:border-[#2a2c33] bg-white dark:bg-[#18191e] hover:bg-gray-100 dark:hover:bg-[#23252d] px-3.5 py-2 text-xs font-medium text-gray-800 dark:text-gray-200 transition-colors"
            >
              Edit Profile
            </button>

            <button
              onClick={() => setShowChangePassword(true)}
              className="rounded-lg border border-gray-300 dark:border-[#2a2c33] bg-white dark:bg-[#18191e] hover:bg-gray-100 dark:hover:bg-[#23252d] px-3.5 py-2 text-xs font-medium text-gray-800 dark:text-gray-200 transition-colors"
            >
              Change Password
            </button>

            <button
              onClick={handleLogout}
              className="rounded-lg border border-rose-500/30 bg-rose-500/10 hover:bg-rose-500/20 px-3.5 py-2 text-xs font-medium text-rose-500 dark:text-rose-300 transition-colors"
            >
              Logout
            </button>
          </div>
        </header>

        {error && (
          <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-xs text-amber-400 flex items-center justify-between gap-3">
            <span>{error}</span>
            <button
              onClick={() => fetchAllData()}
              className="font-semibold underline hover:text-amber-300 shrink-0"
            >
              Retry
            </button>
          </div>
        )}

        {loading && questions.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 gap-3 text-gray-500 dark:text-gray-400">
            <Loader2 className="w-7 h-7 animate-spin text-blue-500" />
            <p className="text-sm">Loading your DSA sheet from API Gateway...</p>
          </div>
        ) : selectedTopic ? (
          <TopicView
            topic={selectedTopic}
            questions={questions}
            progressByQuestionId={progressByQuestionId}
            avgRatingByQuestionId={avgRatingByQuestionId}
            reviewCountByQuestionId={reviewCountByQuestionId}
            onBack={() => setSelectedTopic(null)}
            onToggleSolved={handleToggleSolved}
            onOpenReviews={(q) => setReviewQuestion(q)}
          />
        ) : (
          <>
            {/* Top KPI Cards */}
            <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="rounded-xl border border-gray-200 dark:border-[#2a2c33] bg-white dark:bg-[#16171b] p-5 flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-blue-600 flex items-center justify-center shrink-0 shadow-lg shadow-blue-600/25">
                  <BookOpen className="w-5 h-5 text-white" />
                </div>
                <div>
                  <div className="text-2xl font-bold text-gray-900 dark:text-white leading-tight">
                    {topics.length}
                  </div>
                  <div className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                    DSA Series Available
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-gray-200 dark:border-[#2a2c33] bg-white dark:bg-[#16171b] p-5 flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-violet-600 flex items-center justify-center shrink-0 shadow-lg shadow-violet-600/25">
                  <CheckCircle2 className="w-5 h-5 text-white" />
                </div>
                <div>
                  <div className="text-2xl font-bold text-gray-900 dark:text-white leading-tight">
                    {solvedCount}/{totalQuestions}
                  </div>
                  <div className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                    Questions Completed
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-gray-200 dark:border-[#2a2c33] bg-white dark:bg-[#16171b] p-5 flex items-center justify-center gap-2.5 text-xs text-gray-500 dark:text-gray-400">
                <span>Auto-refreshing in</span>
                <div className="relative w-9 h-9 flex items-center justify-center">
                  <svg className="w-9 h-9 -rotate-90" viewBox="0 0 36 36">
                    <circle
                      cx="18"
                      cy="18"
                      r="15"
                      fill="none"
                      stroke="currentColor"
                      className="text-gray-200 dark:text-[#2a2d36]"
                      strokeWidth="2.5"
                    />
                    <circle
                      cx="18"
                      cy="18"
                      r="15"
                      fill="none"
                      stroke="#3b82f6"
                      strokeWidth="2.5"
                      strokeDasharray={ringCircumference}
                      strokeDashoffset={ringOffset}
                      strokeLinecap="round"
                    />
                  </svg>
                  <span className="absolute text-xs font-semibold text-blue-500 dark:text-blue-400">
                    {countdown}
                  </span>
                </div>
                <span>seconds</span>
              </div>
            </section>

            {/* Progress & Reviews Card */}
            <ProgressAndReviews
              percent={percent}
              reviews={reviews}
              questions={questions}
              currentUserId={decoded.userId}
              isAdmin={isAdmin}
              onAddWebsiteReview={handleAddWebsiteReview}
              onDeleteReview={handleDeleteReview}
            />

            {/* Activity Graph & Leaderboard Card */}
            <ActivityAndLeaderboard
              userProgress={userProgress}
              leaderboard={leaderboard}
              userDirectory={userDirectory}
              currentUser={currentUser}
              rank={rank}
              onSync={() => fetchAllData({ silent: true })}
              syncing={syncing}
            />

            {/* Available Topics Grid */}
            <section className="space-y-4 pt-2">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                Available Topics
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {/* Highlighted DPP Card */}
                {(() => {
                  const dppStyle = getTopicStyle('DPP');
                  return (
                    <button
                      onClick={() => setSelectedTopic('DPP')}
                      className={`text-left rounded-xl border ${dppStyle.borderColor} ${dppStyle.bgClass} dpp-glow p-5 min-h-[128px] flex flex-col justify-start gap-2 hover:-translate-y-0.5 transition-transform`}
                    >
                      <h3 className={`text-lg font-bold ${dppStyle.titleColor}`}>
                        DPP
                      </h3>
                      <p className="text-xs leading-relaxed text-gray-300">
                        {dppStyle.description}
                      </p>
                    </button>
                  );
                })()}

                {/* Dynamic Topics from dsa-service */}
                {topics.map((topic, index) => {
                  const style = getTopicStyle(topic.name, index);
                  const solvedInTopic = questions.filter(
                    (q) =>
                      (q.topic || 'General').trim() === topic.name &&
                      progressByQuestionId.get(q.id)?.status === 'SOLVED'
                  ).length;

                  return (
                    <button
                      key={topic.name}
                      onClick={() => setSelectedTopic(topic.name)}
                      className={`text-left rounded-xl border ${style.borderColor} bg-white dark:bg-[#14151a] p-5 min-h-[128px] flex flex-col justify-between gap-3 hover:-translate-y-0.5 hover:bg-gray-50 dark:hover:bg-[#191b22] transition-all`}
                    >
                      <div className="space-y-1.5">
                        <h3 className={`text-lg font-bold ${style.titleColor}`}>
                          {topic.name}
                        </h3>
                        <p className="text-xs leading-relaxed text-gray-500 dark:text-gray-400">
                          {style.description}
                        </p>
                      </div>
                      <div className="text-[11px] font-medium text-gray-400 dark:text-gray-500">
                        {solvedInTopic} / {topic.count} solved
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>
          </>
        )}
      </div>

      {/* Toast */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 rounded-xl border border-gray-700 bg-[#1a1c22] px-4 py-2.5 text-sm text-white shadow-xl">
          {toast}
        </div>
      )}

      {/* Modals */}
      {showAdmin && (
        <AdminConsole
          questions={questions}
          onClose={() => setShowAdmin(false)}
          onDataChanged={() => fetchAllData({ silent: true })}
        />
      )}

      {showEditProfile && (
        <EditProfileModal
          user={currentUser}
          onClose={() => setShowEditProfile(false)}
          onSave={handleUpdateProfile}
        />
      )}

      {showChangePassword && (
        <ChangePasswordModal
          onClose={() => setShowChangePassword(false)}
          onSave={handleChangePassword}
        />
      )}

      {reviewQuestion && (
        <QuestionReviewsModal
          question={reviewQuestion}
          currentUserId={decoded.userId}
          isAdmin={isAdmin}
          onClose={() => setReviewQuestion(null)}
          onChanged={() => fetchAllData({ silent: true })}
        />
      )}
    </div>
  );
}
