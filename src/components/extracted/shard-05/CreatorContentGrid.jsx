import Link from 'next/link';
import { useState } from 'react';
import {
  ArrowUpRight,
  BookOpen,
  FilePenLine,
  Flag,
  Pencil,
  Search,
} from 'lucide-react';
import { Notice } from '@/components/create/StudioLayout';
import s from '@/components/create/Studio.module.css';

const sections = {
  challenges: {
    label: 'challenges',
    Icon: Flag,
    empty: 'Use New challenge to submit your first challenge for review.',
    filters: ['Draft', 'In review', 'Changes requested', 'Published'],
  },
  modules: {
    label: 'modules',
    Icon: BookOpen,
    empty:
      'Create your first lesson or import a module you’ve already started.',
    filters: ['Draft', 'In review', 'Changes requested', 'Published'],
  },
  writeups: {
    label: 'writeups',
    Icon: FilePenLine,
    empty: 'Choose a challenge you’ve solved to start a writeup.',
    filters: ['Draft', 'Published'],
  },
};

function describe(type, item) {
  const id = encodeURIComponent(item.id);
  const category = Array.isArray(item.category)
    ? item.category.join(', ')
    : item.category;
  if (type === 'challenges') {
    const published = item.state === 'STANDARD_VERIFIED';
    return {
      status: published
        ? 'Published'
        : item.state === 'STANDARD_DRAFT'
          ? 'Draft'
          : item.state === 'STANDARD_PENDING'
            ? 'Changes requested'
            : 'In review',
      meta: [
        category,
        item.difficulty?.toLowerCase(),
        published && item.basePoints != null && item.basePoints + ' pts',
      ]
        .filter(Boolean)
        .join(' · '),
      edit: !published && '/create/edit?id=' + id,
      view: published && '/challenges/' + id,
    };
  }
  if (type === 'modules') {
    const status = item.published
      ? 'Published'
      : item.status === 'PENDING_REVIEW'
        ? 'In review'
        : item.status === 'REJECTED'
          ? 'Changes requested'
          : 'Draft';
    return {
      status,
      meta: category?.replaceAll('_', ' ').toLowerCase(),
      edit:
        ['Draft', 'Changes requested'].includes(status) &&
        '/create/learn/editor?id=' + id,
      view: '/learn/' + id,
    };
  }
  return {
    status: item.draft ? 'Draft' : 'Published',
    meta: item.challenge?.title,
    edit: '/create/editor?cid=' + id,
    view:
      !item.draft &&
      item.challenge?.id &&
      '/challenges/' +
        encodeURIComponent(item.challenge.id) +
        '/write-up/' +
        id,
  };
}
const date = new Intl.DateTimeFormat('en-US', {
  year: 'numeric',
  month: 'short',
  day: 'numeric',
  timeZone: 'UTC',
});

export default function CreatorContentGrid({ resource, type }) {
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('');
  const { label, Icon, empty, filters } = sections[type];
  if (resource.loading) return <Notice>Loading {label}…</Notice>;
  if (!Array.isArray(resource.data))
    return (
      <Notice retry={resource.retry || (() => window.location.reload())}>
        Couldn’t load your {label}.
      </Notice>
    );
  const items = resource.data
    .map((item) => ({ ...item, ...describe(type, item) }))
    .filter(
      (item) =>
        (!filter || item.status === filter) &&
        [item.title, item.meta]
          .join(' ')
          .toLowerCase()
          .includes(search.trim().toLowerCase()),
    );
  return (
    <section aria-label={'Your ' + label}>
      <div className={s.tools}>
        <div className={s.search}>
          <Search size={17} aria-hidden />
          <input
            type="search"
            aria-label={'Search ' + label}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={'Search ' + label}
          />
        </div>
        <select
          aria-label="Filter by status"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
        >
          <option value="">All statuses</option>
          {filters.map((name) => (
            <option key={name}>{name}</option>
          ))}
        </select>
        {type === 'modules' && (
          <Link className={s.link} href="/create/learn/editor?import=1">
            Import module <ArrowUpRight size={16} aria-hidden />
          </Link>
        )}
      </div>
      {items.length ? (
        <div className={s.list}>
          <div className={s.tableHeading} aria-hidden>
            <span>Title</span>
            <span>Status</span>
            <span>Last updated</span>
            <span>Actions</span>
          </div>
          {items.map((item) => {
            const when = new Date(item.updatedAt || item.createdAt);
            const title = item.title || 'Untitled';
            return (
              <article className={s.item} key={item.id}>
                <div className={s.itemTitle}>
                  <Icon size={19} aria-hidden />
                  <div>
                    <h2>
                      <Link href={item.edit || item.view}>{title}</Link>
                    </h2>
                    {item.meta && <p>{item.meta}</p>}
                  </div>
                </div>
                <span className={s.status} data-state={item.status}>
                  {item.status}
                </span>
                <span className={s.date}>
                  {Number.isFinite(when.getTime()) ? date.format(when) : '—'}
                </span>
                <div className={s.actions}>
                  {item.edit && (
                    <Link
                      href={item.edit}
                      className={s.link}
                      aria-label={'Edit ' + title}
                    >
                      <Pencil size={15} aria-hidden /> Edit
                    </Link>
                  )}
                  {item.view && (
                    <Link
                      href={item.view}
                      className={s.link}
                      aria-label={'View ' + title}
                    >
                      View <ArrowUpRight size={16} aria-hidden />
                    </Link>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className={s.empty} role="status">
          <Icon size={32} strokeWidth={1.55} aria-hidden />
          <h2>
            {resource.data.length
              ? 'No matching ' + label
              : 'No ' + label + ' yet'}
          </h2>
          {resource.data.length ? (
            <button
              className={s.link}
              onClick={() => {
                setFilter('');
                setSearch('');
              }}
            >
              Clear filters
            </button>
          ) : (
            <p>{empty}</p>
          )}
        </div>
      )}
    </section>
  );
}
