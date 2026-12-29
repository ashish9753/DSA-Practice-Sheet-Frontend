export default function RankBadge({ rank, username }) {
  const palette = {
    Bronze: { primary: '#d97706', secondary: '#92400e', gem: '#fbbf24', wing: '#b45309' },
    Silver: { primary: '#e2e8f0', secondary: '#64748b', gem: '#f1f5f9', wing: '#94a3b8' },
    Gold: { primary: '#fde047', secondary: '#a16207', gem: '#fef08a', wing: '#eab308' },
    Platinum: { primary: '#e2e8f0', secondary: '#475569', gem: '#7dd3fc', wing: '#cbd5e1' },
    Diamond: { primary: '#a5b4fc', secondary: '#3730a3', gem: '#67e8f9', wing: '#818cf8' },
    Grandmaster: { primary: '#f0abfc', secondary: '#6b21a8', gem: '#e879f9', wing: '#c084fc' },
  };
  const c = palette[rank?.name] || palette.Platinum;

  return (
    <div className="flex flex-col items-center justify-center gap-2 select-none">
      <div
        className="relative flex items-center justify-center"
        style={{ filter: `drop-shadow(0 0 18px ${rank?.glow || 'rgba(56,189,248,0.4)'})` }}
      >
        <svg viewBox="0 0 160 130" className="w-32 h-28" aria-label={`${rank?.name || 'Bronze'} Badge`}>
          <defs>
            <linearGradient id={`metal-${rank?.name}`} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor={c.primary} />
              <stop offset="50%" stopColor="#f8fafc" stopOpacity="0.9" />
              <stop offset="100%" stopColor={c.secondary} />
            </linearGradient>
            <linearGradient id={`gem-${rank?.name}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.95" />
              <stop offset="45%" stopColor={c.gem} />
              <stop offset="100%" stopColor={c.secondary} />
            </linearGradient>
          </defs>

          {/* Left wing */}
          <path
            d="M48 48 L12 26 L22 46 L16 56 L36 62 L28 72 L52 76 Z"
            fill={`url(#metal-${rank?.name})`}
            stroke="#1e293b"
            strokeWidth="1.5"
          />
          {/* Right wing */}
          <path
            d="M112 48 L148 26 L138 46 L144 56 L124 62 L132 72 L108 76 Z"
            fill={`url(#metal-${rank?.name})`}
            stroke="#1e293b"
            strokeWidth="1.5"
          />
          {/* Crossed swords behind shield */}
          <path d="M52 24 L108 98" stroke={c.wing} strokeWidth="5" strokeLinecap="round" />
          <path d="M108 24 L52 98" stroke={c.wing} strokeWidth="5" strokeLinecap="round" />

          {/* Outer shield */}
          <path
            d="M80 18 L114 34 L110 74 L80 96 L50 74 L46 34 Z"
            fill="#0f172a"
            stroke={`url(#metal-${rank?.name})`}
            strokeWidth="5"
          />
          {/* Inner diamond gem */}
          <path
            d="M80 34 L98 48 L80 76 L62 48 Z"
            fill={`url(#gem-${rank?.name})`}
            stroke="#0f172a"
            strokeWidth="1.5"
          />
          <path d="M80 34 L80 76 M62 48 L98 48" stroke="#ffffff" strokeOpacity="0.55" strokeWidth="1" />

          {/* Banner ribbon */}
          <path
            d="M36 82 L124 82 L116 104 L80 112 L44 104 Z"
            fill="#18181b"
            stroke={`url(#metal-${rank?.name})`}
            strokeWidth="2.5"
          />
          <text
            x="80"
            y="95"
            textAnchor="middle"
            fill="#f8fafc"
            fontSize="11"
            fontWeight="700"
            letterSpacing="0.5"
          >
            {rank?.name || 'Bronze'}
          </text>
          <text
            x="80"
            y="105"
            textAnchor="middle"
            fill="#94a3b8"
            fontSize="6.5"
            fontWeight="500"
          >
            dsa-sheet
          </text>
        </svg>
      </div>
      <p className="text-xs text-gray-500 dark:text-gray-400">
        Earned by{' '}
        <span className="font-semibold text-gray-900 dark:text-white">
          {username || 'coder'}
        </span>
      </p>
    </div>
  );
}
