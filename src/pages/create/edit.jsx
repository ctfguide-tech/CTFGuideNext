import { useRouter } from 'next/router';
import ChallengeEditor from '@/components/create/ChallengeEditor';
import { StudioLayout, Notice } from '@/components/create/StudioLayout';

export default function EditChallenge() {
  const {
    isReady,
    query: { id },
  } = useRouter();
  if (!isReady || typeof id !== 'string' || !id)
    return (
      <StudioLayout title="Edit challenge" back="/create">
        <Notice>
          {isReady
            ? 'Select a challenge in Creator Studio to edit it.'
            : 'Loading challenge…'}
        </Notice>
      </StudioLayout>
    );
  return <ChallengeEditor key={id} id={id} />;
}
