import { formatUtcNumericDate } from '@/utils/formatters';

export function Badges(props) {
  const badges = Array.isArray(props.badges) ? props.badges : [];

  return (
    <>
      <h1 className="mt-5 text-4xl text-white">Badges</h1>
      {/* Fetch badges from API */}
      <div className="mt-4 grid grid-cols-5 gap-x-4 gap-y-4">
        {badges.map((data) => {
          const badgeName = data.badge?.badgeName || 'Badge';
          const badgeSlug = badgeName.toLowerCase();
          return (
            <div
              key={data.id || data.badge?.id || badgeSlug}
              style={{ backgroundColor: '#212121' }}
              className="align-center mx-auto w-full rounded-lg px-4 py-4  text-center"
            >
              {badgeSlug && (
                <img
                  src={`../badges/level1/${badgeSlug}.png`}
                  alt={`${badgeName} badge`}
                  width="100"
                  className="mx-auto mt-2 px-1"
                />
              )}

              <h1 className="mx-auto mt-2  text-center text-xl text-white">
                {badgeName}
              </h1>
              <h1 className="text-lg text-white ">
                {formatUtcNumericDate(data.createdAt)}
              </h1>
            </div>
          );
        })}
      </div>
    </>
  );
}
