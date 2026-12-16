import React, { useEffect, useState } from 'react';
import Challenge from '@/components/studio/forking/ChallengeFork';
import request from '@/utils/request';

const baseUrl = process.env.NEXT_PUBLIC_API_URL;

const ChallengeSelectView = ({ updateChallenge }) => {
  const [challenges, setChallenges] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    const controller = new AbortController();

    async function loadChallenges() {
      try {
        const url = `${baseUrl}/challenges/challengesFromForking`;
        const result = await request(url, 'GET', null, { signal: controller.signal });
        if (!cancelled && result?.success) {
          setChallenges(result.body || []);
        }
      } catch (error) {
        console.log('error', error);
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadChallenges();
    return () => {
      cancelled = true;
      controller.abort();
    };
  }, []);

  return (
    <div>
      <h1 className="text-3xl text-white">Select a challenge to fork</h1>
      {loading && (
        <div className="text-white" style={{ margin: '-100px' }}>
          <i
            className="fas fa-spinner fa-pulse"
            style={{
              color: 'gray',
              fontSize: '50px',
              marginLeft: '50%',
              marginTop: '20%',
              marginBottom: '20%',
            }}
            aria-hidden="true"
          />
        </div>
      )}
      <div className="mt-4 grid grid-cols-4 gap-x-4 gap-y-4 text-left">
        {challenges.map((challenge) => (
          <div key={challenge.id || challenge.title} className="cursor-pointer">
            <Challenge data={challenge} updateData={updateChallenge} />
          </div>
        ))}
      </div>
    </div>
  );
};

export default ChallengeSelectView;
