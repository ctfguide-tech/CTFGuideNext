import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/router';
import request from '@/utils/request';

const INITIAL_CHAT_MESSAGE = {
  id: 'welcome',
  sender: 'ai',
  text: "Hi! I'm your AI learning assistant. I can help explain concepts, answer questions about the lesson, or provide additional examples. How can I help you today?",
  timestamp: new Date().toISOString(),
};

export function useLessonSession({ lessonData, username, pages, currentPage, currentPageIndex, setCurrentPageIndex }) {
  const router = useRouter();
  const [chatMessages, setChatMessages] = useState([INITIAL_CHAT_MESSAGE]);
  const [userInput, setUserInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [userProfilePic, setUserProfilePic] = useState('');

  const messagesEndRef = useRef(null);
  const nextMessageIdRef = useRef(1);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages]);

  useEffect(() => {
    if (!username) return undefined;

    let cancelled = false;
    const controller = new AbortController();

    async function fetchUserPfp() {
      try {
        const endPoint = `${process.env.NEXT_PUBLIC_API_URL}/users/${username}/pfp`;
        const result = await request(endPoint, 'GET', null, { signal: controller.signal });
        if (cancelled) return;
        setUserProfilePic(
          result || `https://robohash.org/${username}.png?set=set1&size=150x150`
        );
      } catch {
        if (!cancelled) {
          console.log('Failed to get profile picture');
        }
      }
    }

    fetchUserPfp();
    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [username]);

  const handlePageChange = async (newIndex) => {
    setCurrentPageIndex(newIndex);
    router.push(
      {
        pathname: router.pathname,
        query: {
          ...router.query,
          page: newIndex + 1,
        },
      },
      undefined,
      { shallow: true }
    );

    if (!lessonData?.id) return;
    try {
      await request(`${process.env.NEXT_PUBLIC_API_URL}/lessons/${lessonData.id}/progress`, 'POST', {
        currentPage: newIndex,
        totalPages: pages.length,
      });
    } catch (error) {
      console.error('Failed to save progress:', error);
    }
  };

  const handleSendMessage = async (e) => {
    e?.preventDefault();
    const trimmedInput = userInput.trim();
    if (!trimmedInput) return;

    const userMsgId = `user-${nextMessageIdRef.current++}`;
    const userMessage = {
      id: userMsgId,
      sender: 'user',
      text: trimmedInput,
      timestamp: new Date().toISOString(),
    };

    setChatMessages((prev) => [...prev, userMessage]);
    setUserInput('');
    setIsTyping(true);

    try {
      const currentPageContext = currentPage
        ? {
            title: currentPage.title,
            components: currentPage.components.map((comp) => ({
              type: comp.type,
              content: comp.content,
              config:
                comp.type === 'multiple-choice'
                  ? { options: comp.config?.options }
                  : comp.config,
            })),
          }
        : null;

      const prompt = `You are a helpful AI assistant for CTFGuide, a cybersecurity learning platform. 
            You help users learn about cybersecurity concepts and challenges.
            
            Current lesson context:
            ${JSON.stringify(currentPageContext, null, 2)}
            
            Current conversation:
            ${chatMessages.map((msg) => `${msg.sender}: ${msg.text}`).join('\n')}
            
            User: ${trimmedInput}
            Assistant:`;

      const data = await request(`${process.env.NEXT_PUBLIC_API_URL}/ai-chat`, 'POST', { prompt });
      if (!data || data.error) {
        throw new Error(data?.error || 'No response from server');
      }

      const aiResponse =
        data.response?.response ||
        "I apologize, but I couldn't process your request properly.";

      const aiMsgId = `ai-${nextMessageIdRef.current++}`;
      setChatMessages((prev) => [
        ...prev,
        {
          id: aiMsgId,
          sender: 'ai',
          text: aiResponse,
          timestamp: new Date().toISOString(),
        },
      ]);
    } catch (error) {
      console.error('Error calling AI service:', error);
      const errMsgId = `ai-${nextMessageIdRef.current++}`;
      setChatMessages((prev) => [
        ...prev,
        {
          id: errMsgId,
          sender: 'ai',
          text: 'I apologize, but I encountered an error while processing your request. Please try again.',
          timestamp: new Date().toISOString(),
          error: true,
        },
      ]);
    } finally {
      setIsTyping(false);
    }
  };

  return {
    chatMessages,
    userInput,
    setUserInput,
    isTyping,
    userProfilePic,
    messagesEndRef,
    handlePageChange,
    handleSendMessage,
  };
}
