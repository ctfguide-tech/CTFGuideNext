import { safeJsonParse } from '@/utils/formatters';

export const LANGUAGES = {
  python: 'Python',
  javascript: 'JavaScript',
  cpp: 'C++',
  bash: 'Bash',
  shell: 'Shell script',
};

export const CATEGORIES = {
  GENERAL: 'General',
  PROGRAMMING: 'Programming',
  CYBERSECURITY: 'Cybersecurity',
  NETWORKING: 'Networking',
};

export const BLOCKS = {
  markdown: 'Text',
  'multiple-choice': 'Multiple choice',
  code: 'Code',
};

export function newBlock(type) {
  let config = {};
  if (type === 'multiple-choice') config = { options: ['', ''], correctAnswer: null };
  if (type === 'code') config = { language: 'python', testCases: [] };
  return { id: crypto.randomUUID(), type, content: '', config };
}

export function blankModule() {
  return {
    title: '', description: '', category: 'GENERAL',
    pages: [{ id: 'first', title: 'Page 1', components: [] }],
  };
}

function array(value, message) {
  const parsed = typeof value === 'string' ? safeJsonParse(value, null) : value;
  if (!Array.isArray(parsed)) throw new Error(message);
  return parsed;
}

function readBlock(block) {
  if (!Object.hasOwn(BLOCKS, block?.type) || typeof block?.type !== 'string') {
    throw new Error('Each block must be text, multiple choice, or code.');
  }
  const result = newBlock(block.type);
  if (block.content != null && typeof block.content !== 'string') {
    throw new Error('Block content must be text.');
  }
  result.content = block.content || '';
  const { options, correctAnswer, language, testCases } = block.config || {};
  if (block.type === 'multiple-choice') {
    if (options != null && (!Array.isArray(options) || options.some(item => typeof item !== 'string'))) {
      throw new Error('Each choice must be text.');
    }
    result.config.options = options || [];
    if (Number.isInteger(correctAnswer) && correctAnswer >= 0 && correctAnswer < result.config.options.length) {
      result.config.correctAnswer = correctAnswer;
    }
  }
  if (block.type === 'code') {
    if (typeof language === 'string' && language) result.config.language = language;
    if (Array.isArray(testCases)) result.config.testCases = testCases;
  }
  return result;
}

// Only editable fields enter the document. The route and server own the
// module ID, author, and status. Page and block IDs are local to this session.
export function readModule(source) {
  const value = typeof source === 'string' ? safeJsonParse(source, null) : source;
  const pages = array(value?.content || value?.pages, 'Choose a module JSON file with a pages array.');
  if (!pages.length) throw new Error('The module must include at least one page.');
  return {
    title: typeof value.title === 'string' ? value.title : '',
    description: typeof value.description === 'string' ? value.description : '',
    category: typeof value.category === 'string' && value.category.trim() ? value.category : 'GENERAL',
    pages: pages.map((page, index) => {
      const blocks = array(page?.components ?? page?.content, 'Page ' + (index + 1) + ' is missing its blocks.');
      return {
        id: crypto.randomUUID(),
        title: typeof page.title === 'string' && page.title.trim() ? page.title : 'Page ' + (index + 1),
        components: blocks.map(readBlock),
      };
    }),
  };
}

export function downloadProjectJson(documentData) {
  const file = { ...documentData, version: '1.0', exportedAt: new Date().toISOString() };
  const blob = new Blob([JSON.stringify(file, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'ctfguide-module-' + Date.now() + '.json';
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
