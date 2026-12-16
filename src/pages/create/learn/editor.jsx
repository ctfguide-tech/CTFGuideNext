import Link from 'next/link';
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import { StudioLayout, Notice } from '@/components/create/StudioLayout';
import { studioApi } from '@/components/create/studioApi';
import s from '@/components/create/Studio.module.css';
import StudioEditor from '@/components/learn/editor/StudioEditor';
import { readModule } from '@/components/extracted/shard-02/StudioEditorConstants';

const back = '/create?tab=modules';

export default function LearnEditor() {
  const router = useRouter();
  const [createdId, setCreatedId] = useState('');
  const [result, setResult] = useState(null);
  const [retry, setRetry] = useState(0);
  const id = router.query.id;
  const validId = typeof id === 'string' && /^[1-9]\d*$/.test(id);
  // Keep the current page and the save state when a new draft gets its own URL.
  const fetchId = router.isReady && validId && id !== createdId ? id : '';

  useEffect(() => {
    if (!fetchId) return;
    const controller = new AbortController();
    setResult(null);
    studioApi('/lessons/' + fetchId, { signal: controller.signal })
      .then(lesson => {
        if (controller.signal.aborted) return;
        if (String(lesson?.id) !== fetchId) throw new Error('Couldn’t load this module.');
        const locked = !lesson.isOwner || lesson.published || lesson.status === 'PENDING_REVIEW';
        setResult({ id: fetchId, lesson, locked, document: locked ? null : readModule(lesson) });
      })
      .catch(error => {
        if (!controller.signal.aborted) setResult({ id: fetchId, error: error.message });
      });
    return () => controller.abort();
  }, [fetchId, retry]);

  function created(nextId) {
    setCreatedId(String(nextId));
    router.replace('/create/learn/editor?id=' + nextId, undefined, { shallow: true, scroll: false });
  }

  const current = fetchId && result?.id === fetchId ? result : null;
  const title = id !== undefined || createdId ? 'Module editor' : 'New module';
  let body;
  if (!router.isReady || (fetchId && !current)) {
    body = <Notice>Loading module…</Notice>;
  } else if (id !== undefined && !validId) {
    body = <Notice>Invalid module link. Choose a module from Creator Studio.</Notice>;
  } else if (current?.error) {
    body = <Notice retry={() => setRetry(value => value + 1)}>{current.error}</Notice>;
  } else if (current?.locked) {
    const { lesson } = current;
    body = <section className={s.heading}>
      <div>
        <h1>{lesson.title}</h1>
        <p className={s.sub}>{lesson.published ? 'This module is published.' :
          lesson.status === 'PENDING_REVIEW' ? 'This module is in review.' : 'Only the author can edit this module.'}</p>
      </div>
      <Link className={s.button} href={'/learn/' + id}>View module</Link>
    </section>;
  } else {
    body = <StudioEditor key={fetchId || 'new'} initial={current?.document}
      lesson={current?.lesson} startImport={!id && router.query.import === '1'} onCreated={created} />;
  }

  return <StudioLayout title={title} back={back}>{body}</StudioLayout>;
}
