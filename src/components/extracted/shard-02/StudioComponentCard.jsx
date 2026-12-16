import { useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import { m } from 'framer-motion';
import { MarkdownViewer } from '@/components/MarkdownViewer';
import {
  LANGUAGE_CONFIG,
  MARKDOWN_TOOLS,
} from './StudioEditorConstants';

const MonacoEditor = dynamic(() => import('@monaco-editor/react'), {
  ssr: false,
});

function ComponentDeleteFooter({ onDelete }) {
  return (
    <div className="px-4 py-3 bg-neutral-800/50 border-t border-neutral-700/30 flex justify-between items-center">
      <div className="text-xs text-neutral-400">Drag to reorder</div>
      <m.button
        type="button"
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={onDelete}
        className="bg-red-500/20 hover:bg-red-500/30 text-red-400 hover:text-red-300 px-4 py-1.5 rounded-lg transition-colors text-sm font-medium flex items-center space-x-2"
      >
        <i className="fas fa-trash-alt" aria-hidden="true" />
        <span>Delete</span>
      </m.button>
    </div>
  );
}

function MarkdownComponentCard({ component, onUpdate, onDelete }) {
  const textareaRef = useRef(null);
  const inputId = `studio-markdown-${component.id}`;

  const handleInsertTool = (markdownText) => {
    const textarea = textareaRef.current;
    if (!textarea) return;
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const currentContent = component.content || '';
    const newContent =
      currentContent.substring(0, start) +
      markdownText +
      currentContent.substring(end);
    onUpdate(component.id, { content: newContent });
  };

  return (
    <m.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="mb-6 overflow-hidden bg-neutral-800/40 rounded-xl border border-neutral-700/30 shadow-2xl backdrop-blur-md"
    >
      <div className="bg-gradient-to-r from-blue-800/80 to-blue-600/50 px-4 py-2 flex items-center justify-between backdrop-blur-sm">
        <div className="flex items-center space-x-2">
          <i className="fas fa-pen text-blue-300" aria-hidden="true" />
          <h3 className="text-base font-medium text-white">Markdown Editor</h3>
        </div>
        <div className="toolbar flex space-x-1">
          {MARKDOWN_TOOLS.map((tool) => (
            <m.button
              key={tool.id}
              type="button"
              aria-label={`Insert ${tool.label}`}
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => handleInsertTool(tool.markdown)}
              className="hover:bg-white/10 p-1.5 rounded transition-colors group"
            >
              <i
                className={`fas fa-${tool.id} group-hover:text-blue-300 transition-colors`}
                aria-hidden="true"
              />
            </m.button>
          ))}
        </div>
      </div>
      <div className="p-4 grid grid-cols-2 gap-6">
        <div className="relative group">
          <div className="absolute inset-0 bg-blue-500/5 rounded-xl transition-opacity opacity-0 group-hover:opacity-100 pointer-events-none" />
          <label htmlFor={inputId} className="sr-only">
            Markdown content
          </label>
          <textarea
            ref={textareaRef}
            id={inputId}
            value={component.content || ''}
            onChange={(e) => onUpdate(component.id, { content: e.target.value })}
            data-id={component.id}
            className="w-full h-48 bg-neutral-900/50 text-white p-4 rounded-xl border border-neutral-700/30 focus:border-blue-500/50 focus:ring-2 focus:ring-blue-500/20 transition-colors resize-none font-mono text-sm"
            placeholder="Write your markdown here..."
          />
        </div>
        <div className="markdown-preview bg-neutral-900/50 p-4 rounded-xl border border-neutral-700/30 h-48 overflow-auto prose prose-invert prose-sm max-w-none">
          <MarkdownViewer content={component.content || ''} />
        </div>
      </div>
      <ComponentDeleteFooter onDelete={() => onDelete(component.id)} />
    </m.div>
  );
}

function MultipleChoiceComponentCard({ component, onUpdate, onDelete }) {
  const options = component.config?.options || [];
  const nextKeyCounterRef = useRef(options.length);
  const [optionKeys, setOptionKeys] = useState(() =>
    options.map((_, idx) => `mc-${component.id}-${idx}`)
  );

  const questionId = `studio-mc-question-${component.id}`;

  const handleAddOption = () => {
    nextKeyCounterRef.current += 1;
    const newKey = `mc-${component.id}-${nextKeyCounterRef.current}`;
    setOptionKeys((prev) => [...prev, newKey]);
    onUpdate(component.id, {
      config: {
        ...component.config,
        options: [...options, ''],
      },
    });
  };

  const handleRemoveOption = (index) => {
    setOptionKeys((prev) => prev.filter((_, i) => i !== index));
    const newOptions = options.filter((_, i) => i !== index);
    let newCorrectAnswer = component.config.correctAnswer;
    if (index === component.config.correctAnswer) {
      newCorrectAnswer = null;
    } else if (
      component.config.correctAnswer !== null &&
      index < component.config.correctAnswer
    ) {
      newCorrectAnswer -= 1;
    }
    onUpdate(component.id, {
      config: {
        ...component.config,
        options: newOptions,
        correctAnswer: newCorrectAnswer,
      },
    });
  };

  const optionItems = options.map((option, idx) => ({
    key: optionKeys[idx] || `mc-${component.id}-opt-${idx}`,
    value: option,
    position: idx,
  }));

  return (
    <m.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="mb-6 overflow-hidden bg-neutral-800/40 rounded-xl border border-neutral-700/30 shadow-2xl backdrop-blur-md"
    >
      <div className="bg-gradient-to-r from-blue-800/80 to-blue-600/50 px-4 py-2 flex items-center justify-between backdrop-blur-sm">
        <div className="flex items-center space-x-2">
          <i className="fas fa-list-ul text-blue-300" aria-hidden="true" />
          <h3 className="text-base font-medium text-white">Multiple Choice</h3>
        </div>
      </div>
      <div className="p-4 space-y-4">
        <div className="relative group">
          <div className="absolute inset-0 bg-blue-500/5 rounded-xl transition-opacity opacity-0 group-hover:opacity-100 pointer-events-none" />
          <label htmlFor={questionId} className="sr-only">
            Question
          </label>
          <input
            id={questionId}
            type="text"
            value={component.content || ''}
            onChange={(e) => onUpdate(component.id, { content: e.target.value })}
            className="w-full bg-neutral-900/50 text-white p-4 rounded-xl border border-neutral-700/30 focus:border-blue-500/50 focus:ring-2 focus:ring-blue-500/20 transition-colors text-sm"
            placeholder="Enter your question..."
          />
        </div>

        <div className="space-y-3">
          {optionItems.map((item) => {
            const isCorrect = component.config.correctAnswer === item.position;
            const optionInputId = `studio-mc-opt-${item.key}`;
            return (
              <m.div
                key={item.key}
                className="flex items-center space-x-3 group"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: item.position * 0.1 }}
              >
                <button
                  type="button"
                  onClick={() =>
                    onUpdate(component.id, {
                      config: { ...component.config, correctAnswer: item.position },
                    })
                  }
                  className="flex items-center space-x-2 bg-neutral-900/50 px-4 py-2 rounded-xl border border-neutral-700/30 cursor-pointer group/toggle hover:bg-neutral-800/50 transition-colors"
                >
                  <div
                    className={`w-9 h-5 flex items-center rounded-full p-1 duration-300 ease-in-out ${
                      isCorrect ? 'bg-green-500/30' : 'bg-neutral-700/30'
                    }`}
                  >
                    <m.div
                      initial={false}
                      animate={{
                        x: isCorrect ? '16px' : '0px',
                        backgroundColor: isCorrect ? 'rgb(34, 197, 94)' : 'rgb(82, 82, 82)',
                      }}
                      transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                      className="w-3.5 h-3.5 rounded-full shadow-md"
                    />
                  </div>
                  <span
                    className={`text-sm font-medium transition-colors duration-200 ${
                      isCorrect ? 'text-green-400' : 'text-neutral-400'
                    }`}
                  >
                    Correct Answer
                  </span>
                  {isCorrect && (
                    <m.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      className="text-green-400 ml-1"
                    >
                      <i className="fas fa-check text-xs" aria-hidden="true" />
                    </m.div>
                  )}
                </button>
                <div className="flex-1 relative group">
                  <div className="absolute inset-0 bg-blue-500/5 rounded-xl transition-opacity opacity-0 group-hover:opacity-100 pointer-events-none" />
                  <label htmlFor={optionInputId} className="sr-only">
                    Option {item.position + 1}
                  </label>
                  <input
                    id={optionInputId}
                    type="text"
                    value={item.value}
                    onChange={(e) => {
                      const newOptions = [...options];
                      newOptions[item.position] = e.target.value;
                      onUpdate(component.id, {
                        config: { ...component.config, options: newOptions },
                      });
                    }}
                    className={`w-full bg-neutral-900/50 text-white p-3 rounded-xl border transition-colors text-sm ${
                      isCorrect
                        ? 'border-green-500/30 focus:border-green-500/50 focus:ring-2 focus:ring-green-500/20'
                        : 'border-neutral-700/30 focus:border-blue-500/50 focus:ring-2 focus:ring-blue-500/20'
                    }`}
                    placeholder={`Option ${item.position + 1}`}
                  />
                </div>
                <m.button
                  type="button"
                  aria-label={`Remove option ${item.position + 1}`}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => handleRemoveOption(item.position)}
                  className="bg-red-500/20 hover:bg-red-500/30 text-red-400 hover:text-red-300 p-2 rounded-lg transition-colors"
                >
                  <i className="fas fa-times" aria-hidden="true" />
                </m.button>
              </m.div>
            );
          })}
        </div>

        <div className="flex justify-between items-center pt-2">
          <m.button
            type="button"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={handleAddOption}
            className="bg-blue-500/20 hover:bg-blue-500/30 text-blue-400 hover:text-blue-300 px-4 py-2 rounded-lg transition-colors text-sm font-medium flex items-center space-x-2"
          >
            <i className="fas fa-plus" aria-hidden="true" />
            <span>Add Option</span>
          </m.button>
        </div>
      </div>
      <ComponentDeleteFooter onDelete={() => onDelete(component.id)} />
      {component.config.correctAnswer === null && options.length > 0 && (
        <div className="px-4 py-2 bg-yellow-500/10 border-t border-yellow-500/20">
          <p className="text-yellow-500 text-sm flex items-center">
            <i className="fas fa-exclamation-triangle mr-2" aria-hidden="true" />
            Please select a correct answer
          </p>
        </div>
      )}
    </m.div>
  );
}

function CodeComponentCard({ component, onUpdate, onDelete }) {
  const selectId = `studio-code-lang-${component.id}`;
  const languageKey = component.config?.language || 'python';
  const langConfig = LANGUAGE_CONFIG[languageKey];

  return (
    <m.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="mb-6 overflow-hidden bg-neutral-800/40 rounded-xl border border-neutral-700/30 shadow-2xl backdrop-blur-md"
    >
      <div className="bg-gradient-to-r from-blue-800/80 to-blue-600/50 px-4 py-2 flex items-center justify-between backdrop-blur-sm">
        <div className="flex items-center space-x-2">
          <i className={`${langConfig?.icon || 'fas fa-code'} text-blue-300`} aria-hidden="true" />
          <h3 className="text-base font-medium text-white">Code Editor</h3>
        </div>
        <label htmlFor={selectId} className="sr-only">
          Programming language
        </label>
        <select
          id={selectId}
          value={languageKey}
          onChange={(e) =>
            onUpdate(component.id, {
              config: { ...component.config, language: e.target.value },
            })
          }
          className="bg-white/10 text-white px-3 py-1 rounded-lg border border-white/10 focus:border-blue-400/50 focus:ring-2 focus:ring-blue-500/20 transition-colors text-sm backdrop-blur-md"
        >
          {Object.entries(LANGUAGE_CONFIG).map(([key, lang]) => (
            <option key={key} value={key} className="bg-neutral-800">
              {lang.name}
            </option>
          ))}
        </select>
      </div>
      <div className="p-4">
        <div className="rounded-xl overflow-hidden border border-neutral-700/30">
          <MonacoEditor
            height="200px"
            language={langConfig?.monacoLang || 'plaintext'}
            value={component.content}
            onChange={(value) => onUpdate(component.id, { content: value })}
            theme="vs-dark"
            options={{
              minimap: { enabled: false },
              fontSize: 14,
              padding: { top: 16, bottom: 16 },
              scrollBeyondLastLine: false,
              renderLineHighlight: 'all',
              fontFamily: 'JetBrains Mono, monospace',
              roundedSelection: true,
              cursorStyle: 'line-thin',
              cursorBlinking: 'smooth',
            }}
          />
        </div>
      </div>
      <ComponentDeleteFooter onDelete={() => onDelete(component.id)} />
    </m.div>
  );
}

export function StudioComponentCard({ component, onUpdate, onDelete }) {
  switch (component.type) {
    case 'markdown':
      return (
        <MarkdownComponentCard
          component={component}
          onUpdate={onUpdate}
          onDelete={onDelete}
        />
      );
    case 'multiple-choice':
      return (
        <MultipleChoiceComponentCard
          component={component}
          onUpdate={onUpdate}
          onDelete={onDelete}
        />
      );
    case 'code':
      return (
        <CodeComponentCard
          component={component}
          onUpdate={onUpdate}
          onDelete={onDelete}
        />
      );
    default:
      return null;
  }
}
