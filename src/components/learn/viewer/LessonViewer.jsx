'use client';
import React, { useContext, useMemo, useState } from 'react';
import { AnimatePresence, m } from 'framer-motion';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { safeJsonParse } from '@/utils/formatters';
import { StandardNav } from '@/components/StandardNav';
import { Context } from '@/context';
import { LessonComponentRenderer } from '@/components/extracted/shard-11/LessonContentBlocks';
import { CompletionScreen } from '@/components/extracted/shard-11/LessonCompletionScreen';
import { LoadLessonModal } from '@/components/extracted/shard-11/LessonLoadModal';
import { LessonTerminalPane } from '@/components/extracted/shard-11/LessonTerminalPane';
import { LessonAiSlideOver } from '@/components/extracted/shard-11/LessonAiSlideOver';
import { LessonNavBar } from '@/components/extracted/shard-11/LessonNavBar';
import { useLessonSession } from '@/components/extracted/shard-11/useLessonSession';

const LessonViewer = ({ lessonData }) => {
  const { username } = useContext(Context);
  const [currentPageIndex, setCurrentPageIndex] = useState(lessonData?.initialPage || 0);
  const [overridePages, setOverridePages] = useState(null);
  const [showLoadModal, setShowLoadModal] = useState(false);
  const [jsonInput, setJsonInput] = useState('');
  const [loadError, setLoadError] = useState('');
  const [isChallengeFullscreen, setIsChallengeFullscreen] = useState(false);
  const [showCompletion, setShowCompletion] = useState(false);
  const [isTerminalVisible, setIsTerminalVisible] = useState(false);
  const [isAISlideOverVisible, setIsAISlideOverVisible] = useState(false);

  const pages = useMemo(
    () => overridePages ?? (Array.isArray(lessonData?.content) ? lessonData.content : []),
    [overridePages, lessonData?.content]
  );

  const currentPage = pages[currentPageIndex] || null;

  const keyedComponents = useMemo(() => {
    const counts = new Map();
    return (currentPage?.components || []).map((component) => {
      if (component?.id) {
        return { key: component.id, component };
      }
      const typeKey = component?.type || 'unknown';
      const seen = (counts.get(typeKey) || 0) + 1;
      counts.set(typeKey, seen);
      return { key: `${currentPageIndex}-${typeKey}-${seen}`, component };
    });
  }, [currentPage, currentPageIndex]);

  const {
    minutesRemaining,
    isTerminalBooted,
    terminalUrl,
    userName,
    password,
    foundTerminal,
    fetchingTerminal,
    chatMessages,
    userInput,
    setUserInput,
    isTyping,
    userProfilePic,
    messagesEndRef,
    handleBootTerminal,
    handlePageChange,
    handleSendMessage,
  } = useLessonSession({
    lessonData,
    username,
    pages,
    currentPage,
    currentPageIndex,
    setCurrentPageIndex,
  });

  const handleLoadLesson = () => {
    const parsedJson = safeJsonParse(jsonInput);
    if (!parsedJson || !Array.isArray(parsedJson.pages)) {
      setLoadError('Invalid lesson format: missing pages array');
      return;
    }

    setOverridePages(parsedJson.pages);
    setCurrentPageIndex(0);
    setShowLoadModal(false);
    setJsonInput('');
    setLoadError('');
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    toast.success('Copied to clipboard!');
  };

  if (!pages || pages.length === 0) {
    return <div>No content available</div>;
  }

  return (
    <div className="min-h-screen bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-neutral-900 via-neutral-900 to-neutral-950 text-white">
      <StandardNav />

      <LessonNavBar
        title={lessonData?.title}
        currentPageIndex={currentPageIndex}
        totalPages={pages.length}
        isAISlideOverVisible={isAISlideOverVisible}
        onToggleAI={() => setIsAISlideOverVisible((prev) => !prev)}
        isTerminalVisible={isTerminalVisible}
        onToggleTerminal={() => setIsTerminalVisible((prev) => !prev)}
        onOpenLoadModal={() => setShowLoadModal(true)}
        onPrevPage={() => handlePageChange(Math.max(0, currentPageIndex - 1))}
        onNextOrComplete={() => {
          if (currentPageIndex === pages.length - 1) {
            setShowCompletion(true);
          } else {
            handlePageChange(currentPageIndex + 1);
          }
        }}
        showCompletion={showCompletion}
      />

      <LoadLessonModal
        showModal={showLoadModal}
        onClose={() => setShowLoadModal(false)}
        jsonInput={jsonInput}
        setJsonInput={setJsonInput}
        loadError={loadError}
        onLoadLesson={handleLoadLesson}
      />

      {showCompletion && (
        <CompletionScreen
          onRestart={() => {
            setShowCompletion(false);
            setCurrentPageIndex(0);
          }}
        />
      )}

      <div className="h-[calc(100vh-4rem)]">
        <div className="flex h-full">
          <div
            className={`flex flex-col ${
              isTerminalVisible ? 'w-1/2' : 'w-full'
            } overflow-y-auto p-10`}
          >
            <h2 className="mb-4 text-2xl font-bold">{currentPage?.title}</h2>
            <AnimatePresence mode="wait">
              <m.div
                key={currentPageIndex}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.2 }}
              >
                {keyedComponents.map((item) => (
                  <m.div
                    key={item.key}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                  >
                    <LessonComponentRenderer component={item.component} />
                  </m.div>
                ))}
              </m.div>
            </AnimatePresence>
          </div>

          <LessonTerminalPane
            isTerminalVisible={isTerminalVisible}
            isChallengeFullscreen={isChallengeFullscreen}
            onToggleFullscreen={() => setIsChallengeFullscreen((prev) => !prev)}
            fetchingTerminal={fetchingTerminal}
            isTerminalBooted={isTerminalBooted}
            foundTerminal={foundTerminal}
            userName={userName}
            password={password}
            minutesRemaining={minutesRemaining}
            terminalUrl={terminalUrl}
            onCopy={copyToClipboard}
            onBootTerminal={handleBootTerminal}
          />
        </div>
      </div>

      <LessonAiSlideOver
        open={isAISlideOverVisible}
        onClose={setIsAISlideOverVisible}
        chatMessages={chatMessages}
        userProfilePic={userProfilePic}
        isTyping={isTyping}
        messagesEndRef={messagesEndRef}
        userInput={userInput}
        setUserInput={setUserInput}
        onSendMessage={handleSendMessage}
      />

      <ToastContainer
        position="bottom-right"
        autoClose={3000}
        hideProgressBar={true}
        closeOnClick={true}
        pauseOnHover={true}
        draggable={true}
        theme="dark"
      />
    </div>
  );
};

export default LessonViewer;