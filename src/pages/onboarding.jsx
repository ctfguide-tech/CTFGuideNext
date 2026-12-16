// The final form lives in the sign-up flow. Its verified credentials are only
// held in memory and cannot be recovered by opening a standalone URL.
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
      // The registration page also offers sign-in for existing accounts.
    }
  }

  return { redirect: { destination: '/register', permanent: false } };
}

export default function Onboarding() {
  return null;
}
