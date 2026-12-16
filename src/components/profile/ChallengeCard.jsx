import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowDown, ArrowUp, CircleCheck, Code2, Crown, Eye, Puzzle } from 'lucide-react';
import { Avatar } from './player/Shared';
import request from '@/utils/request';
import s from './ChallengeCard.module.css';

function Creator({ username }) {
  const [creator, setCreator] = useState(null);

  useEffect(() => {
    if (!username) return;
    const controller = new AbortController();
    const { signal } = controller;
    request(`${process.env.NEXT_PUBLIC_API_URL}/users/${encodeURIComponent(username)}`, 'GET', null, { signal })
      .then(user => {
        if (!signal.aborted) setCreator(user);
      });
    return () => controller.abort();
  }, [username]);

  const name = username || 'Anonymous';
  return (
    <span className={s.creator}>
      <span aria-hidden>
        <Avatar key={creator?.profileImage || name} user={{ username: name, profileImage: creator?.profileImage }} size={20} />
      </span>
      <span className={s.name}>@{name}</span>
      {creator?.role === 'PRO' && <Crown size={14} aria-label="Pro" className="text-amber-300" />}
      {creator?.role === 'ADMIN' && <Code2 size={15} aria-label="Developer" className="text-blue-300" />}
    </span>
  );
}

function Metric({ icon: Icon, count, label }) {
  return (
    <span className={s.metric} title={label}>
      <Icon size={15} aria-hidden />
      {(count ?? 0).toLocaleString('en-US')}<span className="sr-only"> {label}</span>
    </span>
  );
}

export default function ChallengeCard({ challenge, className = '', heading: Heading = 'h3', ...props }) {
  if (!challenge) {
    return (
      <div className={`${s.card} ${s.loading} ${className}`} aria-hidden {...props}>
        <span /><span /><span />
      </div>
    );
  }

  const { title, creator, solved, views, upvotes, downvotes } = challenge;
  const category = Array.isArray(challenge.category) ? challenge.category.join(', ') : challenge.category;
  const difficulty = challenge.difficulty?.toLowerCase();
  return (
    <Link {...props} className={`${s.card} ${className}`} href={`/challenges/${challenge.id || challenge.challengeId}`}>
      <div className={s.row}>
        <Heading className={s.title} title={title}>{title}</Heading>
        {difficulty && <span className={s.badge} data-level={difficulty}>{difficulty}</span>}
      </div>
      <div className={s.row}>
        <Creator username={creator} />
        {solved && <span className={s.solved}><CircleCheck size={14} aria-hidden /> Solved</span>}
      </div>
      <div className={s.meta}>
        <span className={s.category}>
          <Puzzle size={15} aria-hidden />
          <span title={category}>{category || 'Other'}</span>
        </span>
        <Metric icon={ArrowUp} count={upvotes} label="upvotes" />
        <Metric icon={ArrowDown} count={downvotes} label="downvotes" />
        <Metric icon={Eye} count={views} label="views" />
      </div>
    </Link>
  );
}
