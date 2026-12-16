import { Fragment } from 'react';
import { Dialog, Transition } from '@headlessui/react';
import { MarkdownViewer } from '@/components/MarkdownViewer';
import { formatUtcDateTime } from '@/utils/formatters';

export function LessonAiSlideOver({
  open,
  onClose,
  chatMessages,
  userProfilePic,
  isTyping,
  messagesEndRef,
  userInput,
  setUserInput,
  onSendMessage,
}) {
  return (
    <Transition.Root show={open} as={Fragment}>
      <Dialog as="div" className="relative z-50" onClose={onClose}>
        <Transition.Child
          as={Fragment}
          enter="transform transition ease-in-out duration-500"
          enterFrom="translate-x-full"
          enterTo="translate-x-0"
          leave="transform transition ease-in-out duration-500"
          leaveFrom="translate-x-0"
          leaveTo="translate-x-full"
        >
          <div className="fixed inset-0 overflow-hidden">
            <div className="absolute inset-0 overflow-hidden">
              <div className="pointer-events-none fixed inset-y-0 right-0 flex max-w-full pl-10">
                <Dialog.Panel className="pointer-events-auto w-screen max-w-2xl">
                  <div className="flex h-full flex-col bg-gradient-to-br from-neutral-800 via-neutral-900 to-black shadow-xl">
                    <div className="border-b border-neutral-700/30 bg-neutral-800/50 px-4 py-3 backdrop-blur-sm sm:px-6">
                      <div className="flex items-center justify-between">
                        <Dialog.Title className="flex items-center space-x-3">
                          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-orange-500/10">
                            <i className="fas fa-robot text-orange-400" aria-hidden="true" />
                          </div>
                          <div>
                            <h3 className="text-lg font-medium text-white">
                              AI Assistant{' '}
                              <span className="bg-neutral-800 px-2 text-xs text-neutral-400">
                                meta/llama-3.1-8b-instruct
                              </span>
                            </h3>
                          </div>
                        </Dialog.Title>
                        <button
                          type="button"
                          className="rounded-md p-2 text-neutral-400 transition-colors hover:bg-neutral-800 hover:text-white"
                          onClick={() => onClose(false)}
                        >
                          <span className="sr-only">Close panel</span>
                          <i className="fas fa-times" aria-hidden="true" />
                        </button>
                      </div>
                    </div>

                    <div className="flex-1 space-y-4 overflow-y-auto p-4">
                      {chatMessages.map((message) => (
                        <div
                          key={message.id}
                          className={`flex ${
                            message.sender === 'user' ? 'justify-end' : 'justify-start'
                          }`}
                        >
                          <div
                            className={`flex max-w-[80%] ${
                              message.sender === 'user' ? 'flex-row-reverse' : 'flex-row'
                            }`}
                          >
                            {message.sender === 'user' ? (
                              <div className="ml-2 h-8 w-8 overflow-hidden rounded-full">
                                {userProfilePic ? (
                                  <img
                                    src={userProfilePic}
                                    alt="User avatar"
                                    className="h-full w-full object-cover"
                                  />
                                ) : (
                                  <div className="flex h-full w-full items-center justify-center bg-blue-500/10">
                                    <i className="fas fa-user text-blue-400" aria-hidden="true" />
                                  </div>
                                )}
                              </div>
                            ) : (
                              <div className="mr-2 flex h-8 w-8 items-center justify-center rounded-full bg-orange-500/10 px-2">
                                <i className="fas fa-robot text-orange-400" aria-hidden="true" />
                              </div>
                            )}
                            <div
                              className={`rounded-2xl px-4 py-2 ${
                                message.sender === 'user'
                                  ? 'bg-blue-500 text-white'
                                  : message.error
                                    ? 'border border-red-500/20 bg-red-500/10 text-red-400'
                                    : 'bg-neutral-800 text-white'
                              }`}
                            >
                              {message.sender === 'user' ? (
                                <p className="text-sm">{message.text}</p>
                              ) : (
                                <div className="prose prose-sm prose-invert max-w-none text-sm">
                                  <MarkdownViewer content={message.text} />
                                </div>
                              )}
                              <span className="mt-1 block text-xs opacity-50">
                                {formatUtcDateTime(message.timestamp)}
                              </span>
                            </div>
                          </div>
                        </div>
                      ))}
                      {isTyping && (
                        <div className="flex justify-start">
                          <div className="flex max-w-[80%] flex-row">
                            <div className="mr-2 flex h-8 w-8 items-center justify-center rounded-full bg-orange-500/10">
                              <i className="fas fa-robot text-orange-400" aria-hidden="true" />
                            </div>
                            <div className="rounded-2xl bg-neutral-800 px-4 py-2">
                              <div className="flex space-x-2">
                                <div className="h-2 w-2 animate-bounce rounded-full bg-neutral-600" />
                                <div
                                  className="h-2 w-2 animate-bounce rounded-full bg-neutral-600"
                                  style={{ animationDelay: '0.2s' }}
                                />
                                <div
                                  className="h-2 w-2 animate-bounce rounded-full bg-neutral-600"
                                  style={{ animationDelay: '0.4s' }}
                                />
                              </div>
                            </div>
                          </div>
                        </div>
                      )}
                      <div ref={messagesEndRef} />
                    </div>

                    <div className="border-t border-neutral-800 bg-neutral-900/50 p-6 backdrop-blur-sm">
                      <form onSubmit={onSendMessage} className="flex space-x-3">
                        <div className="relative flex-1">
                          <label htmlFor="lesson-ai-chat-input" className="sr-only">
                            Ask me anything about the lesson
                          </label>
                          <input
                            id="lesson-ai-chat-input"
                            type="text"
                            value={userInput}
                            onChange={(e) => setUserInput(e.target.value)}
                            className="w-full rounded-2xl border border-neutral-700/50 bg-neutral-800/80 px-6 py-4 text-white placeholder-neutral-400 transition-colors duration-200 hover:border-neutral-600/50 focus:border-blue-500/50 focus:outline-none focus:ring-2 focus:ring-blue-500/30"
                            placeholder="Ask me anything about the lesson..."
                          />
                          {isTyping && (
                            <div className="absolute right-4 top-1/2 -translate-y-1/2 text-neutral-400">
                              <i className="fas fa-circle-notch fa-spin" aria-hidden="true" />
                            </div>
                          )}
                        </div>
                        <button
                          type="submit"
                          disabled={!userInput.trim() || isTyping}
                          className={`flex items-center justify-center rounded-2xl px-6 py-4 font-medium transition-colors duration-200 ${
                            !userInput.trim() || isTyping
                              ? 'cursor-not-allowed bg-neutral-800 text-neutral-500'
                              : 'bg-blue-500 text-white hover:bg-blue-600 hover:shadow-lg hover:shadow-blue-500/20 active:scale-95 active:transform'
                          }`}
                        >
                          {isTyping ? (
                            <span className="flex items-center space-x-2">
                              <i className="fas fa-circle-notch fa-spin" aria-hidden="true" />
                              <span>Processing...</span>
                            </span>
                          ) : (
                            <span className="flex items-center space-x-2">
                              <span>Send</span>
                              <i className="fas fa-paper-plane" aria-hidden="true" />
                            </span>
                          )}
                        </button>
                      </form>
                    </div>
                  </div>
                </Dialog.Panel>
              </div>
            </div>
          </div>
        </Transition.Child>
      </Dialog>
    </Transition.Root>
  );
}
