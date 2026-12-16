import Link from 'next/link';

export function WriteupAuthorByline({ avatarSrc, username, role }) {
  const roleClass =
    role === 'PRO'
      ? 'bg-gradient-to-r from-orange-400 to-yellow-400 bg-clip-text text-transparent'
      : '';

  return (
    <div className="flex items-center">
      {avatarSrc && (
        <img
          src={avatarSrc}
          alt={`${username || 'Author'} avatar`}
          className="h-8 w-8 bg-neutral-700 rounded-full mr-2"
        />
      )}
      <p className="text-lg">
        Authored by{' '}
        <Link
          href={`/users/${username}`}
          className={`text-blue-500 hover:underline ${roleClass}`}
        >
          {username}
        </Link>
      </p>
    </div>
  );
}

export function WriteupVideoEmbed({ youtubeId, title }) {
  if (!youtubeId) return null;
  const frameTitle = title
    ? `${title} video walkthrough`
    : 'Writeup video walkthrough';

  return (
    <div className="text-white bg-neutral-900/50 border border-neutral-800/50 rounded-lg p-4 mt-2">
      <iframe
        title={frameTitle}
        width="100%"
        height="315"
        src={`https://www.youtube.com/embed/${youtubeId}`}
        frameBorder="0"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowFullScreen
      />
    </div>
  );
}
