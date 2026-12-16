import { useCallback, useRef, useState } from 'react';
import request from '../../../utils/request';

export function useStudioApiActions({
  initialLesson,
  pages,
  username,
  onLessonCreated,
  onPublished,
}) {
  const [isSaving, setIsSaving] = useState(false);
  const [isPublishing, setIsPublishing] = useState(false);
  const [error, setError] = useState(null);
  const [toast, setToast] = useState(null);
  const savingRef = useRef(false);
  const publishingRef = useRef(false);

  const dismissToast = useCallback(() => setToast(null), []);
  const clearError = useCallback(() => setError(null), []);

  const handleSaveLesson = async () => {
    if (savingRef.current || isSaving) return;
    savingRef.current = true;
    setIsSaving(true);
    setError(null);
    try {
      const lessonData = {
        title: initialLesson?.title || pages[0]?.title || 'Untitled Lesson',
        description: initialLesson?.description || '',
        content: JSON.stringify(
          pages.map((page) => ({
            id: page.id,
            title: page.title,
            components: page.components || [],
          }))
        ),
        pages: pages.map((page, index) => ({
          title: page.title,
          content: JSON.stringify(page.components || []),
          order: index,
        })),
      };

      const endpoint = initialLesson?.id
        ? `${process.env.NEXT_PUBLIC_API_URL}/lessons/${initialLesson.id}`
        : `${process.env.NEXT_PUBLIC_API_URL}/lessons`;
      const method = initialLesson?.id ? 'PUT' : 'POST';
      const response = await request(endpoint, method, lessonData);

      if (!response || response.error) {
        throw new Error(response?.error || 'Failed to save lesson');
      }

      setToast({ message: 'Lesson saved successfully!', type: 'success' });
      if (!initialLesson?.id && response.id) {
        onLessonCreated?.(response);
      }
    } catch (err) {
      console.error('Failed to save lesson:', err);
      setError(err.message || 'Failed to save lesson. Please try again.');
    } finally {
      savingRef.current = false;
      setIsSaving(false);
    }
  };

  const handlePublishRequest = async () => {
    if (publishingRef.current || isPublishing) return;
    const lessonId = initialLesson?.id;
    if (!lessonId) {
      setToast({
        message: 'Please save the lesson first before publishing',
        type: 'error',
      });
      return;
    }

    publishingRef.current = true;
    setIsPublishing(true);
    try {
      const lessonLink = `https://ctfguide.com/learn/${lessonId}`;
      const response = await request(
        `${process.env.NEXT_PUBLIC_API_URL}/lesson-publish-request`,
        'POST',
        {
          lessonId,
          title: initialLesson?.title || pages[0]?.title || 'Untitled Lesson',
          authorName: username || 'Anonymous',
          lessonLink,
        }
      );

      if (!response || response.error) {
        throw new Error(response?.error || 'Failed to send publish request');
      }

      onPublished?.();
      setToast({ message: 'Publish request sent successfully!', type: 'success' });
    } catch (err) {
      console.error('Error sending publish request:', err);
      setToast({ message: 'Failed to send publish request', type: 'error' });
    } finally {
      publishingRef.current = false;
      setIsPublishing(false);
    }
  };

  return {
    isSaving,
    isPublishing,
    error,
    toast,
    dismissToast,
    clearError,
    handleSaveLesson,
    handlePublishRequest,
  };
}
