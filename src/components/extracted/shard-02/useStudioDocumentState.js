import { useState } from 'react';
import {
  getDefaultConfig,
  parseImportedProject,
  parseInitialPages,
  parseLoadedComponents,
} from './StudioEditorConstants';

export function useStudioDocumentState(initialLesson) {
  const [pages, setPages] = useState(() => parseInitialPages(initialLesson));
  const [currentPageId, setCurrentPageId] = useState(() => pages[0]?.id || null);

  const currentPage = pages.find((p) => p.id === currentPageId) || pages[0];
  const currentComponents = currentPage?.components || [];

  const addComponent = (type) => {
    const newComponent = {
      id: Date.now(),
      type,
      content: '',
      config: getDefaultConfig(type),
    };
    setPages((prev) =>
      prev.map((page) =>
        page.id === currentPageId
          ? { ...page, components: [...page.components, newComponent] }
          : page
      )
    );
  };

  const updateComponent = (id, updates) => {
    setPages((prev) =>
      prev.map((page) =>
        page.id === currentPageId
          ? {
              ...page,
              components: page.components.map((comp) =>
                comp.id === id ? { ...comp, ...updates } : comp
              ),
            }
          : page
      )
    );
  };

  const deleteComponent = (id) => {
    setPages((prev) =>
      prev.map((page) => ({
        ...page,
        components: page.components.filter((comp) => comp.id !== id),
      }))
    );
  };

  const reorderComponents = (result) => {
    if (!result.destination) return;
    const items = Array.from(currentComponents);
    const [reorderedItem] = items.splice(result.source.index, 1);
    items.splice(result.destination.index, 0, reorderedItem);
    setPages((prev) =>
      prev.map((page) =>
        page.id === currentPageId ? { ...page, components: items } : page
      )
    );
  };

  const reorderPages = (result) => {
    if (!result.destination) return;
    const items = Array.from(pages);
    const [reorderedItem] = items.splice(result.source.index, 1);
    items.splice(result.destination.index, 0, reorderedItem);
    setPages(items);
  };

  const addPage = (title) => {
    if (!title.trim()) return false;
    const newPage = { id: Date.now(), title, components: [] };
    setPages((prev) => [...prev, newPage]);
    setCurrentPageId(newPage.id);
    return true;
  };

  const deletePage = (pageId) => {
    if (pages.length <= 1) return;
    const remaining = pages.filter((p) => p.id !== pageId);
    setPages(remaining);
    if (currentPageId === pageId) {
      setCurrentPageId(remaining[0].id);
    }
  };

  const renamePage = (pageId, title) => {
    const trimmed = title.trim();
    if (!trimmed) return false;
    setPages((prev) =>
      prev.map((page) => (page.id === pageId ? { ...page, title: trimmed } : page))
    );
    return true;
  };

  const loadComponentsFromJson = (rawJson) => {
    const parsed = parseLoadedComponents(rawJson);
    setPages((prev) =>
      prev.map((page) =>
        page.id === currentPageId ? { ...page, components: parsed } : page
      )
    );
  };

  const importProjectFromJson = (rawJson) => {
    const imported = parseImportedProject(rawJson);
    setPages(imported);
    setCurrentPageId(imported[0]?.id || null);
  };

  return {
    pages,
    currentPageId,
    currentComponents,
    setCurrentPageId,
    addComponent,
    updateComponent,
    deleteComponent,
    reorderComponents,
    reorderPages,
    addPage,
    deletePage,
    renamePage,
    loadComponentsFromJson,
    importProjectFromJson,
  };
}
