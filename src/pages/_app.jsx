import 'focus-visible';
import '@/styles/tailwind.css';
import '@tremor/react/dist/esm/tremor.css';
import '@/styles/markdown.css';
import 'asciinema-player/dist/bundle/asciinema-player.css';
import { GoogleOAuthProvider } from '@react-oauth/google';
import { Inter, Lexend, Poppins } from 'next/font/google';
import { LazyMotion, domAnimation } from 'framer-motion';
import { Analytics } from '@vercel/analytics/react';
import { useEffect, useMemo, useState } from 'react';
import { Context } from '../context';
import request, { hydrateAuthSession } from '@/utils/request';
import { usePageViews } from '@/utils/usePageViews';
import SpookyOverlay from '@/components/halloween/SpookyOverlay';
import { useHolidayTheme } from '@/components/holiday/useHolidayTheme';

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
});

const lexend = Lexend({
  subsets: ['latin'],
  weight: ['400', '500'],
  variable: '--font-lexend',
});

const poppins = Poppins({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-poppins',
});

export default function App({ Component, pageProps, router }) {
  useHolidayTheme();
  const [username, setUsername] = useState('');
  const [role, setRole] = useState('');
  const [accountType, setAccountType] = useState('');
  const [profilePic, setProfilePic] = useState('');
  const [points, setPoints] = useState(null);
  const [loadingAccount, setLoadingAccount] = useState(true);
  usePageViews(Boolean(username));

  const appState = useMemo(
    () => ({
      role,
      setRole,
      accountType,
      setAccountType,
      username,
      setUsername,
      profilePic,
      setProfilePic,
      points,
      setPoints,
      loadingAccount,
    }),
    [role, accountType, username, profilePic, points, loadingAccount]
  );

  useEffect(() => {
    let cancelled = false;
    const controller = new AbortController();

    async function fetchUser() {
      const token = await hydrateAuthSession();
      if (!token || cancelled) return;

      const url = `${process.env.NEXT_PUBLIC_API_URL}/account`;
      const user = await request(url, 'GET', null, { signal: controller.signal });

      if (!cancelled && user && user.username) {
        setRole(user.role);
        setUsername(user.username);
        setProfilePic(user.profileImage);
        setAccountType(user.accountType);
        setPoints(user.points);
      }
    }

    fetchUser().finally(() => {
      if (!cancelled) setLoadingAccount(false);
    });
    return () => {
      cancelled = true;
      controller.abort();
    };
  }, []);

  return (
    <GoogleOAuthProvider
      clientId={process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID}
      scope="email profile openid"
    >
      <LazyMotion features={domAnimation}>
        <Context.Provider value={appState}>
          <div className={`${inter.variable} ${lexend.variable} ${poppins.variable} ${poppins.className} min-h-full`}>
            <Component {...pageProps} />
            <Analytics />
            {router.pathname !== '/' && <SpookyOverlay />}
          </div>
        </Context.Provider>
      </LazyMotion>
    </GoogleOAuthProvider>
  );
}
