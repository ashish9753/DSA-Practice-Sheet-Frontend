import { useEffect, useState } from 'react';
import {
  Activity,
  Edit3,
  Loader2,
  Plus,
  Server,
  ShieldCheck,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { adminApi, dsaApi, userApi } from '../lib/api';

const EMPTY_QUESTION = {
  title: '',
  description: '',
  difficulty: 'EASY',
  topic: '',
  platform: 'LeetCode',
  problemUrl: '',
  gfgUrl: '',
};

export default function AdminConsole({ questions, onClose, onDataChanged }) {
  const [tab, setTab] = useState('services');
  const [health, setHealth] = useState(null);
  const [services, setServices] = useState({});
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [form, setForm] = useState(EMPTY_QUESTION);
  const [editingId, setEditingId] = useState(null);
  const [savingQuestion, setSavingQuestion] = useState(false);

  const loadServices = async () => {
    setLoading(true);
    setError('');
    try {
      const [h, s] = await Promise.all([
        adminApi.getHealth(),
        adminApi.getServices(),
      ]);
      setHealth(h);
      setServices(s?.services || {});
    } catch (err) {
      setError(err.message || 'Could not load admin service registry.');
    } finally {
      setLoading(false);
    }
  };

  const loadUsers = async () => {
    setLoading(true);
    setError('');
    try {
      const list = await userApi.getAllUsers();
      setUsers(Array.isArray(list) ? list : []);
    } catch (err) {
      setError(err.message || 'Could not load users.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (tab === 'services') loadServices();
    if (tab === 'users') loadUsers();
  }, [tab]);

  const handleSaveQuestion = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    setSavingQuestion(true);
    setError('');
    try {
      const payload = {
        ...form,
        title: form.title.trim(),
        topic: form.topic.trim(),
        platform: form.platform.trim(),
        problemUrl: form.problemUrl.trim(),
        gfgUrl: form.gfgUrl.trim(),
        description: form.description.trim(),
      };
      if (editingId) {
        await dsaApi.updateQuestion(editingId, payload);
      } else {
        await dsaApi.addQuestion(payload);
      }
      setForm(EMPTY_QUESTION);
      setEditingId(null);
      onDataChanged();
    } catch (err) {
      setError(err.message || 'Could not save question.');
    } finally {
      setSavingQuestion(false);
    }
  };

  const handleEditQuestion = (q) => {
    setEditingId(q.id);
    setForm({
      title: q.title || '',
      description: q.description || '',
      difficulty: q.difficulty || 'EASY',
      topic: q.topic || '',
      platform: q.platform || '',
      problemUrl: q.problemUrl || '',
      gfgUrl: q.gfgUrl || '',
    });
  };

  const handleDeleteQuestion = async (id) => {
    try {
      await dsaApi.deleteQuestion(id);
      onDataChanged();
    } catch (err) {
      setError(err.message || 'Could not delete question.');
    }
  };

  const handleDeleteUser = async (id) => {
    try {
      await userApi.deleteUser(id);
      await loadUsers();
    } catch (err) {
      setError(err.message || 'Could not delete user.');
    }
  };

  const serviceEntries = Object.entries(services);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
      <div className="w-full max-w-5xl rounded-2xl border border-gray-200 dark:border-[#2a2c33] bg-white dark:bg-[#16171b] shadow-2xl max-h-[92vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 dark:border-[#262830]">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="w-5 h-5 text-blue-500" />
            <div>
              <h2 className="text-lg font-bold text-gray-900 dark:text-white">
                Admin Console
              </h2>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Manage Eureka services, DSA questions, and registered users
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg text-gray-400 hover:text-white hover:bg-gray-100 dark:hover:bg-[#23252d]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex items-center gap-6 px-6 border-b border-gray-200 dark:border-[#262830]">
          <button
            onClick={() => setTab('services')}
            className={`py-3 text-sm font-medium border-b-2 inline-flex items-center gap-1.5 ${
              tab === 'services'
                ? 'border-blue-500 text-gray-900 dark:text-white'
                : 'border-transparent text-gray-500 dark:text-gray-400'
            }`}
          >
            <Server className="w-4 h-4" />
            Services
          </button>
          <button
            onClick={() => setTab('questions')}
            className={`py-3 text-sm font-medium border-b-2 inline-flex items-center gap-1.5 ${
              tab === 'questions'
                ? 'border-blue-500 text-gray-900 dark:text-white'
                : 'border-transparent text-gray-500 dark:text-gray-400'
            }`}
          >
            <Plus className="w-4 h-4" />
            Questions ({questions.length})
          </button>
          <button
            onClick={() => setTab('users')}
            className={`py-3 text-sm font-medium border-b-2 inline-flex items-center gap-1.5 ${
              tab === 'users'
                ? 'border-blue-500 text-gray-900 dark:text-white'
                : 'border-transparent text-gray-500 dark:text-gray-400'
            }`}
          >
            <Users className="w-4 h-4" />
            Users
          </button>
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto flex-1 space-y-5">
          {error && (
            <div className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-4 py-2.5 text-xs text-rose-400">
              {error}
            </div>
          )}

          {tab === 'services' && (
            <div className="space-y-4">
              {loading ? (
                <div className="flex justify-center py-10">
                  <Loader2 className="w-6 h-6 animate-spin text-blue-500" />
                </div>
              ) : (
                <>
                  {health && (
                    <div className="flex items-center justify-between rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3">
                      <div className="flex items-center gap-2 text-sm text-emerald-400 font-medium">
                        <Activity className="w-4 h-4" />
                        {health.service}
                      </div>
                      <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300">
                        {health.status}
                      </span>
                    </div>
                  )}

                  {serviceEntries.length === 0 ? (
                    <p className="text-sm text-gray-500 dark:text-gray-400 text-center py-8">
                      No registered services returned by Eureka.
                    </p>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {serviceEntries.map(([serviceId, instances]) => (
                        <div
                          key={serviceId}
                          className="rounded-xl border border-gray-200 dark:border-[#2a2c33] bg-gray-50 dark:bg-[#121317] p-4 space-y-2"
                        >
                          <div className="flex items-center justify-between">
                            <span className="font-semibold text-sm text-gray-900 dark:text-white uppercase">
                              {serviceId}
                            </span>
                            <span className="text-xs text-emerald-400">
                              {instances.length} instance{instances.length === 1 ? '' : 's'}
                            </span>
                          </div>
                          {instances.map((inst, idx) => (
                            <div
                              key={idx}
                              className="text-xs font-mono text-gray-500 dark:text-gray-400 truncate"
                            >
                              {inst.uri || `${inst.host}:${inst.port}`}
                            </div>
                          ))}
                        </div>
                      ))}
                    </div>
                  )}
                </>
              )}
            </div>
          )}

          {tab === 'questions' && (
            <div className="space-y-6">
              <form
                onSubmit={handleSaveQuestion}
                className="rounded-xl border border-gray-200 dark:border-[#2a2c33] bg-gray-50 dark:bg-[#121317] p-4 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-gray-900 dark:text-white">
                    {editingId ? `Edit Question #${editingId}` : 'Add New Question'}
                  </h3>
                  {editingId && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingId(null);
                        setForm(EMPTY_QUESTION);
                      }}
                      className="text-xs text-gray-400 hover:text-white"
                    >
                      Cancel Edit
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <input
                    required
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    placeholder="Title (e.g. Two Sum)"
                    className="rounded-lg border border-gray-300 dark:border-[#2d3038] bg-white dark:bg-[#18191f] px-3 py-2 text-sm text-gray-900 dark:text-white"
                  />
                  <input
                    value={form.topic}
                    onChange={(e) => setForm({ ...form, topic: e.target.value })}
                    placeholder="Topic (e.g. Array)"
                    className="rounded-lg border border-gray-300 dark:border-[#2d3038] bg-white dark:bg-[#18191f] px-3 py-2 text-sm text-gray-900 dark:text-white"
                  />
                  <select
                    value={form.difficulty}
                    onChange={(e) => setForm({ ...form, difficulty: e.target.value })}
                    className="rounded-lg border border-gray-300 dark:border-[#2d3038] bg-white dark:bg-[#18191f] px-3 py-2 text-sm text-gray-900 dark:text-white"
                  >
                    <option value="EASY">EASY</option>
                    <option value="MEDIUM">MEDIUM</option>
                    <option value="HARD">HARD</option>
                  </select>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <input
                    value={form.platform}
                    onChange={(e) => setForm({ ...form, platform: e.target.value })}
                    placeholder="Platform (e.g. LeetCode)"
                    className="rounded-lg border border-gray-300 dark:border-[#2d3038] bg-white dark:bg-[#18191f] px-3 py-2 text-sm text-gray-900 dark:text-white"
                  />
                  <input
                    value={form.problemUrl}
                    onChange={(e) => setForm({ ...form, problemUrl: e.target.value })}
                    placeholder="Problem URL (https://...)"
                    className="rounded-lg border border-gray-300 dark:border-[#2d3038] bg-white dark:bg-[#18191f] px-3 py-2 text-sm text-gray-900 dark:text-white"
                  />
                  <input
                    value={form.gfgUrl}
                    onChange={(e) => setForm({ ...form, gfgUrl: e.target.value })}
                    placeholder="GFG URL (https://...)"
                    className="rounded-lg border border-gray-300 dark:border-[#2d3038] bg-white dark:bg-[#18191f] px-3 py-2 text-sm text-gray-900 dark:text-white"
                  />
                </div>

                <input
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="Short description"
                  className="w-full rounded-lg border border-gray-300 dark:border-[#2d3038] bg-white dark:bg-[#18191f] px-3 py-2 text-sm text-gray-900 dark:text-white"
                />

                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={savingQuestion}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-60 px-4 py-2 text-sm font-medium text-white"
                  >
                    {savingQuestion && <Loader2 className="w-4 h-4 animate-spin" />}
                    {editingId ? 'Save Changes' : 'Add Question'}
                  </button>
                </div>
              </form>

              <div className="overflow-x-auto rounded-xl border border-gray-200 dark:border-[#262830]">
                <table className="w-full text-sm text-left">
                  <thead className="bg-gray-50 dark:bg-[#121317] text-xs uppercase text-gray-500 dark:text-gray-400">
                    <tr>
                      <th className="px-4 py-3">Title</th>
                      <th className="px-4 py-3">Topic</th>
                      <th className="px-4 py-3">Difficulty</th>
                      <th className="px-4 py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200 dark:divide-[#23252d]">
                    {questions.map((q) => (
                      <tr key={q.id}>
                        <td className="px-4 py-2.5 text-gray-900 dark:text-white font-medium">
                          {q.title}
                        </td>
                        <td className="px-4 py-2.5 text-xs text-gray-500 dark:text-gray-400">
                          {q.topic || 'General'}
                        </td>
                        <td className="px-4 py-2.5 text-xs text-gray-500 dark:text-gray-400">
                          {q.difficulty}
                        </td>
                        <td className="px-4 py-2.5">
                          <div className="flex justify-end gap-1">
                            <button
                              onClick={() => handleEditQuestion(q)}
                              className="p-1.5 rounded-lg text-gray-400 hover:text-blue-400 hover:bg-blue-500/10"
                            >
                              <Edit3 className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleDeleteQuestion(q.id)}
                              className="p-1.5 rounded-lg text-gray-400 hover:text-rose-400 hover:bg-rose-500/10"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {tab === 'users' && (
            <div>
              {loading ? (
                <div className="flex justify-center py-10">
                  <Loader2 className="w-6 h-6 animate-spin text-blue-500" />
                </div>
              ) : (
                <div className="overflow-x-auto rounded-xl border border-gray-200 dark:border-[#262830]">
                  <table className="w-full text-sm text-left">
                    <thead className="bg-gray-50 dark:bg-[#121317] text-xs uppercase text-gray-500 dark:text-gray-400">
                      <tr>
                        <th className="px-4 py-3">ID</th>
                        <th className="px-4 py-3">Name</th>
                        <th className="px-4 py-3">Email</th>
                        <th className="px-4 py-3 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200 dark:divide-[#23252d]">
                      {users.map((u) => (
                        <tr key={u.id}>
                          <td className="px-4 py-2.5 text-gray-500">#{u.id}</td>
                          <td className="px-4 py-2.5 text-gray-900 dark:text-white font-medium">
                            {u.name}
                          </td>
                          <td className="px-4 py-2.5 text-gray-500 dark:text-gray-400">
                            {u.email}
                          </td>
                          <td className="px-4 py-2.5 text-right">
                            <button
                              onClick={() => handleDeleteUser(u.id)}
                              className="p-1.5 rounded-lg text-gray-400 hover:text-rose-400 hover:bg-rose-500/10"
                              title="Delete user"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
