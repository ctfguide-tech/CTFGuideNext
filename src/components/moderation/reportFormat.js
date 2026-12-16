import { safeJsonParse } from '@/utils/formatters';

export const reportLabels = {
  GENERAL: 'General support',
  ACCOUNT: 'Account support',
  BILLING: 'Billing support',
  USER: 'User report',
  CHALLENGE: 'Challenge report',
  COMMENT: 'Comment report',
  BUG: 'Bug report',
  FEATURE: 'Feature request',
};

export const statusLabels = {
  PENDING: 'New',
  IN_REVIEW: 'In review',
  RESOLVED: 'Resolved',
  REJECTED: 'Rejected',
};

export const isOpenReport = ({ status }) => !status || status === 'PENDING' || status === 'IN_REVIEW';

// Older rows contain JSON strings. New reports store a structured JSON object.
export function reportMetadata(report) {
  const raw = typeof report.metadata === 'string' ? safeJsonParse(report.metadata) : report.metadata;
  return Object.fromEntries(Object.entries(raw || {}).filter(([, value]) => typeof value === 'string'));
}
