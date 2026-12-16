import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  ArrowDown,
  ArrowUp,
  Award,
  CheckCircle2,
  ChevronRight,
  Eye,
  FileText,
  Puzzle,
} from 'lucide-react';
import { MarkdownViewer } from '@/components/MarkdownViewer';
import { extractSafeYoutubeId, formatNumber, formatUtcDate } from '@/utils/formatters';
import { Modal, ResourceState, validImage } from './Shared';
import { categories, label, profileRequest } from './useProfileData';
import { levels } from './PlayerStats';
import styles from './Player.module.css';

const tabs = {
  solved: {
    title: 'Solved',
    description: 'Solved challenges',
    icon: CheckCircle2,
    empty: 'No public challenges solved yet.',
  },
  created: {
    title: 'Created',
    description: 'Created challenges',
    icon: Puzzle,
    empty: 'No published challenges yet.',
  },
  writeups: {
    title: 'Writeups',
    description: 'Writeups',
    icon: FileText,
    empty: 'No published writeups yet.',
  },
  badges: { title: 'Badges', description: 'Badges', icon: Award, empty: 'No badges earned yet.' },
};

function Votes({ item }) {
  return (
    <span className={styles.votes}>
      <span>
        <ArrowUp size={14} aria-hidden />
        <span className="sr-only">Upvotes </span>
        {formatNumber(item.upvotes)}
      </span>
      <span>
        <ArrowDown size={14} aria-hidden />
        <span className="sr-only">Downvotes </span>
        {formatNumber(item.downvotes)}
      </span>
    </span>
  );
}

function Challenge({ item, solved }) {
  const Icon = solved ? CheckCircle2 : Puzzle;
  return (
    <Link className={styles.entry} href={'/challenges/' + encodeURIComponent(item.id)}>
      <Icon aria-hidden size={19} className={solved ? styles.solved : styles.created} />
      <span className={styles.details}>
        <strong>{item.title}</strong>
        <span>{categories(item).join(' · ')}</span>
      </span>
      {!solved && (
        <span className={styles.views}>
          <Eye size={14} aria-hidden /> {formatNumber(item.views)}
          <span className="sr-only"> views</span>
        </span>
      )}
      <span className={styles.tier} style={{ color: levels[item.difficulty] }}>
        {label(item.difficulty)}
      </span>
      <Votes item={item} />
      <ChevronRight size={16} aria-hidden />
    </Link>
  );
}

function Writeup({ item, username }) {
  const [open, setOpen] = useState(false);
  const [body, setBody] = useState(null);
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);
  const videoId = body?.hasVideo ? extractSafeYoutubeId(body.videoUrl) : null;
  const challengeId = item.challenge?.id || item.challengeId;

  async function read() {
    if (loading) return;
    setLoading(true);
    setFailed(false);
    try {
      // Fetch only on confirmation. This endpoint enforces access and records
      // the view for scoring, unlike the author’s list endpoint.
      const result = await profileRequest('/writeups/fetch/' + encodeURIComponent(item.id));
      if (!result.id) throw new Error('Unavailable writeup');
      setBody(result);
    } catch {
      setFailed(true);
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <button type="button" className={styles.entry} onClick={() => setOpen(true)}>
        <FileText size={19} aria-hidden className={styles.created} />
        <span className={styles.details}>
          <strong>{item.title}</strong>
          <span>{item.challenge?.title}</span>
        </span>
        <Votes item={item} />
        <ChevronRight size={16} aria-hidden />
      </button>
      {open && (
        <Modal title={item.title} close={() => setOpen(false)}>
          <p className={styles.hint}>
            By{' '}
            <Link
              className={styles.link}
              href={'/users/' + encodeURIComponent(username)}
              onClick={() => setOpen(false)}
            >
              {username}
            </Link>
            {challengeId && (
              <>
                {' '}
                for{' '}
                <Link className={styles.link} href={'/challenges/' + encodeURIComponent(challengeId)}>
                  {item.challenge?.title || 'this challenge'}
                </Link>
              </>
            )}
          </p>
          {body ? (
            <>
              {videoId && (
                <iframe
                  className={styles.video}
                  title={item.title + ' walkthrough'}
                  src={'https://www.youtube-nocookie.com/embed/' + videoId}
                  allowFullScreen
                />
              )}
              <MarkdownViewer className={styles.article} content={body.content} />
            </>
          ) : (
            <>
              <p className={styles.notice}>
                Reading this writeup reveals the solution. You won’t earn points for solving this
                challenge afterward.
              </p>
              {failed && (
                <p role="alert" className={styles.error}>
                  Couldn’t open this writeup. Try again.
                </p>
              )}
              <div className={styles.actions}>
                <button type="button" className={styles.secondary} onClick={() => setOpen(false)}>
                  Cancel
                </button>
                <button type="button" className={styles.primary} onClick={read} disabled={loading}>
                  {loading ? 'Opening…' : 'Read writeup'}
                </button>
              </div>
            </>
          )}
        </Modal>
      )}
    </>
  );
}

function Badge({ item }) {
  const [failed, setFailed] = useState(false);
  const badge = item.badge;
  return (
    <article className={styles.badge}>
      {validImage(badge.badgeImage) && !failed ? (
        <Image
          alt=""
          width={62}
          height={62}
          unoptimized
          src={badge.badgeImage}
          onError={() => setFailed(true)}
        />
      ) : (
        <Award size={38} className={styles.medal} aria-hidden />
      )}
      <div className={styles.details}>
        <strong>{badge.badgeName || 'Achievement'}</strong>
        <p>{badge.badgeDescription}</p>
        {badge.badgeReason && badge.badgeReason !== badge.badgeDescription && <p>{badge.badgeReason}</p>}
        {item.createdAt && <span>Earned {formatUtcDate(item.createdAt)}</span>}
      </div>
    </article>
  );
}

export function Portfolio({ collections, username }) {
  const [selected, setSelected] = useState('solved');
  const [limit, setLimit] = useState(8);
  const current = collections[selected];
  const { items } = current;
  const { icon: Icon, description, empty } = tabs[selected];
  return (
    <section className={styles.portfolio} aria-label="Player contributions">
      <div className={styles.tabs} role="group" aria-label="Profile section">
        {Object.entries(tabs).map(([key, tab]) => (
          <button
            type="button"
            key={key}
            aria-label={tab.description}
            aria-pressed={selected === key}
            onClick={() => {
              setSelected(key);
              setLimit(8);
            }}
          >
            {tab.title}
            {collections[key].items && <span>{formatNumber(collections[key].items.length)}</span>}
          </button>
        ))}
      </div>
      <h2 className="sr-only">{description}</h2>
      {!items ? (
        <ResourceState resource={current} name={description.toLowerCase()} />
      ) : !items.length ? (
        <div className={styles.message}>
          <Icon size={24} aria-hidden />
          {empty}
        </div>
      ) : (
        <div key={selected} className={selected === 'badges' ? styles.badges : styles.list}>
          {items.slice(0, limit).map((item) => {
            if (selected === 'badges') return <Badge key={item.id || item.badge.id} item={item} />;
            if (selected === 'writeups') return <Writeup key={item.id} item={item} username={username} />;
            return <Challenge key={item.id} item={item} solved={selected === 'solved'} />;
          })}
        </div>
      )}
      {items?.length > limit && (
        <button type="button" className={styles.more} onClick={() => setLimit(limit + 8)}>
          Show more {description.toLowerCase()}
        </button>
      )}
    </section>
  );
}
