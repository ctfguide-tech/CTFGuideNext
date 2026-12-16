import Image from 'next/image';

export function Logo() {
  return (
    <div className="mx-auto my-auto flex">
      <span className="spooky-logo relative mx-auto flex">
        <Image
          width={48}
          height={48}
          className="mx-auto w-12"
          src="/darkLogo.png"
          alt=""
          priority
          unoptimized
        />
        <svg className="holiday-hat" viewBox="0 0 36 25" aria-hidden="true">
          <path
            d="M4 13C6 6 11 1 18 1c6 0 10 6 14 16H9c1-3 2-6 4-9-3 1-6 3-9 5Z"
            fill="#f43f54"
          />
          <path
            d="M9 17c1-3 2-6 4-9l3-2-3 8c7-2 12-1 17 0l2 4Z"
            fill="#be123c"
          />
          <path
            d="M8 16c5-2 17-2 24 0 4 1 3 8-1 7-8-2-14-2-22 0-4 1-5-6-1-7Z"
            fill="#f0f9ff"
          />
          <circle cx="4.75" cy="13" r="4" fill="#f0f9ff" />
        </svg>
        {/* Witch hat, shown only while the Halloween theme is on (html.spooky) */}
        <svg className="spooky-hat" viewBox="0 0 48 40" aria-hidden="true">
          <path
            d="M8 34c6-2 12-3 16-3s10 1 16 3c-5 3-11 4-16 4S13 37 8 34z"
            fill="#3b0764"
            stroke="#a855f7"
            strokeOpacity="0.5"
          />
          <path
            d="M15 32 25 4c1-2 3-2 4 0l-3 4 6 24c-6-1-11-1-17 0z"
            fill="#4c1d95"
            stroke="#a855f7"
            strokeOpacity="0.5"
          />
          <path
            d="M15.6 28.5c5.5-1 11-1 16 0l.8 3.3c-6-1-11.4-1-17.6 0z"
            fill="#f97316"
          />
        </svg>
      </span>
      <span
        className="my-auto text-xl font-[660] tracking-[-0.04em] text-white"
        style={{ fontFamily: 'var(--font-inter), sans-serif' }}
      >
        CTFGuide
      </span>
    </div>
  );
}
