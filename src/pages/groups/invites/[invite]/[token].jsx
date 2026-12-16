import Link from 'next/link';
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import request from '@/utils/request';

const baseUrl = process.env.NEXT_PUBLIC_API_URL;

export default function Invite() {
  const router = useRouter();
  const { invite, token } = router.query;
  const [classroom, setClassroom] = useState({});
  const [status, setStatus] = useState('loading');

  useEffect(() => {
    if (!invite || !token) return undefined;
    let cancelled = false;

    async function validateAndLoad() {
      let valid = false;
      try {
        const res = await request(`${baseUrl}/classroom/validate-invite-user`, 'POST', {
          classCode: invite,
          token,
        });
        valid = Boolean(res?.success);
      } catch (err) {
        console.log(err);
      }

      if (cancelled) return;
      if (!valid) {
        setStatus('invalid');
        return;
      }

      setStatus('valid');
      const data = await request(
        `${baseUrl}/classroom/classroom-by-classcode/${invite}`,
        'GET',
        null
      );
      if (cancelled) return;

      if (data?.success) {
        setClassroom(data.body || {});
      } else {
        console.log('Error when getting classroom info');
      }
    }

    validateAndLoad();
    return () => {
      cancelled = true;
    };
  }, [invite, token]);

  const removeInvite = async () => {
    try {
      const res = await request(`${baseUrl}/classroom/remove-invite`, 'POST', {
        classCode: invite,
        token,
      });
      console.log(res);
    } catch (err) {
      console.log(err);
    }
    router.push('/dashboard');
  };

  const handleAccept = async () => {
    try {
      const res = await request(`${baseUrl}/classroom/join`, 'POST', {
        classCode: invite,
        isTeacher: true,
      });
      if (res?.success) {
        await removeInvite();
      } else {
        console.log(res?.message);
      }
    } catch (err) {
      console.log(err);
    }
  };

  const handleDecline = async () => {
    await removeInvite();
  };

  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh' }}>
      <div style={{ maxWidth: '300px', textAlign: 'center' }}>
        {status === 'invalid' ? (
          <>
            <h1 style={{ color: 'white', fontSize: '1.5rem', marginBottom: '1rem' }}>
              This invite link is invalid or has expired.
            </h1>
            <Link
              href="/dashboard"
              className="inline-block rounded bg-blue-600 px-4 py-2 text-white hover:bg-blue-500"
            >
              Return to Dashboard
            </Link>
          </>
        ) : (
          <>
            <h1 style={{ color: 'white', fontSize: '1.5rem', marginBottom: '1rem' }}>
              You have been invited to {classroom.name}
            </h1>
            <div style={{ padding: '1rem', backgroundColor: '#34495E', borderRadius: '8px' }}>
              {status === 'valid' ? (
                <div>
                  <button
                    type="button"
                    onClick={handleAccept}
                    style={{
                      backgroundColor: '#2ECC71',
                      color: 'white',
                      padding: '0.5rem 1rem',
                      borderRadius: '4px',
                      cursor: 'pointer',
                      marginRight: '0.5rem',
                    }}
                  >
                    Accept
                  </button>
                  <button
                    type="button"
                    onClick={handleDecline}
                    style={{
                      backgroundColor: '#E74C3C',
                      color: 'white',
                      padding: '0.5rem 1rem',
                      borderRadius: '4px',
                      cursor: 'pointer',
                    }}
                  >
                    Decline
                  </button>
                </div>
              ) : null}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
