import { useEffect, useState } from 'react';
import request, { fetchJson } from '@/utils/request';

const DEFAULT_PFP = 'https://robohash.org/KshitijIsCool.png?set=set1&size=150x150';

export function useGeneralSettings() {
  const [isPopupOpen, setIsPopupOpen] = useState(false);
  const [selectedImage, setSelectedImage] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [pfp, setPfp] = useState(DEFAULT_PFP);

  const [username, setUsername] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [bio, setBio] = useState('');
  const [githubHandle, setGithubHandle] = useState('');
  const [email, setEmail] = useState('');
  const [location, setLocation] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const controller = new AbortController();

    async function fetchAccount() {
      const data = await request(
        `${process.env.NEXT_PUBLIC_API_URL}/account`,
        'GET',
        null,
        { signal: controller.signal }
      );
      if (cancelled || !data) return;

      setUsername(data.username || '');
      setFirstName(data.firstName || '');
      setLastName(data.lastName || '');
      setBio(data.bio || '');
      setGithubHandle(data.githubUrl || '');
      setEmail(data.email || '');
      setLocation(data.location || '');
      if (data.profileImage) {
        setPfp(data.profileImage);
      } else if (data.username) {
        setPfp(`https://robohash.org/${data.username}.png?set=set1&size=150x150`);
      }
    }

    fetchAccount();

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, []);

  useEffect(() => {
    if (!selectedImage) {
      setPreviewUrl('');
      return undefined;
    }
    const objectUrl = URL.createObjectURL(selectedImage);
    setPreviewUrl(objectUrl);
    return () => {
      URL.revokeObjectURL(objectUrl);
    };
  }, [selectedImage]);

  const handleImageChange = (event) => {
    const file = event.target?.files?.[0];
    if (file) {
      setSelectedImage(file);
    }
  };

  const handleImageDrop = (event) => {
    event.preventDefault();
    const file = event.dataTransfer?.files?.[0];
    if (file) {
      setSelectedImage(file);
    }
  };

  const handleSaveAvatar = async () => {
    if (!selectedImage) {
      setIsPopupOpen(false);
      return;
    }

    try {
      const formData = new FormData();
      formData.append('profilePic', selectedImage);
      const targetUser = username || 'me';
      const endPoint = `${process.env.NEXT_PUBLIC_API_URL}/users/${targetUser}/updatePfp`;
      const result = await fetchJson(endPoint, {
        method: 'POST',
        includeAuth: true,
        body: formData,
      });
      if (result.ok && result.data?.success) {
        if (result.data.imageUrl) {
          setPfp(result.data.imageUrl);
        }
        setSelectedImage(null);
      }
    } catch (err) {
      console.error('An error occurred while uploading avatar', err);
    } finally {
      setIsPopupOpen(false);
    }
  };

  const saveGeneral = async () => {
    setIsSaving(true);
    try {
      await request(`${process.env.NEXT_PUBLIC_API_URL}/account`, 'PUT', {
        bio,
        githubUrl: githubHandle,
        firstName,
        lastName,
        location,
      });
    } finally {
      setIsSaving(false);
    }
  };

  return {
    isPopupOpen,
    setIsPopupOpen,
    previewUrl,
    pfp,
    username,
    firstName,
    setFirstName,
    lastName,
    setLastName,
    bio,
    setBio,
    githubHandle,
    setGithubHandle,
    email,
    location,
    setLocation,
    isSaving,
    handleImageChange,
    handleImageDrop,
    handleSaveAvatar,
    saveGeneral,
  };
}
