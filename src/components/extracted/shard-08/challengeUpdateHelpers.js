import { jwtDecode } from 'jwt-decode';
import { toast } from 'react-toastify';
import fileApi, { deleteFiles } from '@/utils/file-api';
import request, { getCookie, hydrateAuthSession } from '@/utils/request';

export const DEFAULT_HINTS = [
  { id: 'hint-1', message: 'No hints set', penalty: 0 },
  { id: 'hint-2', message: 'No hints set', penalty: 0 },
  { id: 'hint-3', message: 'No hints set', penalty: 0 },
];

export function buildInitialHints(challenge) {
  const rawHints = Array.isArray(challenge?.hints) ? challenge.hints : [];
  if (rawHints.length === 0) return DEFAULT_HINTS;
  return rawHints.map((item, idx) => ({
    id: item.id || `hint-${idx + 1}`,
    message: item.message || '',
    penalty: Number.isFinite(Number(item.penalty)) ? Number(item.penalty) : 0,
  }));
}

export async function submitChallengeUpdate({
  challenge,
  newChallengeName,
  hintItems,
  contentPreview,
  solution,
  existingConfig,
  newConfig,
  existingFiles,
  selectedFile,
}) {
  const cookie = (await hydrateAuthSession()) || getCookie();
  if (!cookie) {
    toast.error('Authentication session expired. Please log in again.');
    return false;
  }

  const { id: token } = jwtDecode(cookie);
  const fileIds = existingFiles.filter((f) => f.using).map((f) => f.fileId);
  const idsToDelete = existingFiles.filter((f) => !f.using).map((f) => f.fileId);

  if (idsToDelete.length > 0) {
    const deleted = await deleteFiles(idsToDelete, token);
    if (!deleted) {
      toast.error('Something went wrong with the file upload');
      return false;
    }
  }

  if (selectedFile) {
    const fileId = await fileApi(token, selectedFile);
    if (fileId === null) {
      toast.error('Something went wrong with the file upload');
      return false;
    }
    fileIds.push(fileId);
  }

  const exConfig = existingConfig.replace('\n', ' && ');
  const nConfig = newConfig.replace('\n', ' && ');
  const finalConfig = exConfig && nConfig ? `${exConfig} && ${nConfig}` : exConfig || nConfig;

  const challengeInfo = {
    id: challenge.id,
    name: newChallengeName,
    hints: hintItems.map((h) => h.message),
    penalty: hintItems.map((h) => h.penalty),
    content: contentPreview,
    solution,
    difficulty: challenge.difficulty || '',
    category: challenge.category || [],
    commands: finalConfig,
    fileIds,
  };

  const url = `${process.env.NEXT_PUBLIC_API_URL}/challenges/update-assignment-challenge`;
  const data = await request(url, 'POST', challengeInfo);
  if (data && data.success) {
    window.location.href = '';
    return true;
  }
  return false;
}
