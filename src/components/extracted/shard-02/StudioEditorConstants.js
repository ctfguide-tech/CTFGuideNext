import { safeJsonParse } from '@/utils/formatters';

export const LANGUAGE_CONFIG = {
  python: {
    icon: 'fab fa-python',
    name: 'Python',
    monacoLang: 'python',
  },
  javascript: {
    icon: 'fab fa-js',
    name: 'JavaScript',
    monacoLang: 'javascript',
  },
  cpp: {
    icon: 'fas fa-code',
    name: 'C++',
    monacoLang: 'cpp',
  },
  bash: {
    icon: 'fas fa-terminal',
    name: 'Bash',
    monacoLang: 'shell',
  },
  shell: {
    icon: 'fas fa-terminal',
    name: 'Shell Script',
    monacoLang: 'shell',
  },
};

export const MARKDOWN_TOOLS = [
  { id: 'bold', label: 'Bold', markdown: '**bold text**' },
  { id: 'italic', label: 'Italic', markdown: '*italic text*' },
  { id: 'heading', label: 'Heading', markdown: '# Heading' },
  { id: 'link', label: 'Link', markdown: '[link text](url)' },
  { id: 'code', label: 'Code block', markdown: '```\ncode block\n```' },
];

export const COMPONENT_MENU_ITEMS = [
  { type: 'markdown', label: 'markdown', icon: 'markdown' },
  { type: 'multiple-choice', label: 'multiple choice', icon: 'list-ul' },
  { type: 'code', label: 'code', icon: 'code' },
];

export const PUBLISH_ORBIT_DOTS = [
  { id: 'orbit-dot-0', index: 0 },
  { id: 'orbit-dot-1', index: 1 },
  { id: 'orbit-dot-2', index: 2 },
  { id: 'orbit-dot-3', index: 3 },
  { id: 'orbit-dot-4', index: 4 },
  { id: 'orbit-dot-5', index: 5 },
];

export function getDefaultConfig(type) {
  switch (type) {
    case 'markdown':
      return { preview: false };
    case 'multiple-choice':
      return { options: [], correctAnswer: null };
    case 'code':
      return { language: 'python', testCases: [] };
    default:
      return {};
  }
}

export function parseInitialPages(initialLesson) {
  if (initialLesson?.content) {
    const parsed =
      typeof initialLesson.content === 'string'
        ? safeJsonParse(initialLesson.content, null)
        : initialLesson.content;
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed;
    }
  }
  return [{ id: Date.now(), title: 'Page 1', components: [] }];
}

export function parseLoadedComponents(rawJson) {
  const parsed = safeJsonParse(rawJson, null);
  if (!Array.isArray(parsed)) {
    throw new Error('JSON must be an array of components');
  }
  parsed.forEach((comp) => {
    if (!comp?.type || !comp?.id) {
      throw new Error('Each component must have type and id fields');
    }
  });
  return parsed;
}

export function parseImportedProject(rawJson) {
  const parsed = safeJsonParse(rawJson, null);
  if (!parsed?.pages || !Array.isArray(parsed.pages)) {
    throw new Error('Invalid project format: missing pages array');
  }
  parsed.pages.forEach((page) => {
    if (!page?.id || !page?.title || !Array.isArray(page.components)) {
      throw new Error('Invalid page format');
    }
  });
  return parsed.pages;
}

export function downloadProjectJson(pages) {
  const projectData = {
    pages,
    version: '1.0',
    exportedAt: new Date().toISOString(),
  };
  const blob = new Blob([JSON.stringify(projectData, null, 2)], {
    type: 'application/json',
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `ctfguide-project-${Date.now()}.json`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
