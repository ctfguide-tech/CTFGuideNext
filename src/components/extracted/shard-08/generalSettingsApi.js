import getCroppedImg from '@/components/cropImage';
import request, { fetchJson } from '@/utils/request';

export async function uploadCroppedAsset({ source, pixels, username, banner, currentImage }) {
  const cropped = await getCroppedImg(source, pixels);
  if (!cropped) return null;

  try {
    const image = await fetch(cropped);
    if (!image.ok) return null;

    const body = new FormData();
    body.append(banner ? 'banner' : 'profilePic', await image.blob(), banner ? 'banner.jpg' : 'avatar.jpg');

    const api = process.env.NEXT_PUBLIC_API_URL;
    const endpoint = banner ? 'updateBanner' : 'updatePfp';
    const result = await fetchJson(`${api}/users/${encodeURIComponent(username)}/${endpoint}`, {
      method: 'POST',
      includeAuth: true,
      body,
    });
    if (!result.ok || !result.data?.success) return null;
    if (result.data.imageUrl) return result.data.imageUrl;

    // Some avatar uploads respond without a URL. Verify the account before reporting success.
    const account = await request(`${api}/account`, 'GET');
    const url = banner ? account?.bannerImage : account?.profileImage;
    return url !== currentImage ? url : null;
  } finally {
    URL.revokeObjectURL(cropped);
  }
}
