import Head from 'next/head';
import { OnboardingFlow } from '@/components/onboarding/OnboardingFlow';

export async function getServerSideProps(context) {
  const token = context.req?.cookies?.idToken;
  const apiUrl = process.env.NEXT_PUBLIC_API_URL;

  if (token && apiUrl) {
    try {
      const response = await fetch(`${apiUrl}/account`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.ok) {
        const data = await response.json();
        if (data && data.username) {
          return {
            redirect: {
              destination: '/dashboard',
              permanent: false,
            },
          };
        }
      }
    } catch {
      // Proceed to render onboarding when account check is unavailable
    }
  }

  return { props: {} };
}

export default function Onboarding() {
  return (
    <>
      <Head>
        <title>Dashboard - CTFGuide</title>
        <meta
          name="description"
          content="Cybersecurity made easy for everyone"
        />
      </Head>
      <main>
        <div className="h-flex h-screen items-center justify-center">
          <OnboardingFlow />
        </div>
      </main>
    </>
  );
}
