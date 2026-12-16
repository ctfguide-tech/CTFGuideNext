import { StudioLayout, Notice } from '@/components/create/StudioLayout';

export default function CreatorEarnings() {
  return (
    <StudioLayout title="Creator earnings" back="/create">
      <h1>Creator earnings</h1>
      <Notice>Creator payouts are currently unavailable.</Notice>
    </StudioLayout>
  );
}
