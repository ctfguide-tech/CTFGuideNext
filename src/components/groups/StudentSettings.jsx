import Head from 'next/head';
import { StandardNav } from '@/components/StandardNav';
import { Footer } from '@/components/Footer';
import { useRef, useState } from 'react';
import StudentNav from '@/components/groups/studentNav';
import { useRouter } from 'next/router';
import { ToastContainer, toast } from 'react-toastify';
import { ConfirmActionDialog } from '@/components/shared/ChallengeDialogs';

import 'react-toastify/dist/ReactToastify.css';
import request from '@/utils/request';

const baseUrl = process.env.NEXT_PUBLIC_API_URL;

const ACTIONS = [
  'Are you sure you want to leave this class?',
  'Are you sure you want to pay for free trial now?',
  'Are you sure you want to cancel your free trial?',
];

export default function StudentSettings() {
  const [showOverlay, setShowOverlay] = useState(false);
  const [messageOfConfirm, setMessageOfConfirm] = useState('');
  const actionIndexRef = useRef(0);

  const router = useRouter();
  const classCode = router.query.group;

  const cancelFreeTrial = async () => {
    try {
      const url = `${baseUrl}/payments/stripe/cancel-payment-intent`;
      const body = { classCode, operation: 'joinClass' };
      const data = await request(url, 'POST', body);
      if (data && data.success) {
        toast.success('Free trial cancelled');
      } else {
        console.log(data?.message);
        toast.error('Unable to cancel free trial');
      }
    } catch (err) {
      console.log(err);
      toast.error('Unable to cancel free trial');
    }
  };

  const leaveClass = async () => {
    try {
      const url = `${baseUrl}/classroom/leave/${classCode}`;
      const body = { isTeacher: false };
      const data = await request(url, 'POST', body);
      if (data && data.success) {
        router.push('/groups');
      } else {
        console.log(data?.message);
      }
    } catch (err) {
      console.log(err);
    }
  };

  const handleConfirmClick = async () => {
    if (actionIndexRef.current === 0) {
      await leaveClass();
    } else if (actionIndexRef.current === 1) {
      await cancelFreeTrial();
    }
    setShowOverlay(false);
  };

  return (
    <>
      <Head>
        <title>Student Settings - CTFGuide</title>
      </Head>
      <StandardNav />
      <StudentNav classCode={classCode} />

      <div id="general">
        <div className="mx-auto flex max-w-6xl">
          <div className="flex-1 xl:overflow-y-auto">
            <div className="max-w-4.5xl mx-auto px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
              <div className="flex">
                <h1 className="text-3xl font-bold tracking-tight text-white">Student Settings</h1>

                <div className="ml-auto">
                  <button
                    type="button"
                    onClick={() => router.push(`/groups/${classCode}/home`)}
                    className="rounded-lg bg-blue-600 px-2 py-1 text-white hover:bg-blue-600/50"
                    style={{ fontSize: '15px' }}
                  >
                    <i className="fa fa-arrow-left" style={{ color: 'white' }} aria-hidden="true" />{' '}
                    Back
                  </button>
                </div>
              </div>

              <div className="mt-6 space-y-8">
                <div className="grid grid-cols-1 gap-y-6 sm:grid-cols-6 sm:gap-x-6">
                  <div className="sm:col-span-6" />
                </div>

                <ConfirmActionDialog
                  open={showOverlay}
                  onClose={setShowOverlay}
                  title={messageOfConfirm}
                  confirmLabel="Confirm"
                  cancelLabel="Cancel"
                  onConfirm={handleConfirmClick}
                />

                <button
                  type="button"
                  onClick={() => {
                    setShowOverlay(true);
                    setMessageOfConfirm(ACTIONS[0]);
                    actionIndexRef.current = 0;
                  }}
                  className="ml-4 rounded-lg bg-red-600 px-2 py-1 text-white hover:bg-red-600/50"
                >
                  Leave Class
                </button>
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
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme="dark"
      />

      <Footer />
    </>
  );
}
