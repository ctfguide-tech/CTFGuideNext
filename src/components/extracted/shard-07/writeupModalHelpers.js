import request from '@/utils/request';

export function buildAuthorAvatar(authorPfp, username) {
  if (authorPfp) return authorPfp;
  if (!username) return '';
  return `https://robohash.org/${username}.png?set=set1&size=150x150`;
}

export async function submitWriteupVote(writeupId, action) {
  const label = action === 'upvote' ? 'Upvoted writeup' : 'Downvoted writeup';
  try {
    const response = await request(
      `${process.env.NEXT_PUBLIC_API_URL}/writeups/${writeupId}/${action}`,
      'POST',
      { message: label }
    );
    if (response?.success) {
      return { upvotes: response.upvotes, downvotes: response.downvotes };
    }
    console.error(`Failed to ${action}:`, response?.message);
    return null;
  } catch (error) {
    console.error(`Error during ${action}:`, error);
    return null;
  }
}
