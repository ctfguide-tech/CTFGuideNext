import { useState } from 'react';
import { useRouter } from 'next/router';
import { Container } from '@/components/Container';
import { fetchJson } from '@/utils/request';
import { COUNTRY_OPTIONS } from '@/components/extracted/shard-08/countryOptions';

export function DataAskPart2() {
  const router = useRouter();
  const [country, setCountry] = useState(COUNTRY_OPTIONS[0]);
  const [legalAccepted, setLegalAccepted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const submitData = async () => {
    if (!legalAccepted) {
      window.alert('Please fill out all fields.');
      return;
    }

    localStorage.setItem('country', country);
    localStorage.setItem('legal', String(legalAccepted));
    setIsSubmitting(true);

    try {
      const { ok, data } = await fetchJson(`${process.env.NEXT_PUBLIC_API_URL}/users`, {
        method: 'POST',
        includeAuth: true,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: localStorage.getItem('username'),
          birthday: localStorage.getItem('birthday'),
          firstName: localStorage.getItem('firstname'),
          lastName: localStorage.getItem('lastname'),
          location: country,
        }),
      });

      if (ok && data?.username) {
        router.push('/login');
        return;
      }

      if (!data?.error || data.error === 'undefined') {
        router.replace('/login');
      } else {
        router.replace(`/onboarding?part=1&error=${encodeURIComponent(data.error)}`);
      }
    } catch {
      router.replace('/login');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex h-screen items-center justify-center">
      <Container style={{ backgroundColor: '#161716' }}>
        <img
          src="/onboarding.png"
          width={60}
          className="mx-auto"
          alt="CTFGuide onboarding"
        />
        <h1 className="mt-2 text-center text-2xl font-semibold text-white">
          Onboarding
        </h1>
        <hr style={{ borderColor: '#212121' }} className="mt-4 ml-6 mr-6" />

        <div style={{ backgroundColor: '#161716' }} className="mx-auto mt-4 max-w-6xl">
          <div className="my-auto mx-auto px-4">
            <h1 className="text-xl text-white">
              Just a few more questions. We&apos;re almost done.
            </h1>
            <div className="mt-4">
              <div className="isolate -space-y-px rounded-md shadow-sm">
                <div
                  style={{ borderColor: '#212121' }}
                  className="relative mb-4 rounded-md border px-3 py-2 focus-within:z-10 focus-within:border-blue-600 focus-within:ring-1 focus-within:ring-blue-600"
                >
                  <label
                    htmlFor="country"
                    className="block text-xs font-medium text-white"
                  >
                    Country
                  </label>
                  <select
                    name="country"
                    id="country"
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                    style={{ backgroundColor: '#212121' }}
                    className="mt-2 block w-full rounded border-0 p-0 py-1 px-4 text-white focus:ring-0 sm:text-sm"
                  >
                    {COUNTRY_OPTIONS.map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="mx-auto inline-flex items-center text-center">
                  <input
                    id="legal"
                    style={{ backgroundColor: '#212121' }}
                    type="checkbox"
                    checked={legalAccepted}
                    onChange={(e) => setLegalAccepted(e.target.checked)}
                    className="mt-1 rounded-lg border border-gray-700 px-2 py-1"
                  />
                  <label htmlFor="legal" className="ml-2 text-white cursor-pointer">
                    I agree to the Terms of Service and Privacy Policy
                  </label>
                </div>
              </div>

              <div className="mx-auto text-center">
                <button
                  type="button"
                  onClick={submitData}
                  disabled={isSubmitting}
                  className="button mx-auto mt-8 w-2/3 rounded bg-blue-800 py-2 text-white hover:bg-blue-900 disabled:opacity-60"
                >
                  {isSubmitting ? 'Submitting…' : 'Next Step'}
                </button>
              </div>
            </div>
          </div>
        </div>
      </Container>
    </div>
  );
}
