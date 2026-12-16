import { useContext, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { CalendarDays, CodeXml, Crown, Github, MapPin, Pencil, UserMinus, UserPlus } from 'lucide-react';
import { Context } from '@/context';
import { MarkdownViewer } from '@/components/MarkdownViewer';
import { BioEditorField } from '@/components/extracted/shard-08/BioEditorField';
import { formatNumber, formatUtcDate, formatUtcDateTime } from '@/utils/formatters';
import { profileRequest, useProfileResource } from './useProfileData';
import { Avatar, Modal, ResourceState, validImage } from './Shared';
import styles from './Player.module.css';

function Role({ role }) {
  if (role === 'ADMIN')
    return (
      <span className={styles.developer}>
        <CodeXml size={14} aria-hidden />
        Developer
      </span>
    );
  if (role === 'PRO')
    return (
      <span className={styles.premium}>
        <Crown size={14} aria-hidden />
        Premium
      </span>
    );
  return null;
}

function Connections({ type, base, firstPage, close }) {
  const [page, setPage] = useState(0);
  const more = useProfileResource(page > 0 ? base + type + '?page=' + page : null);
  const resource = page === 0 ? firstPage : more;
  const { data } = resource;
  const people = data?.[type];
  const title = type === 'followers' ? 'Followers' : 'Following';
  return (
    <Modal title={title} close={close}>
      {!Array.isArray(people) ? (
        <ResourceState resource={resource} name={type} />
      ) : (
        <>
          {people.length === 0 && (
            <p className={styles.message}>
              {type === 'followers' ? 'No followers yet.' : 'Not following anyone yet.'}
            </p>
          )}
          {people.map((person) => (
            <Link
              key={person.username}
              href={'/users/' + encodeURIComponent(person.username)}
              onClick={close}
              className={styles.person}
            >
              <Avatar user={person} />
              <div>
                <strong>{person.username}</strong>
                {person.location && <span>{person.location}</span>}
              </div>
              <Role role={person.role} />
            </Link>
          ))}
        </>
      )}
      {(page > 0 || data?.lastPage > 0) && (
        <div className={styles.pager}>
          <button
            type="button"
            className={styles.secondary}
            disabled={!page}
            onClick={() => setPage(page - 1)}
          >
            Previous
          </button>
          <span>
            {page + 1} / {(firstPage.data?.lastPage ?? page) + 1}
          </span>
          <button
            type="button"
            className={styles.secondary}
            disabled={!(page < data?.lastPage)}
            onClick={() => setPage(page + 1)}
          >
            Next
          </button>
        </div>
      )}
    </Modal>
  );
}

function Bio({ user, owner }) {
  const [bio, setBio] = useState(user.bio || '');
  const [draft, setDraft] = useState(null);
  const [saving, setSaving] = useState(false);
  const [failed, setFailed] = useState(false);
  async function save(event) {
    event.preventDefault();
    if (saving) return;
    setSaving(true);
    setFailed(false);
    try {
      const result = await profileRequest('/account', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ bio: draft }),
      });
      if (!result.success) throw new Error('Update was not saved');
      // Account updates may normalize the entered Markdown.
      const fresh = await profileRequest('/users/' + encodeURIComponent(user.username)).catch(() => null);
      setBio(fresh?.bio ?? draft);
      setDraft(null);
    } catch {
      setFailed(true);
    } finally {
      setSaving(false);
    }
  }
  if (owner && draft !== null) {
    return (
      <form className={styles.editBio} onSubmit={save}>
        <fieldset disabled={saving}>
          <BioEditorField value={draft} onChange={setDraft} />
          {failed && (
            <p role="alert" className={styles.error}>
              Couldn’t save your bio. Try again.
            </p>
          )}
          <div className={styles.actions}>
            <button type="button" className={styles.secondary} onClick={() => setDraft(null)}>
              Cancel
            </button>
            <button type="submit" className={styles.primary} disabled={draft === bio}>
              {saving ? 'Saving…' : 'Save bio'}
            </button>
          </div>
        </fieldset>
      </form>
    );
  }

  if (!owner && !bio.trim()) return null;
  return (
    <div className={styles.bio}>
      {bio.trim() && <MarkdownViewer className={styles.markdown} content={bio} />}
      {owner && (
        <button
          type="button"
          className={styles.link}
          onClick={() => {
            setFailed(false);
            setDraft(bio);
          }}
        >
          <Pencil size={13} aria-hidden /> {bio.trim() ? 'Edit bio' : 'Add a bio'}
        </button>
      )}
    </div>
  );
}

function FollowButton({ base, refresh }) {
  const state = useProfileResource(base + 'isFollowing');
  const followed = state.data?.isFollowing;
  const [updating, setUpdating] = useState(false);
  const [error, setError] = useState(false);

  async function toggle() {
    if (updating || typeof followed !== 'boolean') return;
    setError(false);
    setUpdating(true);
    try {
      const response = await profileRequest(base + (followed ? 'unfollow' : 'follow'), {
        method: followed ? 'DELETE' : 'POST',
      });
      if (!response.success) throw new Error('Follow failed');
      refresh();
      state.reload();
    } catch {
      setError(true);
    } finally {
      setUpdating(false);
    }
  }

  if (state.error) {
    return (
      <button type="button" className={styles.secondary} onClick={state.reload}>
        Retry follow status
      </button>
    );
  }
  return (
    <div className={styles.follow}>
      <button
        type="button"
        disabled={state.loading || updating}
        className={followed ? styles.secondary : styles.primary}
        onClick={toggle}
      >
        {followed ? <UserMinus size={16} aria-hidden /> : <UserPlus size={16} aria-hidden />}
        {state.loading || updating ? 'Updating…' : followed ? 'Unfollow' : 'Follow'}
      </button>
      {error && (
        <p role="alert" className={styles.error}>
          Couldn’t update. Try again.
        </p>
      )}
    </div>
  );
}

export function ProfileIdentity({ user }) {
  const { username, loadingAccount } = useContext(Context);
  const owner = username === user.username;
  const [list, setList] = useState(null);
  const [bannerFailed, setBannerFailed] = useState(false);
  const base = '/followers/' + encodeURIComponent(user.username) + '/';
  const followers = useProfileResource(base + 'followers?page=0');
  const following = useProfileResource(base + 'following?page=0');
  const handle = user.githubUrl
    ?.trim()
    .match(/^(?:(?:https?:\/\/)?(?:www\.)?github\.com\/|@)?([a-z0-9-]{1,39})\/?$/i)?.[1];
  const joined = formatUtcDate(user.createdAt);
  const avatar = <Avatar user={user} size={124} />;

  return (
    <header className={styles.identity}>
      <div className={styles.cover}>
        {validImage(user.bannerImage) && !bannerFailed && (
          <Image
            src={user.bannerImage}
            alt=""
            fill
            unoptimized
            priority
            referrerPolicy="no-referrer"
            onError={() => setBannerFailed(true)}
          />
        )}
      </div>
      <div className={styles.identityBody}>
        <div className={styles.portrait}>
          {owner ? (
            <Link href="/settings" aria-label="Edit profile picture">
              {avatar}
            </Link>
          ) : (
            avatar
          )}
        </div>
        <div className={styles.name}>
          <h1>{user.username}</h1>
          <Role role={user.role} />
        </div>
        <div className={styles.profileActions}>
          {owner ? (
            <Link href="/settings" className={styles.secondary}>
              <Pencil size={15} aria-hidden />
              Edit profile
            </Link>
          ) : !loadingAccount && username ? (
            <FollowButton base={base} refresh={followers.reload} />
          ) : (
            !loadingAccount && (
              <Link className={styles.primary} href="/login">
                Sign in to follow
              </Link>
            )
          )}
        </div>
        <div className={styles.meta}>
          {user.location && (
            <span>
              <MapPin size={15} aria-hidden />
              {user.location}
            </span>
          )}
          {joined && (
            <time dateTime={user.createdAt} title={formatUtcDateTime(user.createdAt) + ' UTC'}>
              <CalendarDays size={15} aria-hidden />
              Joined {joined}
            </time>
          )}
          {handle && (
            <a href={'https://github.com/' + handle} target="_blank" rel="noreferrer">
              <Github size={15} aria-hidden />
              {handle}
            </a>
          )}
        </div>
        <div className={styles.network}>
          {[
            ['followers', followers],
            ['following', following],
          ].map(([name, resource]) => (
            <button type="button" key={name} onClick={() => setList(name)}>
              <strong>{resource.data ? formatNumber(resource.data.totalEntries) : '—'}</strong>{' '}
              {name === 'followers' && resource.data?.totalEntries === 1 ? 'follower' : name}
            </button>
          ))}
        </div>
        <Bio user={user} owner={owner} />
      </div>
      {list && (
        <Connections
          key={list}
          base={base}
          type={list}
          firstPage={list === 'followers' ? followers : following}
          close={() => setList(null)}
        />
      )}
    </header>
  );
}
