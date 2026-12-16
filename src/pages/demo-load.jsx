import Head from 'next/head';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { StandardNav } from '@/components/StandardNav';
import { fetchJson } from '@/utils/request';
import { LabSlideNav, LabTerminalPane } from '@/components/shared/LearnLabShared';
import {
  DemoAssignmentSlide,
  DemoWalkthroughSlide,
  DemoCompletionSlide,
} from '@/components/extracted/shard-10/DemoLoadSlides';

const baseUrl = process.env.NEXT_PUBLIC_API_URL;

export default function DemoLoad() {
  const [assignment, setAssignment] = useState(null);
  const [flagInput, setFlagInput] = useState('');
  const [solved, setSolved] = useState(null);
  const [hints, setHints] = useState([
    { message: '', penalty: '' },
    { message: '', penalty: '' },
    { message: '', penalty: '' },
  ]);
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [slide, setSlide] = useState(1);

  const submissionsRef = useRef([]);
  const challengeRef = useRef(null);

  useEffect(() => {
    let cancelled = false;
    const controller = new AbortController();

    async function loadDemoData() {
      const params = window.location.href.split('/');
      if (params.length < 5) return;

      try {
        const assignmentRes = await fetchJson(
          `${baseUrl}/classroom-assignments/fetch-assignment/${params[4]}`,
          { signal: controller.signal }
        );
        if (cancelled || !assignmentRes.ok || !assignmentRes.data?.success) {
          return;
        }

        const loadedAssignment = assignmentRes.data.body;
        const uid = localStorage.getItem('uid');
        const authRes = await fetchJson(
          `${baseUrl}/classroom/inClass/${uid}/${loadedAssignment.classroom.id}`,
          { signal: controller.signal }
        );
        if (cancelled) return;

        if (!authRes.ok || !authRes.data?.success) {
          window.location.href = '/groups';
          return;
        }

        setAssignment(loadedAssignment);

        const [submissionsRes, challengeRes] = await Promise.all([
          fetchJson(
            `${baseUrl}/submission/getSubmissionsForTeachers/${loadedAssignment.classroom.id}/${loadedAssignment.id}`,
            { signal: controller.signal }
          ),
          fetchJson(
            `${baseUrl}/challenges/${loadedAssignment.challenge.id}?assignmentId=${loadedAssignment.id}`,
            { includeAuth: true, signal: controller.signal }
          ),
        ]);

        if (cancelled) return;
        if (submissionsRes.ok && submissionsRes.data?.success) {
          submissionsRef.current = submissionsRes.data.body;
        }
        if (challengeRes.ok && challengeRes.data?.success) {
          challengeRef.current = challengeRes.data.body;
        }
      } catch (err) {
        if (err?.name !== 'AbortError') {
          console.log(err);
        }
      }
    }

    loadDemoData();
    return () => {
      cancelled = true;
      controller.abort();
    };
  }, []);

  const checkFlag = () => {
    if (assignment && flagInput === assignment.solution.keyword) {
      setSolved(true);
    } else {
      setSolved(false);
    }
  };

  const showHint = async (idx) => {
    if (!assignment) return;
    try {
      const userId = localStorage.getItem('uid');
      const res = await fetchJson(`${baseUrl}/challenges/hints-update`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          hintsUsed: idx,
          uid: userId,
          challengeId: assignment.challenge.id,
        }),
      });
      if (res.ok && res.data?.success) {
        setHints((prev) =>
          prev.map((item, itemIdx) =>
            itemIdx === idx
              ? {
                  message: assignment.challenge.hints[idx].message,
                  penalty: `(-${assignment.challenge.hints[idx].penalty}) points`,
                }
              : item
          )
        );
      }
    } catch (err) {
      console.log(err);
    }
  };

  const submitAssignment = async () => {
    if (!assignment) return;
    setLoading(true);
    try {
      const params = window.location.href.split('/');
      const userId = localStorage.getItem('uid');
      const res = await fetchJson(`${baseUrl}/submission/create`, {
        method: 'POST',
        includeAuth: true,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          solved: flagInput === assignment.solution.keyword,
          userId,
          classroomId: assignment.classroomId,
          assignmentId: parseInt(params[4], 10),
          keyword: flagInput,
          challengeId: assignment.challengeId,
          totalPoints: assignment.totalPoints,
          hints: assignment.challenge.hints,
        }),
      });
      if (res.ok) {
        setSubmitted(true);
      }
    } catch (err) {
      console.log(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Head>
        <title>Coming Soon - CTFGuide</title>
      </Head>
      <StandardNav />
      <div className="mx-auto h-full overflow-hidden">
        <div className="my-auto ml-4 flex bg-neutral-900 px-4 py-1 pb-4">
          <h1 className="my-auto mt-3 flex text-md text-white">Your Assignment</h1>
          <div className="my-auto ml-auto mt-3 flex">
            <Link
              href="../"
              className="my-auto ml-4 rounded-sm bg-red-600 px-4 text-md text-white"
            >
              Exit Lab
            </Link>
            <Link
              href="../"
              className="my-auto ml-4 rounded-sm bg-yellow-600 px-4 text-md text-white"
            >
              Restart Container
            </Link>
          </div>
        </div>

        <div className="grid h-screen max-h-screen resize-x grid-cols-2 gap-0 md:grid-cols-2 lg:grid-cols-2">
          {slide === 1 && (
            <DemoAssignmentSlide
              assignment={assignment}
              flagInput={flagInput}
              setFlagInput={setFlagInput}
              checkFlag={checkFlag}
              solved={solved}
              hints={hints}
              showHint={showHint}
              submitAssignment={submitAssignment}
              submitted={submitted}
              loading={loading}
            />
          )}
          {slide === 2 && <DemoWalkthroughSlide />}
          {slide === 3 && <DemoCompletionSlide />}

          <LabTerminalPane title="Demo Assignment Lab Terminal" />
        </div>

        <LabSlideNav
          hasPrev={slide > 1}
          hasNext={slide < 3}
          onPrev={() => setSlide((prev) => Math.max(1, prev - 1))}
          onNext={() => setSlide((prev) => Math.min(3, prev + 1))}
        />
      </div>
    </>
  );
}
