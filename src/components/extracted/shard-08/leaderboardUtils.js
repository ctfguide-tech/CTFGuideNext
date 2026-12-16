export function getLeaderboardAvatarUrl(user) {
  if (user?.profileImage) {
    return user.profileImage;
  }
  return `https://robohash.org/${encodeURIComponent(user?.username || 'user')}`;
}
