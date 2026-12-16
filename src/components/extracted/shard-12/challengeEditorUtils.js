import { toast } from 'react-toastify';
import uploadFile from '@/utils/file-api';

export const CHALLENGE_CATEGORIES = [
  { name: 'Forensics', value: 'forensics' },
  { name: 'Cryptography', value: 'cryptography' },
  { name: 'Web', value: 'web' },
  { name: 'Steganography', value: 'steganography' },
  { name: 'Reverse Engineering', value: 'reverse engineering' },
  { name: 'Programming', value: 'programming' },
  { name: 'Pwn', value: 'pwn' },
  { name: 'Basic', value: 'basic' },
  { name: 'Other', value: 'other' },
];

const CATEGORY_ICONS = {
  forensics: 'fas fa-binoculars',
  cryptography: 'fas fa-lock',
  web: 'fas fa-globe',
  'reverse engineering': 'fas fa-tools',
  programming: 'fas fa-code',
  pwn: 'fas fa-skull-crossbones',
  steganography: 'fas fa-image',
  basic: 'fas fa-graduation-cap',
  easy: 'fas fa-star',
  medium: 'fas fa-star-half',
  hard: 'fas fa-star',
};

export function getChallengeCategoryIcon(category) {
  return CATEGORY_ICONS[(category || '').toLowerCase()] || 'fas fa-question';
}

export function validateChallengePenalties(penalty) {
  let sum = 0;
  for (const rawPenalty of penalty) {
    if (rawPenalty === '' || rawPenalty === null || rawPenalty === undefined) {
      toast.error('Enter in all penalty fields');
      return false;
    }
    const p = Number(rawPenalty);
    if (Number.isNaN(p)) {
      toast.error('Enter in all penalty fields');
      return false;
    }
    sum += p;
    if (p < 0 || p > 100) {
      toast.error('Please enter positive values from 0 - 100');
      return false;
    }
  }
  if (sum > 100) {
    toast.error('The sum of all penalties must be between 0 - 100');
    return false;
  }
  return true;
}

export async function uploadOptionalChallengeFile(selectedFile) {
  if (!selectedFile) return '';
  toast.info('Uploading file…');
  try {
    return await uploadFile(selectedFile);
  } catch (error) {
    toast.error(error.message || 'The file could not be uploaded.');
    return null;
  }
}
