import Head from 'next/head';
import { useRef, useState } from 'react';
import { loadStripe } from '@stripe/stripe-js';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { StandardNav } from '@/components/StandardNav';
import { Footer } from '@/components/Footer';
import request from '@/utils/request';

export default function CreateClass() {
  const baseUrl = process.env.NEXT_PUBLIC_API_URL;
  const selectedOptionRef = useRef('student');
  const [domain, setDomain] = useState('');
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [seats, setSeats] = useState(0);
  const [loading, setLoading] = useState(false);

  const createClass = async () => {
    setLoading(true);
    try {
      selectedOptionRef.current = 'student';
      const selectedOption = selectedOptionRef.current;

      if (Number(seats) <= 0) {
        toast.error('Invalid number of seats');
        return;
      }
      if (name.trim().length === 0) {
        toast.error('Please enter a course title');
        return;
      }
      if (!selectedOption) {
        toast.error('Please select a payment method');
        return;
      }

      const dataObj = {
        org: domain,
        name,
        description,
        numberOfSeats: seats,
        isPayedFor: true,
        pricingPlan: selectedOption,
        open: true,
      };

      const url =
        selectedOption === 'student'
          ? `${baseUrl}/classroom/create`
          : `${baseUrl}/payments/stripe/create-checkout-session`;

      const response = await request(
        url,
        'POST',
        selectedOption === 'student'
          ? { ...dataObj }
          : {
              subType: selectedOption,
              quantity: seats,
              data: { ...dataObj },
              operation: 'createClass',
            }
      );

      if (selectedOption === 'student') {
        if (response) {
          window.location.href = '/groups';
        }
        return;
      }

      if (!response || response.error) {
        console.log('Creating the stripe session failed');
        return;
      }

      const stripe = await loadStripe(process.env.NEXT_PUBLIC_APP_STRIPE_KEY);
      const result = await stripe.redirectToCheckout({
        sessionId: response.sessionId,
      });
      if (result.error) {
        console.log(result.error.message);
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
        <title>Create Class - CTFGuide</title>
      </Head>
      <StandardNav />
      <div className="min-h-screen bg-neutral-900/30">
        <div className="mx-auto max-w-4xl px-4 py-10">
          <div className="mb-8">
            <h1 className="mb-2 text-3xl font-bold text-white">Create a Classroom</h1>
            <p className="text-neutral-400">
              Set up your virtual classroom environment on CTFGuide
            </p>
          </div>

          <div className="rounded-xl border border-neutral-700/50 bg-neutral-800/40 backdrop-blur-sm">
            <div className="p-6">
              <div className="mb-8 space-y-6">
                <div>
                  <label
                    htmlFor="email_domain"
                    className="mb-2 block text-sm font-medium text-white"
                  >
                    Email Domain
                  </label>
                  <div className="flex rounded-lg bg-neutral-900/50 shadow-sm ring-1 ring-inset ring-neutral-700 focus-within:ring-2 focus-within:ring-blue-500">
                    <span className="flex select-none items-center pl-3 text-neutral-500 sm:text-sm">
                      johndoe@
                    </span>
                    <input
                      type="text"
                      id="email_domain"
                      value={domain}
                      onChange={(e) => setDomain(e.target.value)}
                      className="block flex-1 border-0 bg-transparent py-2.5 pl-1 text-white placeholder:text-neutral-400 focus:ring-0 sm:text-sm"
                      placeholder="coolschool.edu"
                    />
                  </div>

                  <div className="mt-3 rounded-lg border border-blue-500/20 bg-blue-500/10 p-4">
                    <div className="flex items-start">
                      <div className="flex-shrink-0">
                        <i className="fas fa-info-circle text-blue-400" aria-hidden="true" />
                      </div>
                      <div className="ml-3">
                        <h4 className="text-sm font-medium text-blue-400">What is this?</h4>
                        <p className="mt-2 text-sm text-neutral-300">
                          This domain helps verify student emails when they join. If your
                          organization doesn&apos;t use custom email domains, you can manage access
                          by sharing the join code in class and disabling joins afterward.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="course_name"
                    className="mb-2 block text-sm font-medium text-white"
                  >
                    Course Name
                  </label>
                  <input
                    id="course_name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full rounded-lg border-0 bg-neutral-900/50 px-3 py-2.5 text-white shadow-sm ring-1 ring-inset ring-neutral-700 focus:ring-2 focus:ring-blue-500"
                    placeholder="Silly Hacking 101"
                  />
                </div>

                <div>
                  <label
                    htmlFor="course_description"
                    className="mb-2 block text-sm font-medium text-white"
                  >
                    Course Description
                  </label>
                  <textarea
                    id="course_description"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    rows={4}
                    className="w-full rounded-lg border-0 bg-neutral-900/50 px-3 py-2.5 text-white shadow-sm ring-1 ring-inset ring-neutral-700 focus:ring-2 focus:ring-blue-500"
                    placeholder="Describe your course content and objectives..."
                  />
                  <p className="mt-2 text-sm text-neutral-400">
                    <i className="fas fa-robot mr-2" aria-hidden="true" />
                    AI will use this to suggest relevant content and labs
                  </p>
                </div>

                <div>
                  <label
                    htmlFor="course_seats"
                    className="mb-2 block text-sm font-medium text-white"
                  >
                    Expected Number of Students
                  </label>
                  <input
                    id="course_seats"
                    type="number"
                    value={seats}
                    onChange={(e) => setSeats(e.target.value)}
                    className="w-full rounded-lg border-0 bg-neutral-900/50 px-3 py-2.5 text-white shadow-sm ring-1 ring-inset ring-neutral-700 focus:ring-2 focus:ring-blue-500"
                    placeholder="Estimated class size"
                  />

                  <div className="mt-3 rounded-lg border border-neutral-600/20 bg-neutral-700/20 p-4">
                    <div className="flex items-start">
                      <div className="flex-shrink-0">
                        <i className="fas fa-bolt text-yellow-400" aria-hidden="true" />
                      </div>
                      <div className="ml-3">
                        <h4 className="text-sm font-medium text-yellow-400">Why do we need this?</h4>
                        <p className="mt-2 text-sm text-neutral-300">
                          This helps us optimize terminal deployment for your class. Don&apos;t
                          worry if the estimate isn&apos;t exact - we include buffer capacity.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-8 flex items-center gap-4">
                <button
                  type="button"
                  disabled={loading}
                  onClick={createClass}
                  className="inline-flex items-center justify-center rounded-lg bg-blue-600 px-8 py-3 text-sm font-medium text-white transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {loading ? (
                    <>
                      <i className="fas fa-spinner fa-spin mr-2" aria-hidden="true" />
                      Creating...
                    </>
                  ) : (
                    <>
                      <i className="fas fa-plus mr-2" aria-hidden="true" />
                      Create Classroom
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => window.history.back()}
                  className="text-sm text-neutral-400 transition-colors hover:text-white"
                >
                  Cancel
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
