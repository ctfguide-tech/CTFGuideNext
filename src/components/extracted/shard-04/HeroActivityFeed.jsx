export function HeroActivityFeed({ activityFeed, visibleCards }) {
  return (
    <div className="col-span-2 mt-10 hidden sm:block">
      <div className="space-y-2">
        {activityFeed.slice(0, visibleCards).map((card, index) => (
          <div
            key={card.userName}
            className="flex cursor-pointer items-center rounded-lg bg-neutral-800 p-4 transition-colors duration-300 ease-in-out hover:bg-neutral-700"
            style={{
              opacity: 0,
              animation: `fadeInUp 0.5s ease-out ${index * 0.2}s forwards`,
            }}
          >
            <img
              src={
                card.profilePic ? card.profilePic : `https://robohash.org/${card.userName}`
              }
              className="mr-4 h-12 w-12 rounded-full"
              alt={card.userName}
            />
            <div>
              <p className="font-bold text-white">{card.userName}</p>
              <p className="text-sm text-gray-400">
                solved <span className="text-yellow-400">{card.challengeName}</span>
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
