import Head from 'next/head';
import Link from 'next/link';
import { StandardNav } from '@/components/StandardNav';
import { Footer } from '@/components/Footer';
import { useEffect, useState } from 'react';
import request from '@/utils/request';
import StudentNav from '@/components/groups/studentNav';
import { useRouter } from 'next/router';

const baseUrl = process.env.NEXT_PUBLIC_API_URL;
const CLIENT_TIMEZONE_FORMATTER = new Intl.DateTimeFormat();

function getGradeColorClass(grade, isLate) {
  if (grade === null) return 'text-white';
  if (grade === -1) return 'text-red-400';
  if (isLate) return 'text-yellow-400';
  return 'text-green-400';
}

function formatGradeValue(grade, total) {
  if (grade === null) return 'N/A';
  if (grade === -1) return 'Not Submitted';
  return `${grade}/${total}`;
}

export default function StudentGradebook() {
  const [assignments, setAssignments] = useState([]);
  const [name, setName] = useState('');
  const [finalGrade, setFinalGrade] = useState('0.00');
  const router = useRouter();
  const classCode = router.query.group;

  useEffect(() => {
    if (!classCode) return undefined;
    let cancelled = false;

    async function fetchFinalGrade() {
      const url = `${baseUrl}/submission/student-finalgrade/${classCode}`;
      const data = await request(url, 'POST', {
        timezone: CLIENT_TIMEZONE_FORMATTER.resolvedOptions().timeZone,
      });
      if (cancelled) return;

      if (data?.success) {
        const info = data.body;
        setName(info.name || localStorage.getItem('username') || '');
        setFinalGrade((info.finalGrade || 0).toFixed(2));
        const parsedAssignments = Object.entries(info)
          .filter(([key]) => key !== 'name' && key !== 'finalGrade')
          .map(([title, value]) => ({ title, data: value }));
        setAssignments(parsedAssignments);
      } else {
        console.log('Unable to get final grade data');
      }
    }

    fetchFinalGrade();
    return () => {
      cancelled = true;
    };
  }, [classCode]);

  return (
    <>
      <Head>
        <title>Gradebook - CTFGuide</title>
      </Head>
      <StandardNav />
      <StudentNav classCode={classCode} />
      <div className="mx-auto mt-10 max-w-6xl">
        <div className="flex">
          <h1 className="text-3xl font-semibold text-white">Student Gradebook</h1>
          <div className="ml-auto">
            <Link
              href={`/groups/${classCode}/home`}
              className="rounded-lg bg-blue-600 px-2 py-1 text-white hover:bg-blue-600/50"
              style={{ fontSize: '15px' }}
            >
              <i className="fa fa-arrow-left text-white" aria-hidden="true" /> Back
            </Link>
          </div>
        </div>
        <div className="mx-auto mt-4 flex items-center justify-center rounded-sm pb-10 text-white">
          <table className="min-w-full divide-y divide-neutral-700">
            <thead className="rounded-sm bg-neutral-800">
              <tr>
                <th
                  scope="col"
                  className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-neutral-500"
                >
                  Student
                </th>
                {assignments.map((assignment) => (
                  <th
                    key={assignment.title}
                    scope="col"
                    className="cursor-pointer px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-neutral-500"
                  >
                    {assignment.title}
                  </th>
                ))}
                <th
                  scope="col"
                  className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-neutral-500"
                >
                  Final Grade
                </th>
              </tr>
            </thead>
            <tbody>
              <tr className="bg-neutral-800 hover:bg-neutral-700">
                <td className="whitespace-nowrap px-6 py-4 text-sm font-medium text-white">
                  {name}
                </td>
                {assignments.map((assignment) => {
                  const data = assignment.data;
                  return (
                    <td
                      key={assignment.title}
                      className={`whitespace-nowrap px-4 py-4 text-sm ${getGradeColorClass(
                        data.grade,
                        data.late
                      )}`}
                    >
                      {formatGradeValue(data.grade, data.total)}
                    </td>
                  );
                })}
                <td className="whitespace-nowrap px-6 py-4 text-sm text-white">
                  {finalGrade === null ? 'N/A' : `${finalGrade}%`}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <Footer />
    </>
  );
}
