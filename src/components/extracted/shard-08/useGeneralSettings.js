import { useEffect, useRef, useState } from 'react';
import { toast } from 'react-toastify';
import request from '@/utils/request';
import {
  DEFAULT_BANNER_URL,
  uploadCroppedAsset,
} from '@/components/extracted/shard-08/generalSettingsApi';

export function useGeneralSettings() {
  const [username, setUsername] = useState('');
  const [githubHandle, setGithubHandle] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [tempBio, setTempBio] = useState('');
  const [location, setLocation] = useState('');

  const [isPopupOpen, setIsPopupOpen] = useState(false);
  const [imageUrl, setImageUrl] = useState(null);
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [pfp, setPfp] = useState('');
  const [zoom, setZoom] = useState(1);

  const [isBannerPopupOpen, setIsBannerPopupOpen] = useState(false);
  const [bannerCrop, setBannerCrop] = useState({ x: 0, y: 0 });
  const [banner, setBanner] = useState(DEFAULT_BANNER_URL);
  const [bannerZoom, setBannerZoom] = useState(1);

  const [isSaving, setIsSaving] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [userData, setUserData] = useState(null);
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  const [showBioPreview, setShowBioPreview] = useState(false);
  const [pfpFile, setPfpFile] = useState(null);
  const [bannerFile, setBannerFile] = useState(null);

  const rotationRef = useRef(0);
  const croppedAreaPixelsRef = useRef(null);
  const bannerRotationRef = useRef(0);
  const bannerCroppedPixelsRef = useRef(null);

  useEffect(() => {
    if (!pfpFile) return undefined;
    const objectUrl = URL.createObjectURL(pfpFile);
    setImageUrl(objectUrl);
    return () => {
      URL.revokeObjectURL(objectUrl);
    };
  }, [pfpFile]);

  useEffect(() => {
    if (!bannerFile) return undefined;
    const objectUrl = URL.createObjectURL(bannerFile);
    setBanner(objectUrl);
    return () => {
      URL.revokeObjectURL(objectUrl);
    };
  }, [bannerFile]);

  useEffect(() => {
    let cancelled = false;

    const fetchUserData = async () => {
      try {
        const fetchedUser = await request(
          `${process.env.NEXT_PUBLIC_API_URL}/account`,
          'GET',
          null
        );
        if (cancelled || !fetchedUser) return;

        setUserData(fetchedUser);
        setUsername(fetchedUser.username || '');
        setGithubHandle(fetchedUser.githubUrl || '');
        setFirstName(fetchedUser.firstName || '');
        setLastName(fetchedUser.lastName || '');
        setTempBio(fetchedUser.bio || '');
        setLocation(fetchedUser.location || '');
        setBanner(fetchedUser.bannerImage || DEFAULT_BANNER_URL);

        const pfpEndpoint = `${process.env.NEXT_PUBLIC_API_URL}/users/${fetchedUser.username}/pfp`;
        const pfpResult = await request(pfpEndpoint, 'GET', null);
        if (cancelled) return;

        const resolvedPfp =
          pfpResult ||
          `https://robohash.org/${fetchedUser.username}.png?set=set1&size=150x150`;
        setPfp(resolvedPfp);
        setImageUrl(resolvedPfp);
      } catch (err) {
        console.error('Failed to fetch user data', err);
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    };

    fetchUserData();
    return () => {
      cancelled = true;
    };
  }, []);

  const handlePopupOpen = () => {
    setCrop({ x: 0, y: 0 });
    rotationRef.current = 0;
    setZoom(1);
    setIsPopupOpen(true);
  };

  const handleBannerPopupOpen = () => {
    setBannerCrop({ x: 0, y: 0 });
    bannerRotationRef.current = 0;
    setBannerZoom(1);
    setIsBannerPopupOpen(true);
  };

  const handleImageChange = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setPfpFile(file);
  };

  const handleBannerChange = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setBannerFile(file);
    handleBannerPopupOpen();
  };

  const handleSaveChanges = async () => {
    setIsSaving(true);
    try {
      const ok = await uploadCroppedAsset({
        sourceUrl: imageUrl,
        cropPixels: croppedAreaPixelsRef.current,
        rotationDeg: rotationRef.current,
        fieldName: 'profilePic',
        fileName: 'profile_picture.png',
        endpoint: `${process.env.NEXT_PUBLIC_API_URL}/users/${username}/updatePfp`,
      });
      if (ok) {
        window.location.reload();
      }
    } catch (err) {
      console.error('An error occurred while uploading profile picture', err);
    } finally {
      setIsSaving(false);
      setIsPopupOpen(false);
    }
  };

  const handleBannerSaveChanges = async () => {
    setIsSaving(true);
    try {
      const ok = await uploadCroppedAsset({
        sourceUrl: banner,
        cropPixels: bannerCroppedPixelsRef.current,
        rotationDeg: bannerRotationRef.current,
        fieldName: 'banner',
        fileName: 'banner.png',
        endpoint: `${process.env.NEXT_PUBLIC_API_URL}/users/${username}/updateBanner`,
      });
      if (ok) {
        window.location.reload();
      }
    } catch (err) {
      console.error('An error occurred while uploading banner', err);
    } finally {
      setIsSaving(false);
      setIsBannerPopupOpen(false);
    }
  };

  const saveGeneral = async () => {
    setIsSaving(true);
    try {
      await request(`${process.env.NEXT_PUBLIC_API_URL}/account`, 'PUT', {
        bio: tempBio || '',
        githubUrl: githubHandle || '',
        firstName: firstName || '',
        lastName: lastName || '',
        location: location || '',
      });
      toast.success('Changes saved successfully!');
    } catch (err) {
      console.error('Failed to save general information', err);
      toast.error('Failed to save changes.');
    } finally {
      setIsSaving(false);
    }
  };

  return {
    username,
    githubHandle,
    setGithubHandle,
    firstName,
    setFirstName,
    lastName,
    setLastName,
    tempBio,
    setTempBio,
    location,
    setLocation,
    isPopupOpen,
    setIsPopupOpen,
    imageUrl,
    crop,
    setCrop,
    pfp,
    zoom,
    setZoom,
    isBannerPopupOpen,
    setIsBannerPopupOpen,
    bannerCrop,
    setBannerCrop,
    banner,
    bannerZoom,
    setBannerZoom,
    isSaving,
    isLoading,
    userData,
    showUpgradeModal,
    setShowUpgradeModal,
    showBioPreview,
    setShowBioPreview,
    onCropComplete: (_, pixels) => {
      croppedAreaPixelsRef.current = pixels;
    },
    onBannerCropComplete: (_, pixels) => {
      bannerCroppedPixelsRef.current = pixels;
    },
    handlePopupOpen,
    handleBannerPopupOpen,
    handleImageChange,
    handleBannerChange,
    handleSaveChanges,
    handleBannerSaveChanges,
    saveGeneral,
  };
}
