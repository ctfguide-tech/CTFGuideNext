import { useMemo } from 'react';

export function KanaTimeline({ kanaLog, onSeek }) {
  const keyedEvents = useMemo(() => {
    const counts = new Map();
    return (kanaLog || []).map((item) => {
      const baseKey = `${item.seconds}-${item.timestamp}-${item.header}`;
      const count = counts.get(baseKey) || 0;
      counts.set(baseKey, count + 1);
      return {
        item,
        key: count === 0 ? baseKey : `${baseKey}-${count}`,
      };
    });
  }, [kanaLog]);

  return (
    <div>
      <ol className="relative border-s border-neutral-200">
        {keyedEvents.map(({ item, key }) => (
          <li key={key} id={`seek${item.seconds}`} className="relative mb-10 ms-4">
            <div className="absolute -start-1.5 mt-1.5 h-3 w-3 rounded-full border border-neutral-800 bg-blue-500" />
            <button
              type="button"
              onClick={() => onSeek(item.seconds)}
              className="w-full text-left cursor-pointer p-4 hover:bg-neutral-800 rounded"
            >
              <time className="mb-1 text-sm font-normal leading-none text-neutral-400 block">
                {item.timestamp}
              </time>
              <h3 className="text-md font-semibold text-blue-400">{item.header}</h3>
              <p className="text-base font-normal text-slate-100">{item.event}</p>
            </button>
          </li>
        ))}
      </ol>

      {kanaLog && kanaLog.length === 0 && (
        <div className="text-white text-lg text-center mx-auto bg-neutral-800 rounded-lg px-2 py-4">
          <i className="fas fa-spinner text-2xl fa-spin" aria-hidden="true" />
          <p className="font-semibold">We&apos;re still processing this session.</p>
          <p className="text-sm">You can still view the session recording.</p>
        </div>
      )}
    </div>
  );
}
