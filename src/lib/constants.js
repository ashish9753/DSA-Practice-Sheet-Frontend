export const RANKS = [
  {
    name: 'Bronze',
    minPercent: 0,
    color: '#c27c43',
    badgeFill: 'from-amber-700 to-orange-600',
    ringColor: '#c27c43',
    glow: 'rgba(194, 124, 67, 0.35)',
  },
  {
    name: 'Silver',
    minPercent: 20,
    color: '#cbd5e1',
    badgeFill: 'from-slate-400 to-slate-200',
    ringColor: '#cbd5e1',
    glow: 'rgba(203, 213, 225, 0.35)',
  },
  {
    name: 'Gold',
    minPercent: 40,
    color: '#facc15',
    badgeFill: 'from-yellow-500 to-amber-300',
    ringColor: '#facc15',
    glow: 'rgba(250, 204, 21, 0.35)',
  },
  {
    name: 'Platinum',
    minPercent: 60,
    color: '#38bdf8',
    badgeFill: 'from-sky-400 to-slate-100',
    ringColor: '#e2e8f0',
    glow: 'rgba(56, 189, 248, 0.45)',
  },
  {
    name: 'Diamond',
    minPercent: 80,
    color: '#818cf8',
    badgeFill: 'from-indigo-400 to-cyan-300',
    ringColor: '#818cf8',
    glow: 'rgba(129, 140, 248, 0.45)',
  },
  {
    name: 'Grandmaster',
    minPercent: 95,
    color: '#c084fc',
    badgeFill: 'from-fuchsia-500 to-violet-300',
    ringColor: '#c084fc',
    glow: 'rgba(192, 132, 252, 0.5)',
  },
];

export const TOPIC_STYLES = {
  DPP: {
    titleColor: 'text-white',
    borderColor: 'border-sky-400/80',
    bgClass: 'bg-gradient-to-br from-sky-900/45 via-[#161a22] to-[#13151a]',
    description:
      'Daily Practice Program — choose a topic or practise every topic with fresh random questions',
    isDpp: true,
  },
  Sorting: {
    titleColor: 'text-fuchsia-400',
    borderColor: 'border-fuchsia-500/70',
    description: 'Master sorting algorithms and techniques',
  },
  Array: {
    titleColor: 'text-lime-400',
    borderColor: 'border-lime-500/70',
    description: 'Master array manipulation, searching, and sorting',
  },
  'Binary Search': {
    titleColor: 'text-sky-400',
    borderColor: 'border-sky-500/70',
    description: 'Master binary search on 1D, 2D arrays, and search space',
  },
  String: {
    titleColor: 'text-orange-400',
    borderColor: 'border-orange-500/70',
    description: 'Master string algorithms, pattern matching, and text processing',
  },
  LinkedList: {
    titleColor: 'text-purple-400',
    borderColor: 'border-purple-500/70',
    description: 'Master linked list operations, pointers, and node manipulation',
  },
  Recursion: {
    titleColor: 'text-rose-400',
    borderColor: 'border-rose-500/70',
    description: 'Master recursion, backtracking, and recursive problem-solving techniques',
  },
  BitManipulation: {
    titleColor: 'text-cyan-400',
    borderColor: 'border-cyan-500/70',
    description: 'Master bit manipulation tricks, bitwise operations, and binary arithmetic',
  },
  StackAndQueues: {
    titleColor: 'text-amber-400',
    borderColor: 'border-amber-500/70',
    description: 'Master stack and queue operations, monotonic stacks, and sliding window techniques',
  },
  SlidingWindow: {
    titleColor: 'text-violet-400',
    borderColor: 'border-violet-500/70',
    description: 'Master sliding window and two pointer patterns for subarray and substring problems',
  },
  BinaryTrees: {
    titleColor: 'text-emerald-400',
    borderColor: 'border-emerald-500/70',
    description: 'Master binary trees, tree traversals, and advanced tree algorithms',
  },
  BinarySearchTrees: {
    titleColor: 'text-blue-400',
    borderColor: 'border-blue-500/70',
    description: 'Master binary search trees, BST operations, and tree balancing',
  },
  Heaps: {
    titleColor: 'text-teal-400',
    borderColor: 'border-teal-500/70',
    description: 'Master heaps, priority queues, and heap-based algorithms',
  },
  Greedy: {
    titleColor: 'text-yellow-400',
    borderColor: 'border-yellow-500/70',
    description: 'Master greedy strategies, interval scheduling, and optimization problems',
  },
  Graphs: {
    titleColor: 'text-indigo-400',
    borderColor: 'border-indigo-500/70',
    description: 'Master graph traversal, shortest paths, topological sort, and advanced graph algorithms',
  },
};

const FALLBACK_PALETTE = [
  { titleColor: 'text-fuchsia-400', borderColor: 'border-fuchsia-500/65' },
  { titleColor: 'text-lime-400', borderColor: 'border-lime-500/65' },
  { titleColor: 'text-sky-400', borderColor: 'border-sky-500/65' },
  { titleColor: 'text-orange-400', borderColor: 'border-orange-500/65' },
  { titleColor: 'text-purple-400', borderColor: 'border-purple-500/65' },
  { titleColor: 'text-rose-400', borderColor: 'border-rose-500/65' },
  { titleColor: 'text-cyan-400', borderColor: 'border-cyan-500/65' },
  { titleColor: 'text-amber-400', borderColor: 'border-amber-500/65' },
  { titleColor: 'text-emerald-400', borderColor: 'border-emerald-500/65' },
  { titleColor: 'text-indigo-400', borderColor: 'border-indigo-500/65' },
];

export function getTopicStyle(topic, index = 0) {
  if (!topic) {
    return {
      titleColor: 'text-sky-400',
      borderColor: 'border-sky-500/65',
      description: 'Practice curated algorithmic problems',
    };
  }
  const exact = TOPIC_STYLES[topic];
  if (exact) return exact;

  const normalized = topic.replace(/\s+/g, '').toLowerCase();
  const match = Object.entries(TOPIC_STYLES).find(
    ([key]) => key.replace(/\s+/g, '').toLowerCase() === normalized
  );
  if (match) return match[1];

  const palette = FALLBACK_PALETTE[index % FALLBACK_PALETTE.length];
  return {
    titleColor: palette.titleColor,
    borderColor: palette.borderColor,
    description: `Practice curated ${topic} problems and strengthen core concepts`,
  };
}

export const DIFFICULTY_STYLES = {
  EASY: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
  MEDIUM: 'bg-amber-500/15 text-amber-400 border-amber-500/30',
  HARD: 'bg-rose-500/15 text-rose-400 border-rose-500/30',
};
