import { lessonSlug } from './proCheckout';

export function matchInvite(value) {
  return typeof value === 'string' && /^[A-Za-z0-9_-]{24}$/.test(value)
    ? value
    : '';
}

// Only fixed local destinations survive sign-in, registration and onboarding.
export function learningDestination({ lesson, arena, invite }, authPage) {
  if (arena === '1') {
    const id = matchInvite(invite);
    if (authPage) return authPage + '?arena=1' + (id ? '&invite=' + id : '');
    return '/learn/arena' + (id ? '?invite=' + id : '');
  }
  const valid = lessonSlug(lesson);
  if (authPage) return valid ? authPage + '?lesson=' + lesson : authPage;
  return valid ? '/learn/lessons/' + lesson : '/dashboard';
}
