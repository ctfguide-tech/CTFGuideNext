import Head from 'next/head';
import { StandardNav } from '@/components/StandardNav';
import { Footer } from '@/components/Footer';
import { useRef, useState } from 'react';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import ForkChallenge from './fork-challenge';
import CreateChallenge from './create-challenge';
import { validateAssignmentForm } from '@/components/extracted/shard-08/assignmentValidation';
import {
  AssignmentBasicFields,
  AssignmentScheduleFields,
  AssignmentTypeSelector,
} from '@/components/extracted/shard-08/AssignmentFields';

export default function CreateGroup(props) {
  const [selectedOption, setSelectedOption] = useState(null);
  const [latePenalty, setLatePenalty] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [time, setTime] = useState('');
  const [assignmentPoints, setAssignmentPoints] = useState(0);
  const [selectedCategory, setSelectedCategory] = useState('Test');
  const [displayExistingChallenge, setDisplayExistingChallenge] = useState(false);
  const [displayCustomChallenge, setDisplayCustomChallenge] = useState(false);
  const [displayDynamicLab, setDisplayDynamicLab] = useState(false);
  const errMessageRef = useRef([]);

  const assignmentInfo = {
    classCode: props.classCode,
    title,
    description,
    time,
    dueDate,
    assignmentPoints: Number(assignmentPoints) || 0,
    selectedCategory,
    latePenalty: Number.parseInt(latePenalty, 10) || 0,
    option: selectedOption,
  };

  const onSubmit = async () => {
    const errors = validateAssignmentForm({
      dueDate,
      time,
      selectedOption,
      selectedCategory,
      assignmentPoints,
      title,
      latePenalty,
    });
    errMessageRef.current = errors;
    if (errors.length > 0) return;

    if (selectedOption === 'existingChallenge') {
      toast.error('Existing challenges are currently disabled');
      return;
    }
    if (selectedOption === 'customChallenge') {
      setDisplayCustomChallenge(true);
      return;
    }
    if (selectedOption === 'dynamicLab') {
      setDisplayDynamicLab(true);
      return;
    }
    errMessageRef.current = ['Please select an assignment type'];
  };

  if (displayExistingChallenge) {
    return (
      <ForkChallenge
        assignmentInfo={assignmentInfo}
        setDisplay={setDisplayExistingChallenge}
      />
    );
  }
  if (displayCustomChallenge) {
    return (
      <CreateChallenge
        assignmentInfo={assignmentInfo}
        setDisplay={setDisplayCustomChallenge}
      />
    );
  }
  if (displayDynamicLab) {
    return (
      <CreateChallenge
        assignmentInfo={assignmentInfo}
        setDisplay={setDisplayDynamicLab}
      />
    );
  }

  return (
    <>
      <Head>
        <title>Create Assignment - CTFGuide</title>
      </Head>
      <StandardNav />
      <div className="min-h-screen bg-neutral-900">
        <div className="mx-auto mt-10 max-w-6xl px-4">
          <button
            type="button"
            onClick={() => {
              window.location.href = '';
            }}
            className="mb-6 flex items-center gap-2 rounded-lg bg-neutral-800 px-4 py-2 text-sm text-white transition hover:bg-neutral-700"
          >
            <i className="fa fa-arrow-left" aria-hidden="true" /> Back
          </button>

          <div className="mb-8">
            <h1 className="text-3xl font-bold text-white">Create an Assignment</h1>
            <p className="mt-2 text-neutral-400">
              Set up a new assignment for your students
            </p>
          </div>

          <div className="rounded-lg border border-neutral-800 bg-neutral-900 p-6">
            <div className="space-y-8">
              <div>
                <h2 className="text-xl font-semibold text-white">
                  Assignment Settings
                </h2>
                <p className="mt-2 text-sm text-neutral-400">
                  Configure the basic details for your assignment.
                </p>

                <AssignmentBasicFields
                  title={title}
                  setTitle={setTitle}
                  assignmentPoints={assignmentPoints}
                  setAssignmentPoints={setAssignmentPoints}
                  selectedCategory={selectedCategory}
                  setSelectedCategory={setSelectedCategory}
                  description={description}
                  setDescription={setDescription}
                />

                <AssignmentTypeSelector
                  selectedOption={selectedOption}
                  setSelectedOption={setSelectedOption}
                />

                <AssignmentScheduleFields
                  dueDate={dueDate}
                  setDueDate={setDueDate}
                  time={time}
                  setTime={setTime}
                  latePenalty={latePenalty}
                  setLatePenalty={setLatePenalty}
                />

                <div className="mt-8">
                  <button
                    type="button"
                    onClick={onSubmit}
                    className="rounded-lg bg-blue-600 px-6 py-2 text-white transition hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:ring-offset-neutral-900"
                  >
                    Continue
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <ToastContainer
        position="bottom-right"
        autoClose={5000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick
        rtl={false}
        draggable
        pauseOnHover
        theme="dark"
      />
      <Footer />
    </>
  );
}
