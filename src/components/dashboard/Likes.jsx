import Link from 'next/link';

export function Likes({ likes = [] }) {
  return (
    <>
      <h1 className="mt-5 text-4xl text-white">Likes</h1>
      <div className="mt-5 flex flex-col">
        {likes.map((like) => (
          <div
            key={like.id || like.challengeUrl || like.challenge?.id || like.challenge?.title}
            className="border border-blue-400 bg-[#212121] hover:bg-[#303030]"
          >
            <Link
              href={like.challengeUrl || '#'}
              className="align-center mb-4 flex rounded-lg px-5 py-3 text-white"
            >
              <h2 className="align-middle text-xl font-semibold">{like.challenge.title}</h2>

              <div className="align-center ml-auto mt-1 flex">
                <p>{like.challenge.category.join(', ')}</p>
              </div>
            </Link>
          </div>
        ))}
      </div>
    </>
  );
}
