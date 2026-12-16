import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/router';
import { toast } from 'react-toastify';
import request from '@/utils/request';
import { extractSafeYoutubeId } from '@/utils/formatters';

export function useWriteupEditor() {
  const router = useRouter();
  const textareaRef = useRef(null);
  const saveTimerRef = useRef(null);
  const [contentPreview, setContentPreview] = useState('');
  const [title, setTitle] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [editorFailure, setEditorFailure] = useState(false);
  const [publishView, setPublishView] = useState(false);
  const [isPublishSaved, setPublishSaved] = useState(false);
  const [isPublished, setIsPublished] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showVideoModal, setShowVideoModal] = useState(false);
  const [videoLink, setVideoLink] = useState('');
  const [videoDraft, setVideoDraft] = useState('');
  const [hasVideo, setHasVideo] = useState(false);

  useEffect(() => {
    return () => {
      if (saveTimerRef.current) {
        clearTimeout(saveTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!router.isReady) return;

    let cancelled = false;
    const controller = new AbortController();
    const cid = router.query.cid;
    const isPublishDone = router.query.publish === 'done';

    const loadWriteup = async () => {
      try {
        await request(`${process.env.NEXT_PUBLIC_API_URL}/account`, 'GET', null, {
          signal: controller.signal,
        });
        if (cancelled) return;

        if (isPublishDone) {
          setPublishSaved(true);
        }

        if (!cid) {
          setIsLoading(false);
          return;
        }

        const data = await request(
          `${process.env.NEXT_PUBLIC_API_URL}/writeups/fetch/${cid}`,
          'GET',
          null,
          { signal: controller.signal }
        );
        if (cancelled) return;

        if (data) {
          setTitle(data.title || '');
          setContentPreview(data.content || '');
          setIsPublished(Boolean(data.draft));
          setHasVideo(Boolean(data.hasVideo));
          setVideoLink(data.videoUrl || '');
        }
        setIsLoading(false);
      } catch (err) {
        if (cancelled) return;
        if (err?.name !== 'AbortError') {
          console.log(err);
        }
        setIsLoading(false);
      }
    };

    loadWriteup();
    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [router.isReady, router.query.cid, router.query.publish]);

  const insertText = (text) => {
    const textarea = textareaRef.current;
    if (!textarea) return;
    const startPos = textarea.selectionStart;
    const endPos = textarea.selectionEnd;
    const newValue =
      textarea.value.substring(0, startPos) +
      text +
      textarea.value.substring(endPos, textarea.value.length);
    setContentPreview(newValue);
    textarea.focus();
    textarea.selectionEnd = startPos + text.length;
  };

  const magicSnippet = () => {
    const id = Math.random().toString(36).substring(7);
    insertText(`[Click to run: ${id}](https://ctfguide.com/magic/)`);
  };

  const handleSave = async () => {
    const cid = router.query.cid;
    if (!cid) return;

    setIsSaving(true);
    try {
      await request(`${process.env.NEXT_PUBLIC_API_URL}/writeups/${cid}`, 'PUT', {
        title,
        content: contentPreview,
        hasVideo: Boolean(videoLink),
        videoUrl: videoLink,
      });
      if (saveTimerRef.current) {
        clearTimeout(saveTimerRef.current);
      }
      saveTimerRef.current = setTimeout(() => {
        setIsSaving(false);
      }, 2000);
    } catch (err) {
      console.log(err);
      setIsSaving(false);
    }
  };

  const handlePublish = async () => {
    const cid = router.query.cid;
    if (cid) {
      await handleSave();
    }

    try {
      const data = await request(
        `${process.env.NEXT_PUBLIC_API_URL}/writeups/${cid}/publish`,
        'PUT'
      );
      if (data?.message === 'Writeup published successfully') {
        setPublishSaved(true);
        setIsPublished(false);
        setPublishView(false);
        router.replace(
          { pathname: router.pathname, query: { ...router.query, publish: 'done' } },
          undefined,
          { shallow: true }
        );
      } else {
        setEditorFailure(true);
      }
    } catch (err) {
      console.log(err);
    }
  };

  const handleConfirmDelete = async () => {
    setShowDeleteModal(false);
    const cid = router.query.cid;
    if (!cid) return;

    try {
      const data = await request(
        `${process.env.NEXT_PUBLIC_API_URL}/writeups/${cid}`,
        'DELETE',
        null
      );
      if (data?.message) {
        router.push('/create?wdeleted=true');
      }
    } catch (err) {
      console.log(err);
    }
  };

  const handleVideoInsert = () => {
    const safeId = extractSafeYoutubeId(videoDraft);
    if (!safeId) {
      toast.error('Please enter a valid YouTube video URL or ID');
      return;
    }

    toast.success('Video link mounted successfully');
    setShowVideoModal(false);
    setVideoLink(`https://www.youtube.com/watch?v=${safeId}`);
    setHasVideo(true);
  };

  const openVideoModal = () => {
    setVideoDraft(videoLink || '');
    setShowVideoModal(true);
  };

  const removeVideo = () => {
    setHasVideo(false);
    setVideoLink('');
  };

  return {
    textareaRef,
    contentPreview,
    setContentPreview,
    title,
    setTitle,
    isLoading,
    isSaving,
    editorFailure,
    publishView,
    setPublishView,
    isPublishSaved,
    isPublished,
    showDeleteModal,
    setShowDeleteModal,
    showVideoModal,
    setShowVideoModal,
    videoLink,
    videoDraft,
    setVideoDraft,
    hasVideo,
    safeYoutubeId: hasVideo ? extractSafeYoutubeId(videoLink) : '',
    insertText,
    magicSnippet,
    handleSave,
    handlePublish,
    handleConfirmDelete,
    handleVideoInsert,
    openVideoModal,
    removeVideo,
  };
}
