import Link from 'next/link';
import { useRouter } from 'next/router';
import s from './Classroom.module.css';

export default function ClassroomNav({ classCode, isTeacher = true }) {
  const { pathname } = useRouter();
  if (!classCode) return null;
  const links = [
    ['home', 'Overview'],
    ['view-all-assignments', 'Assignments'],
    isTeacher ? ['gradebook', 'Gradebook'] : ['student-gradebook', 'Grades'],
    ['view-all-announcements', 'Posts'],
    ['view-all-members', 'People'],
    ['settings', 'Settings'],
  ];
  const assignment =
    pathname.startsWith('/assignments/') ||
    pathname.includes('/edit-assignment/') ||
    pathname.endsWith('/new-assignment');
  return (
    <nav aria-label="Classroom" className={s.nav}>
      {links.map(([path, label]) => (
        <Link
          key={path}
          href={`/groups/${encodeURIComponent(classCode)}/${path}`}
          aria-current={
            pathname.endsWith('/' + path) ||
            (path.endsWith('gradebook') && pathname.endsWith('gradebook')) ||
            (assignment && path === 'view-all-assignments')
              ? 'page'
              : undefined
          }
        >
          {label}
        </Link>
      ))}
    </nav>
  );
}
