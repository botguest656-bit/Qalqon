export function FallbackShield2D({ className = '' }: { className?: string }) {
  return (
    <div
      className={`flex items-center justify-center w-full h-full ${className}`}
      aria-label="Qalqon 2D ramzi"
    >
      <svg viewBox="0 0 220 260" className="w-[210px] h-[250px] drop-shadow-[0_18px_40px_rgba(0,0,0,0.55)]">
        <defs>
          <linearGradient id="shBg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#1B3B2D" />
            <stop offset="55%" stopColor="#0E2119" />
            <stop offset="100%" stopColor="#07120D" />
          </linearGradient>
          <linearGradient id="shGold" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#F0D488" />
            <stop offset="50%" stopColor="#D4A843" />
            <stop offset="100%" stopColor="#9E7420" />
          </linearGradient>
        </defs>
        <path
          d="M110 14 L196 46 L186 142 C178 192 146 226 110 246 C74 226 42 192 34 142 L24 46 Z"
          fill="url(#shBg)"
          stroke="url(#shGold)"
          strokeWidth="8"
        />
        <path
          d="M110 34 L176 58 L168 136 C162 178 136 206 110 224 C84 206 58 178 52 136 L44 58 Z"
          fill="none"
          stroke="rgba(214,199,169,0.35)"
          strokeWidth="2"
        />
        <path
          d="M110 68 L122 100 L156 100 L128 120 L138 152 L110 133 L82 152 L92 120 L64 100 L98 100 Z"
          fill="url(#shGold)"
        />
        <path
          d="M72 174 L110 198 L148 174"
          fill="none"
          stroke="url(#shGold)"
          strokeWidth="6"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
}
