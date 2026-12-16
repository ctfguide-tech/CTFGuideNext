import Head from 'next/head';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { StandardNav } from '@/components/StandardNav';
import { Footer } from '@/components/Footer';
import { loadStripe } from '@stripe/stripe-js';
import request from '../utils/request';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import 'react-loading-skeleton/dist/skeleton.css';
import ClassroomSummaryCards from '@/components/extracted/shard-05/ClassroomSummaryCards';
import ClassroomSection from '@/components/extracted/shard-05/ClassroomSection';
import JoinClassDialog from '@/components/extracted/shard-05/JoinClassDialog';

const JoyRideNoSSR = dynamic(() => import('react-joyride'), { ssr: false });

const STRIPE_KEY = process.env.NEXT_PUBLIC_APP_STRIPE_KEY;
const baseUrl = process.env.NEXT_PUBLIC_API_URL;

const TOUR_STEPS = [
  {
    target: '.first',
    content: 'This is the main home for accessing all your classrooms.',
    disableBeacon: true,
  },
  {
    target: '.second',
    content: 'Lets create a classroom by clicking this button here.',
  },
];

export default function Groups() {
  const [open, setOpen] = useState(false);
  const [joinCode, setJoinCode] = useState('');
  const [message, setMessage] = useState('');
  const [color, setColor] = useState('');
  const [teacherClassrooms, setTeacherClassrooms] = useState([]);
  const [studentClassrooms, setStudentClassrooms] = useState([]);
  const [showTour, setShowTour] = useState(true);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const storedTour = localStorage.getItem('showTour');
    if (!storedTour) {
      setShowTour(true);
      localStorage.setItem('showTour', 'true');
    } else {
      setShowTour(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    const controller = new AbortController();

    const getAllClassrooms = async () => {
      const url = `${baseUrl}/classroom/all-classrooms`;
      const data = await request(url, 'GET', null, { signal: controller.signal });
      if (cancelled) return;
      if (data && data.success) {
        setTeacherClassrooms(data.teacher || []);
        setStudentClassrooms(data.student || []);
        setIsLoading(false);
      } else {
        console.log(data);
      }
    };

    getAllClassrooms();
    return () => {
      cancelled = true;
      controller.abort();
    };
  }, []);

  const closeModal = () => {
    setOpen(false);
    setMessage('');
  };

  const joinClass = async () => {
    setMessage('loading...');
    setColor('gray');
    try {
      const url = `${baseUrl}/classroom/join`;
      const body = { classCode: joinCode, isTeacher: false };
      const res = await request(url, 'POST', body);
      if (res && res.success) {
        if (res.sessionId) {
          const stripe = await loadStripe(STRIPE_KEY);
          const result = await stripe.redirectToCheckout({
            sessionId: res.sessionId,
          });
          console.log(result);
        } else {
          setColor('green');
          setMessage('successfuly joined the class');
          console.log('successfuly joined the class');
        }
        window.location.reload();
      } else {
        setColor('#FF7276');
        setMessage(res?.message || 'Failed to join class');
      }
    } catch (err) {
      console.log(err);
    }
  };

  return (
    <>
      <Head>
        <title>Groups - CTFGuide</title>
      </Head>
      {showTour && (
        <JoyRideNoSSR
          steps={TOUR_STEPS}
          continuous={true}
          disableBeacon={true}
          showProgress={true}
          showSkipButton={true}
          styles={{
            options: {
              arrowColor: '#074bf5',
              backgroundColor: '#1c1c1c',
              overlayColor: '#1c1c1c',
              primaryColor: '#224ed4',
              textColor: 'white',
              width: 500,
              zIndex: 1000,
            },
          }}
        />
      )}
      <StandardNav />

      <div className="min-h-screen">
        <div className="first mx-auto mt-10 max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="mb-12">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between">
              <div className="mb-4 sm:mb-0">
                <h1 className="text-3xl font-bold text-white mb-2">Classrooms</h1>
                <p className="text-neutral-400 text-sm">
                  Manage your learning spaces and teaching environments
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 w-full sm:w-auto">
                <button
                  type="button"
                  onClick={() => setOpen(true)}
                  className="inline-flex items-center justify-center px-4 py-2.5 rounded-lg bg-neutral-800 text-white hover:bg-neutral-700 transition-colors duration-200 border border-neutral-700/50 hover:border-neutral-600"
                >
                  <i className="fas fa-sign-in-alt mr-2" aria-hidden="true" />
                  Join Class
                </button>

                <Link
                  href="/groups/create"
                  className="second inline-flex items-center justify-center px-4 py-2.5 rounded-lg bg-blue-600 text-white hover:bg-blue-700 transition-colors duration-200 group"
                >
                  <i
                    className="fas fa-plus mr-2 group-hover:rotate-90 transition-transform duration-200"
                    aria-hidden="true"
                  />
                  Create Class
                </Link>
              </div>
            </div>

            <ClassroomSummaryCards
              teacherClassrooms={teacherClassrooms}
              studentClassrooms={studentClassrooms}
            />
          </div>

          <ClassroomSection
            title="Classes you own"
            isLoading={isLoading}
            classrooms={teacherClassrooms}
            emptyIconClass="fas fa-chalkboard-teacher"
            emptyTitle="No classes created yet"
            emptySubtitle="Create your first classroom to start teaching"
            requirePaid={true}
            emptyAction={
              <Link
                href="/groups/create"
                className="inline-flex items-center px-4 py-2 rounded-lg border border-blue-600 text-blue-600 hover:bg-blue-600/10 transition-colors"
              >
                <i className="fas fa-plus mr-2" aria-hidden="true" />
                Create Now
              </Link>
            }
          />

          <ClassroomSection
            title="Joined Classes"
            isLoading={isLoading}
            classrooms={studentClassrooms}
            emptyIconClass="fas fa-user-graduate"
            emptyTitle="No classes joined yet"
            emptySubtitle="Join a class using a class code to start learning"
            emptyAction={
              <button
                type="button"
                onClick={() => setOpen(true)}
                className="inline-flex items-center px-4 py-2 rounded-lg border border-blue-600 text-blue-600 hover:bg-blue-600/10 transition-colors"
              >
                <i className="fas fa-sign-in-alt mr-2" aria-hidden="true" />
                Join Now
              </button>
            }
          />

          <JoinClassDialog
            open={open}
            onClose={closeModal}
            joinCode={joinCode}
            onJoinCodeChange={setJoinCode}
            message={message}
            color={color}
            onJoinClass={joinClass}
          />
        </div>
      </div>

      <ToastContainer />
      <Footer />
    </>
  );
}

