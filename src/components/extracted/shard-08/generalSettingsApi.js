import getCroppedImg from '@/components/cropImage';
import { getCookie, hydrateAuthSession } from '@/utils/request';

export const DEFAULT_BANNER_URL =
  'https://images.unsplash.com/photo-1633259584604-afdc243122ea?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=1770&q=80';

export async function uploadCroppedAsset({
  sourceUrl,
  cropPixels,
  rotationDeg,
  fieldName,
  fileName,
  endpoint,
}) {
  const croppedBlobUrl = await getCroppedImg(sourceUrl, cropPixels, rotationDeg);
  if (!croppedBlobUrl) return false;

  try {
    const response = await fetch(croppedBlobUrl);
    if (!response.ok) {
      throw new Error(`Failed to read cropped asset (${response.status})`);
    }
    const blob = await response.blob();
    const file = new File([blob], fileName, { type: 'image/png' });

    const formData = new FormData();
    formData.append(fieldName, file);

    const token = (await hydrateAuthSession()) || getCookie();
    const uploadResponse = await fetch(endpoint, {
      method: 'POST',
      credentials: 'include',
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      body: formData,
    });
    if (!uploadResponse.ok) {
      throw new Error(`Failed to upload asset (${uploadResponse.status})`);
    }

    const result = await uploadResponse.json();
    return Boolean(result?.success);
  } finally {
    URL.revokeObjectURL(croppedBlobUrl);
  }
}
