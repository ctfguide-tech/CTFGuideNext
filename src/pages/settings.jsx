import { useEffect } from 'react';
import { useRouter } from 'next/router';
import General from '@/components/settingComponents/generalPage';

export default function Settings() {
  const router = useRouter();
  const { loc } = router.query;
  const redirect = ['preferences', 'security', 'billing'].includes(loc);
  useEffect(() => {
    if (redirect) router.replace(`/settings/${loc}`);
  }, [loc, redirect, router]);

  return redirect ? null : <General />;
}
