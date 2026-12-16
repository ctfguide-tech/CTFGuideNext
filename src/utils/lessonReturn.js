import { lessonSlug } from './proCheckout';

// Only allow local curriculum IDs through the login and registration flows.
export function lessonDestination(lesson, authPage) {
  const valid = lessonSlug(lesson);
  if (authPage) return valid ? authPage + '?lesson=' + lesson : authPage;
  return valid ? '/learn/lessons/' + lesson : '/dashboard';
}
