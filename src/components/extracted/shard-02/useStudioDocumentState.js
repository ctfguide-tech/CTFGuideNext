import { useState } from 'react';
import { blankModule, newBlock } from './StudioEditorConstants';

function move(items, from, to) {
  if (from === to || to < 0 || to >= items.length || !items[from]) return items;
  const copy = [...items];
  copy.splice(to, 0, ...copy.splice(from, 1));
  return copy;
}

export function useStudioDocumentState(initial) {
  const [document, setDocument] = useState(initial || blankModule);
  const [selected, selectPage] = useState(document.pages[0].id);
  const { pages } = document;
  const index = pages.findIndex(page => page.id === selected);
  const active = pages[index];

  function change(fields) {
    setDocument(previous => ({ ...previous, ...fields }));
  }

  function updatePage(fields) {
    change({ pages: pages.map(page => page === active ? { ...page, ...fields } : page) });
  }

  function addPage() {
    const page = { id: crypto.randomUUID(), title: 'Page ' + (pages.length + 1), components: [] };
    change({ pages: [...pages, page] });
    selectPage(page.id);
  }

  function deletePage() {
    if (pages.length === 1) return;
    const remaining = pages.filter(page => page !== active);
    change({ pages: remaining });
    selectPage(remaining[Math.min(index, remaining.length - 1)].id);
  }

  function replaceDocument(imported) {
    setDocument(imported);
    selectPage(imported.pages[0].id);
  }

  const blocks = active.components;
  return {
    document, change, replaceDocument, active, index, pages, selectPage, addPage, deletePage,
    renamePage: title => updatePage({ title }),
    movePage: (from, to) => change({ pages: move(pages, from, to) }),
    addBlock: type => updatePage({ components: [...blocks, newBlock(type)] }),
    changeBlock: (id, fields) => updatePage({
      components: blocks.map(block => block.id === id ? { ...block, ...fields } : block),
    }),
    deleteBlock: id => updatePage({ components: blocks.filter(block => block.id !== id) }),
    moveBlock: (from, to) => updatePage({ components: move(blocks, from, to) }),
  };
}
