import { hydrateAuthSession } from './request.js';

export const MAX_FILE_BYTES = 16 * 1024 * 1024;

function filePath(id, action = '', challengeId) {
  if (!id || id === '.' || id === '..') throw new Error('Missing attachment.');
  const query = challengeId ? `?challengeId=${encodeURIComponent(challengeId)}` : '';
  return `/${encodeURIComponent(id)}${action}${query}`;
}

async function fileRequest(path, options = {}) {
  const token = await hydrateAuthSession();
  if (!token) throw new Error('Sign in to access challenge files.');
  let response;
  try {
    response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/challenge-files${path}`, {
      ...options,
      headers: { Authorization: `Bearer ${token}` },
      redirect: 'error',
    });
  } catch (error) {
    if (error.name === 'AbortError') throw error;
    throw new Error('Cannot reach the file service. Please try again.');
  }
  if (!response.ok) {
    if (response.status === 401) throw new Error('Your session expired. Sign in again.');
    if (response.status === 403) throw new Error('You do not have access to this file.');
    if ([404, 410].includes(response.status)) throw new Error('This file is no longer available.');
    const error = await response.json().catch(() => null);
    const message = error?.message || error?.error;
    throw new Error(typeof message === 'string' ? message : 'File request failed. Please try again.');
  }
  return response;
}

async function fileMetadata(path, options) {
  const response = await fileRequest(path, options);
  const data = await response.json();
  if (!data?.id || !data.name) throw new Error('The file service returned incomplete metadata.');
  return { ...data, id: String(data.id) };
}

// Some classroom and older creator endpoints return only fileIds. Keep the
// original IDs on a metadata error so saving an edit never drops those files.
export async function getAttachments(challenge, signal) {
  if (Array.isArray(challenge?.attachments)) return challenge.attachments;
  const ids = Array.isArray(challenge?.fileIds) ? challenge.fileIds : [];
  return Promise.all(ids.map(async (id) => {
    try {
      return await fileMetadata(filePath(id, '/metadata', challenge.id), { signal });
    } catch (error) {
      if (error.name === 'AbortError') throw error;
      return { id, name: 'Unavailable attachment', error: error.message };
    }
  }));
}

export async function getFile(file, challengeId) {
  const response = await fileRequest(filePath(file.id, '', challengeId));
  const blob = await response.blob();
  if (Number.isFinite(file.size) && blob.size !== file.size) {
    throw new Error('The file was incomplete. Please try downloading it again.');
  }
  if (file.sha256 && window.crypto?.subtle) {
    const data = await window.crypto.subtle.digest('SHA-256', await blob.arrayBuffer());
    const hash = Array.from(new Uint8Array(data), (value) => value.toString(16).padStart(2, '0')).join('');
    if (hash !== file.sha256.toLowerCase()) {
      throw new Error('The file did not match its checksum. Please try downloading it again.');
    }
  }

  const href = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = href;
  link.download = file.name;
  link.hidden = true;
  document.body.appendChild(link);
  try {
    link.click();
  } finally {
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(href), 30000);
  }
}

export default async function uploadFile(file) {
  if (!file?.name || !file.size) throw new Error('Choose a nonempty file to upload.');
  if (file.size > MAX_FILE_BYTES) throw new Error('Each file must be 16 MiB or smaller.');
  const body = new FormData();
  body.append('file', file);
  const uploaded = await fileMetadata('', { method: 'POST', body });
  return uploaded.id;
}

// The server owns the stored bytes. An edit only changes the list of links,
// including for shared files in authorized classroom forks.
export async function selectedAttachmentIds(existingFiles, selectedFile) {
  if (!Array.isArray(existingFiles)) throw new Error('Wait for the existing files to load.');
  const included = existingFiles.filter((file) => file.using);
  const ids = included.map((file) => String(file.id));
  if (!selectedFile) return ids;
  if (ids.length >= 12) throw new Error('A challenge can have at most 12 files.');
  if (included.some((file) => file.name.toLowerCase() === selectedFile.name.toLowerCase())) {
    throw new Error('Uncheck the old file before attaching another with the same name.');
  }
  const size = included.reduce((sum, file) => sum + (file.size || 0), selectedFile.size);
  if (size > 24 * 1024 * 1024) throw new Error('The combined files must be 24 MiB or smaller.');
  return [...ids, await uploadFile(selectedFile)];
}
