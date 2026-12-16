import { useEffect, useMemo, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import { toast } from 'react-toastify';
import { MarkdownViewer } from '@/components/MarkdownViewer';

const MonacoEditor = dynamic(() => import('@monaco-editor/react'), {
  ssr: false,
});

const LANGUAGE_MAP = {
  python: 'python',
  py: 'python',
  javascript: 'javascript',
  js: 'javascript',
  bash: 'shell',
  shell: 'shell',
  html: 'html',
  css: 'css',
  cpp: 'cpp',
  'c++': 'cpp',
  c: 'c',
  java: 'java',
  ruby: 'ruby',
  go: 'go',
  rust: 'rust',
  php: 'php',
  typescript: 'typescript',
  ts: 'typescript',
};

function getMonacoLanguage(lang) {
  return LANGUAGE_MAP[String(lang || '').toLowerCase()] || 'plaintext';
}

export function MultipleChoiceQuestion({ question, options, correctAnswer }) {
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [hasSubmitted, setHasSubmitted] = useState(false);

  const optionItems = useMemo(() => {
    const counts = new Map();
    return (options || []).map((text, pos) => {
      const seen = (counts.get(text) || 0) + 1;
      counts.set(text, seen);
      return { id: `${text}#${seen}`, text, pos };
    });
  }, [options]);

  const handleSubmit = () => {
    if (selectedAnswer !== null) {
      setHasSubmitted(true);
    }
  };

  return (
    <div className="mb-8 overflow-hidden rounded-xl border border-neutral-700/30 bg-neutral-800/40">
      <div className="p-6">
        <h3 className="mb-4 text-lg font-medium">{question}</h3>
        <div className="space-y-3">
          {optionItems.map((item) => {
            const isSelected = selectedAnswer === item.pos;
            const isCorrect = hasSubmitted && item.pos === correctAnswer;
            const isWrong = hasSubmitted && isSelected && !isCorrect;
            const statusClass = isCorrect
              ? 'border-green-500/50 bg-green-500/20'
              : isWrong
                ? 'border-red-500/50 bg-red-500/20'
                : '';

            return (
              <button
                type="button"
                key={item.id}
                onClick={() => !hasSubmitted && setSelectedAnswer(item.pos)}
                className={`w-full rounded-lg p-4 text-left transition-colors ${
                  isSelected
                    ? 'border border-blue-500/50 bg-blue-500/20'
                    : 'border border-neutral-700/30 bg-neutral-900/50 hover:border-blue-500/30'
                } ${statusClass}`}
                disabled={hasSubmitted}
              >
                {item.text}
              </button>
            );
          })}
        </div>
        {!hasSubmitted && (
          <button
            type="button"
            onClick={handleSubmit}
            disabled={selectedAnswer === null}
            className="mt-4 rounded-lg bg-blue-500 px-6 py-2 transition-colors hover:bg-blue-600 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Submit Answer
          </button>
        )}
        {hasSubmitted && (
          <div
            className={`mt-4 rounded-lg p-4 ${
              selectedAnswer === correctAnswer
                ? 'border border-green-500/50 bg-green-500/20'
                : 'border border-red-500/50 bg-red-500/20'
            }`}
          >
            {selectedAnswer === correctAnswer
              ? 'Correct! Well done!'
              : `Incorrect. The correct answer was: ${options[correctAnswer]}`}
          </div>
        )}
      </div>
    </div>
  );
}

export function CodeExecutor({ initialCode, language }) {
  const [code, setCode] = useState(initialCode);
  const webcontainerRef = useRef(null);
  const currentProcessRef = useRef(null);

  useEffect(() => {
    return () => {
      if (currentProcessRef.current) {
        currentProcessRef.current.kill().catch(() => {});
        currentProcessRef.current = null;
      }
      if (webcontainerRef.current) {
        webcontainerRef.current.teardown().catch(() => {});
        webcontainerRef.current = null;
      }
    };
  }, []);

  return (
    <div className="mb-8 overflow-hidden rounded-xl border border-neutral-700/30 bg-neutral-800/40">
      <div className="flex items-center justify-between border-b border-neutral-700/30 p-4">
        <div className="flex items-center space-x-2">
          <i className={`fab fa-${language} text-blue-400`} aria-hidden="true" />
          <span className="text-sm font-medium">
            {language.charAt(0).toUpperCase() + language.slice(1)}
          </span>
        </div>
        <button
          type="button"
          onClick={() => {
            toast.error(
              'Temporarily disabled due to technical issues - please use the terminal instead.'
            );
          }}
          title="Temporarily disabled"
          className="flex items-center space-x-2 rounded-lg bg-green-500 px-4 py-2 transition-colors hover:bg-green-600 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <i className="fas fa-play" aria-hidden="true" />
          <span>Run Code</span>
        </button>
      </div>
      <div className="p-4">
        <MonacoEditor
          height="200px"
          language={getMonacoLanguage(language)}
          value={code}
          onChange={setCode}
          theme="vs-dark"
          options={{
            minimap: { enabled: false },
            scrollBeyondLastLine: false,
            fontSize: 14,
            fontFamily: 'JetBrains Mono, Menlo, Monaco, Consolas, monospace',
            formatOnPaste: true,
            formatOnType: true,
            autoIndent: 'full',
            tabSize: 4,
            renderWhitespace: 'selection',
            automaticLayout: true,
            wordWrap: 'on',
          }}
        />
      </div>
    </div>
  );
}

export function LessonComponentRenderer({ component }) {
  if (!component || !component.type) {
    return null;
  }

  switch (component.type.toLowerCase()) {
    case 'markdown':
      return (
        <div className="mb-8 overflow-hidden rounded-xl border border-neutral-700/30 bg-neutral-800/40">
          <div className="prose prose-sm prose-invert max-w-none p-6">
            <MarkdownViewer content={component.content} />
          </div>
        </div>
      );

    case 'multiple-choice':
      return (
        <MultipleChoiceQuestion
          question={component.content}
          options={component.config?.options || []}
          correctAnswer={component.config?.correctAnswer}
        />
      );

    case 'code':
      return (
        <CodeExecutor
          initialCode={component.content}
          language={component.config?.language || 'python'}
          testCases={component.config?.testCases || []}
        />
      );

    default:
      return (
        <div className="mb-8 rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-red-400">
          <p>Unknown component type: {component.type}</p>
          <pre className="mt-2 text-xs">{JSON.stringify(component, null, 2)}</pre>
        </div>
      );
  }
}
