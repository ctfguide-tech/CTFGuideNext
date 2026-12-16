import Head from 'next/head';
import { StandardNav } from '@/components/StandardNav';
import { Footer } from '@/components/Footer';
import { useEffect, useRef, useState } from 'react';
import ClassroomNav from '@/components/groups/classroomNav';
import { useRouter } from 'next/router';
import { ToastContainer, toast } from 'react-toastify';
import Loader from '@/components/Loader';
import CreateAssignment from '@/components/groups/assignments/createAssignment';
import EditChallenge from '@/components/groups/assignments/updateChallengeInfo';
import { ConfirmActionDialog } from '@/components/shared/ChallengeDialogs';
import { EditAssignmentForm } from '@/components/extracted/shard-11/EditAssignmentForm';

import 'react-toastify/dist/ReactToastify.css';
import request from '@/utils/request';

const CONFIRM_MESSAGES = {
  delete: 'Are you sure you want to delete this assignment?',
  save: 'Are you sure you want to save this assignment?',
};

export default function EditingAssignment() {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [dueTime, setDueTime] = useState('');

  const [aiObjectives, setAiObjectives] = useState('');
  const aiPenaltiesRef = useRef('');
  const [totalPoints, setTotalPoints] = useState('');
  const [category, setCategory] = useState('');

  const [latePenalty, setLatePenalty] = useState(0);
  const [isOpen, setIsOpen] = useState(false);
  const [showOverlay, setShowOverlay] = useState(false);
  const [messageOfConfirm, setMessageOfConfirm] = useState('');
  const confirmActionRef = useRef('save');
  const [isLoading, setIsLoading] = useState(true);
  const [viewCreateAssignment, setViewCreateAssignment] = useState(false);

  const [isEditingChallenge, setIsEditingChallenge] = useState(false);
  const [challenge, setChallenge] = useState(null);

  const router = useRouter();
  const classCode = router.query.group;
  const { id } = router.query;

  useEffect(() => {
    if (!id) return undefined;

    let cancelled = false;
    const controller = new AbortController();

    async function fetchAssignment() {
      const url = `${process.env.NEXT_PUBLIC_API_URL}/classroom-assignments/fetch-assignment-teacher/${id}`;
      const data = await request(url, 'GET', null, { signal: controller.signal });
      if (cancelled) return;

      if (data && data.success && data.body) {
        setChallenge(data.body.challenge);
        setName(data.body.name);
        setDescription(data.body.description);

        const dueDateObj = new Date(data.body.dueDate);
        setDueDate(dueDateObj.toISOString().slice(0, 10));
        setDueTime(dueDateObj.toISOString().slice(11, 16));

        setCategory(data.body.category);
        setAiObjectives(data.body.aiObjectives);
        aiPenaltiesRef.current = data.body.aiPenalties;
        setTotalPoints(data.body.totalPoints);
        setLatePenalty(data.body.latePenalty);
        setIsOpen(data.body.isOpen);
        setIsLoading(false);
      } else {
        toast.error('Error loading assignment, Please refresh the page');
        setIsLoading(false);
      }
    }

    fetchAssignment();
    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [id]);

  const handleOpenConfirm = (action) => {
    confirmActionRef.current = action;
    setMessageOfConfirm(CONFIRM_MESSAGES[action]);
    setShowOverlay(true);
  };

  const handleDelete = async () => {
    const url = `${process.env.NEXT_PUBLIC_API_URL}/classroom-assignments/delete-assignment/${id}/${classCode}`;
    const data = await request(url, 'DELETE', null);
    if (data && data.success) {
      toast.success('Assignment deleted successfully');
      setShowOverlay(false);
      router.push(`/groups/${classCode}/home`);
    } else {
      toast.error('Error deleting assignment');
    }
  };

  const handleSave = async () => {
    if (latePenalty < 0 || latePenalty > 100) {
      toast.error('Late penalty must be between 0 and 100');
      return;
    }
    const currentClassCode = router.query.group;
    const url = `${process.env.NEXT_PUBLIC_API_URL}/classroom-assignments/update-assignment/${id}/${currentClassCode}`;
    const datetimeString = `${dueDate}T${dueTime}:00`;
    const body = {
      name,
      description,
      dueDate: datetimeString,
      category,
      aiObjectives,
      aiPenalties: aiPenaltiesRef.current,
      totalPoints,
      latePenalty,
      isOpen,
    };

    const data = await request(url, 'PUT', body);
    if (data && data.success) {
      toast.success('Assignment updated successfully');
      setShowOverlay(false);
    } else {
      toast.error('Error updating assignment');
    }
  };

  const handleConfirmClick = () => {
    if (confirmActionRef.current === 'delete') {
      handleDelete();
    } else {
      handleSave();
    }
  };

  if (viewCreateAssignment) {
    return <CreateAssignment classCode={classCode} />;
  }

  if (isEditingChallenge) {
    if (!challenge) return null;
    return <EditChallenge assignmentName={name} classCode={classCode} challenge={challenge} />;
  }

  return (
    <>
      <Head>
        <title>Edit Assignment - CTFGuide</title>
      </Head>
      <StandardNav />
      <div className="bg-neutral-800">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-10 justify-between">
            <ClassroomNav classCode={classCode} />
            <div className="flex items-center">
              <button
                type="button"
                onClick={() => setViewCreateAssignment(true)}
                className="rounded-lg bg-neutral-800/80 px-4 py-0.5 text-white"
              >
                <i className="fas fa-plus-circle pe-2" aria-hidden="true" /> New Assignment
              </button>
            </div>
          </div>
        </div>
      </div>
      {isLoading ? (
        <Loader isLoad={true} />
      ) : (
        <>
          <EditAssignmentForm
            classCode={classCode}
            name={name}
            setName={setName}
            description={description}
            setDescription={setDescription}
            dueDate={dueDate}
            setDueDate={setDueDate}
            dueTime={dueTime}
            setDueTime={setDueTime}
            aiObjectives={aiObjectives}
            setAiObjectives={setAiObjectives}
            totalPoints={totalPoints}
            setTotalPoints={setTotalPoints}
            category={category}
            setCategory={setCategory}
            latePenalty={latePenalty}
            setLatePenalty={setLatePenalty}
            isOpen={isOpen}
            setIsOpen={setIsOpen}
            onOpenConfirm={handleOpenConfirm}
            onEditChallenge={() => setIsEditingChallenge(true)}
          />

          <ConfirmActionDialog
            open={showOverlay}
            onClose={setShowOverlay}
            title={messageOfConfirm}
            confirmLabel="Confirm"
            cancelLabel="Cancel"
            onConfirm={handleConfirmClick}
          />

          <ToastContainer
            position="bottom-right"
            autoClose={5000}
            hideProgressBar={false}
            newestOnTop={false}
            closeOnClick
            rtl={false}
            pauseOnFocusLoss
            draggable
            pauseOnHover
            theme="dark"
          />

          <Footer />
        </>
      )}
    </>
  );
}
