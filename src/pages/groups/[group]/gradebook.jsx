import Head from 'next/head';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/router';
import LoadingBar from 'react-top-loading-bar';
import { Tooltip } from 'react-tooltip';
import { StandardNav } from '@/components/StandardNav';
import { Footer } from '@/components/Footer';
import CreateAssignment from '@/components/groups/assignments/createAssignment';
import Loader from '@/components/Loader';
import GradebookTable from '@/components/extracted/shard-07/GradebookTable';
import request from '@/utils/request';

const baseUrl = process.env.NEXT_PUBLIC_API_URL;
const DEFAULT_TIMEZONE_FORMATTER = new Intl.DateTimeFormat();

async function fetchFinalGrades(classroomId) {
  try {
    const url = `${baseUrl}/submission/getStudentsSubmissionsFinalGrades/${classroomId}`;
    const data = await request(url, 'POST', {
      timezone: DEFAULT_TIMEZONE_FORMATTER.resolvedOptions().timeZone,
    });
    return data && data.success ? data.body : null;
  } catch (err) {
    console.log(err);
    return null;
  }
}

const Gradebook = () => {
  const [students, setStudents] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [progress, setProgress] = useState(0);
  const [viewCreateAssignment, setViewCreateAssignment] = useState(false);
  const [loadingAuth, setLoadingAuth] = useState(true);
  const [authorized, setAuthorized] = useState(false);
  const [isEditingGrade, setIsEditingGrade] = useState({});
  const [newGrade, setNewGrade] = useState('');
  const classroomIdRef = useRef(-1);

  const router = useRouter();
  const { group } = router.query;

  useEffect(() => {
    if (!router.isReady) return undefined;
    if (!group) {
      setLoadingAuth(false);
      return undefined;
    }

    let cancelled = false;
    setLoadingAuth(true);

    const loadGradebook = async () => {
      try {
        const authRes = await request(
          `${baseUrl}/classroom/auth/${group}`,
          'GET',
          null
        );
        const isTeacher = Boolean(authRes?.success && authRes?.isTeacher);

        if (cancelled) return;
        if (!isTeacher) {
          setAuthorized(false);
          return;
        }

        const classData = await request(
          `${baseUrl}/classroom/classroom-by-classcode/${group}`,
          'GET',
          null
        );
        if (cancelled) return;

        if (classData && classData.success) {
          setAssignments(classData.body.assignments || []);
          classroomIdRef.current = classData.body.id;
          const grades = await fetchFinalGrades(classData.body.id);
          if (!cancelled && grades) {
            setStudents(grades);
          }
        }
        if (!cancelled) {
          setAuthorized(true);
        }
      } catch (err) {
        console.error(err);
      } finally {
        if (!cancelled) {
          setLoadingAuth(false);
        }
      }
    };

    loadGradebook();
    return () => {
      cancelled = true;
    };
  }, [group, router.isReady]);

  async function saveGrade() {
    const url = `${baseUrl}/submission/update-student-grade`;
    const nGrade = (newGrade / isEditingGrade.total) * 100;
    const body = {
      newGrade: nGrade,
      uid: isEditingGrade.uid,
      assignmentId: isEditingGrade.assignmentId,
    };
    const response = await request(url, 'PUT', body);
    if (response?.success) {
      const updatedGrades = await fetchFinalGrades(classroomIdRef.current);
      if (updatedGrades) {
        setStudents(updatedGrades);
      }
    }
    setNewGrade('');
  }

  if (viewCreateAssignment && group) {
    return <CreateAssignment classCode={group} />;
  }

  if (!loadingAuth && !authorized) {
    return (
      <>
        <Head>
          <title>Gradebook - CTFGuide</title>
        </Head>
        <StandardNav />
        <div className="min-h-screen bg-neutral-900 flex items-center justify-center px-4">
          <div className="text-center max-w-md mx-auto">
            <h1 className="text-2xl font-bold text-white mb-3">
              Classroom Access Required
            </h1>
            <p className="text-neutral-400 mb-6">
              You need teacher permissions for this classroom to view the gradebook.
            </p>
            <Link
              href="/groups"
              className="inline-flex items-center justify-center px-4 py-2 rounded-lg bg-neutral-800 text-white hover:bg-neutral-700 transition-colors"
            >
              Back to Classrooms
            </Link>
          </div>
        </div>
        <Footer />
      </>
    );
  }

  return (
    <>
      <Head>
        <title>Gradebook - CTFGuide</title>
      </Head>
      <StandardNav />
      <div className="border-b border-neutral-800">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-14 items-center space-x-4">
            <Link
              href={`/groups/${group}/home`}
              className="text-neutral-400 hover:text-white transition-colors"
            >
              Home
            </Link>
            <Link
              href={`/groups/${group}/view-all-assignments`}
              className="text-neutral-400 hover:text-white transition-colors"
            >
              Assignments
            </Link>
            <Link
              href={`/groups/${group}/gradebook`}
              className="text-white transition-colors"
            >
              Gradebook
            </Link>
            <Link
              href={`/groups/${group}/settings`}
              className="text-neutral-400 hover:text-white transition-colors"
            >
              Settings
            </Link>
          </div>
        </div>
      </div>

      <LoadingBar
        color="#0062ff"
        progress={progress}
        onLoaderFinished={() => setProgress(0)}
      />

      <Loader isLoad={loadingAuth} />
      {!loadingAuth && authorized && (
        <div className="min-h-screen">
          <div className="mx-auto mt-10 max-w-6xl">
            <div className="flex items-center justify-between mb-6">
              <h1 className="text-white font-bold text-3xl">Gradebook</h1>
              <div className="flex gap-4">
                <button
                  type="button"
                  onClick={() => setViewCreateAssignment(true)}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-colors"
                  disabled
                  data-tooltip-id="new-assignment-tooltip"
                  data-tooltip-content="Temporarily disabled due to technical issues"
                >
                  <i className="fas fa-plus-circle mr-2" aria-hidden="true" />
                  New Assignment
                </button>
              </div>
            </div>

            <GradebookTable
              students={students}
              assignments={assignments}
              isEditingGrade={isEditingGrade}
              setIsEditingGrade={setIsEditingGrade}
              newGrade={newGrade}
              setNewGrade={setNewGrade}
              saveGrade={saveGrade}
            />
          </div>
        </div>
      )}
      <Tooltip id="new-assignment-tooltip" />
      {!loadingAuth && <Footer />}
    </>
  );
};

export default Gradebook;
