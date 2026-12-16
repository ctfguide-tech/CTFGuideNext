export function getAnnouncementKey(item) {
  return (
    item.id ??
    `${item.author || 'author'}-${item.createdAt || ''}-${(item.message || '').slice(0, 24)}`
  );
}
