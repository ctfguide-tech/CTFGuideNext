export function StreakFlame() {
  return (
    <svg viewBox="0 0 220 220" fill="none" aria-hidden="true" className="w-full">
      <defs>
        <linearGradient id="streak-edge" x1="0" y1="0" x2=".3" y2="1">
          <stop stopColor="#ffdb66" />
          <stop offset=".38" stopColor="#ff9023" />
          <stop offset=".76" stopColor="#ff4b15" />
          <stop offset="1" stopColor="#d92a17" />
        </linearGradient>
        <linearGradient id="streak-heart" x1=".5" y1="0" x2=".5" y2="1">
          <stop stopColor="#fff7aa" />
          <stop offset=".62" stopColor="#ffbf26" />
          <stop offset="1" stopColor="#ff6b0c" />
        </linearGradient>
        <radialGradient id="streak-halo">
          <stop stopColor="#ff6714" stopOpacity=".48" />
          <stop offset="1" stopColor="#fb520e" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx="108" cy="118" r="102" fill="url(#streak-halo)" />
      <g stroke="#ffac50" strokeOpacity=".22">
        <circle cx="110" cy="117" r="90" strokeDasharray="2 8" />
        <circle cx="110" cy="117" r="75" />
      </g>
      <g fill="#ff9a20">
        <path d="m36 60 5 10-5 10-5-10ZM181 122l4 8-4 8-4-8ZM65 23l3 6-3 6-3-6Z" />
        <circle cx="178" cy="48" r="2" />
        <circle cx="57" cy="183" r="2.8" />
        <circle cx="18" cy="139" r="2.2" />
        <circle cx="195" cy="90" r="2.4" />
      </g>
      <path fill="#ffcf66" d="m156 28 2.7 9.3L168 40l-9.3 2.7L156 52l-2.7-9.3L144 40l9.3-2.7ZM31 151l2 6 6 2-6 2-2 6-2-6-6-2 6-2ZM166 168l1.8 6.2L174 176l-6.2 1.8L166 184l-1.8-6.2L158 176l6.2-1.8Z" />
      <path fill="url(#streak-edge)" d="M107 12c27 23 44 51 34 84 11-4 17-16 19-27 31 45 20 111-47 122-42 2-76-26-70-69 2-18 12-37 25-47 0 14 4 23 11 27C69 67 116 54 107 12Z" />
      <path fill="#ff6520" d="M107 12c18 42-8 69-17 87-4 8-6 16-4 22-12-4-19-14-23-24-23 45-2 80 35 90-65-2-74-76-30-112 0 14 4 23 11 27C69 67 116 54 107 12Z" />
      <path fill="#ffb42b" d="M109 191c-32-6-51-28-41-63 4 9 11 13 18 14-7-32 27-45 33-77 20 21 18 49 10 64 11-4 19-13 24-23 14 41-2 77-44 85Z" />
      <path fill="url(#streak-heart)" d="M109 191c-23-6-34-22-28-39 3 4 7 7 12 8-1-22 15-31 19-53 23 28 1 44 19 44 2-3 6-6 8-11 9 26-7 46-30 51Z" />
      <path fill="#fff4b5" d="M110 189c-13-6-16-18-8-30 0 5 2 8 5 9-2-10 6-15 6-26 9 12 8 20 7 25l6-6c3 13-5 24-16 28Z" />
      <ellipse cx="110" cy="204" rx="49" ry="4" fill="#ff8035" opacity=".16" />
    </svg>
  );
}
